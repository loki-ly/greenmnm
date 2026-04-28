const mongoose = require("mongoose");

const squadModel = require("../models/squadModel");
const squadMemberModel = require("../models/squadMemberModel");
const productModel = require("../models/productModel");
const userModel = require("../models/userModel");
const {
	initializeSquadState,
	getSquadCount,
	getSquadStatus: getSquadStatusCache,
	setSquadStatus,
	attemptAtomicJoin,
	decrementSquadCount,
	hasCartLock,
} = require("../src/cache/squadCache");
const { resolveProductCapacity } = require("../src/utils/capacitySync");
const { connectRedis } = require("../src/config/redis");
const { enqueueSquadExpiryJob } = require("../src/workers/queues");
const {
	SQUAD_EXPIRY_SECONDS,
	CART_LOCK_SECONDS,
	MIN_SQUAD_CAPACITY,
} = require("../src/types");

function pickShippingAddress(addresses = []) {
	if (!Array.isArray(addresses) || addresses.length === 0) {
		return null;
	}

	const address = addresses[0];
	if (!address || typeof address !== "object") {
		return null;
	}

	const snapshot = {
		street: address.street || "",
		city: address.city || "",
		state: address.state || "",
		zip: address.zip || "",
		country: address.country || "",
	};

	return snapshot;
}

function secondsUntil(date) {
	return Math.max(
		1,
		Math.ceil((new Date(date).getTime() - Date.now()) / 1000),
	);
}

function isTransactionUnsupported(error) {
	const message = String(error?.message || "");
	return (
		message.includes(
			"Transaction numbers are only allowed on a replica set",
		) || message.includes("replica set")
	);
}

async function findProductByIdentifier(productIdentifier) {
	console.log("🔍 findProductByIdentifier called with:", productIdentifier);

	// Try to find by MongoDB _id first (most reliable)
	if (mongoose.Types.ObjectId.isValid(productIdentifier)) {
		console.log("  ✓ Valid ObjectId format, attempting findById...");
		let product = await productModel.findById(productIdentifier);
		if (product) {
			console.log("  ✅ Found by ObjectId");
			return product;
		}
	}

	// Try to find by direct _id lookup even if invalid format (handles numeric strings)
	try {
		console.log("  • Attempting direct findById (fallback)...");
		let product = await productModel.findById(productIdentifier);
		if (product) {
			console.log("  ✅ Found by direct _id lookup");
			return product;
		}
	} catch (e) {
		console.log("  ✗ Direct _id lookup failed (expected for invalid format):", e.message);
	}

	// Try to find by product_id field
	console.log("  • Attempting findByProductId...");
	let product = await productModel.findByProductId(productIdentifier);
	if (product) {
		console.log("  ✅ Found by product_id field");
		return product;
	}

	// Try to find by numeric Product ID field
	const numericId = parseInt(productIdentifier, 10);
	if (!isNaN(numericId)) {
		console.log("  • Attempting find by numeric Product ID:", numericId);
		product = await productModel.Model.findOne({
			"Product ID": numericId,
		}).lean();
		if (product) {
			console.log("  ✅ Found by numeric Product ID");
			return product;
		}
	}

	console.log("  ❌ Product not found after all lookup attempts");
	return null;
}

async function createSquad({ leaderUserId, productId }) {
	console.log("👥 createSquad called | leaderUserId:", leaderUserId, "| productId:", productId);
	const redis = await connectRedis();

	const [leader, product] = await Promise.all([
		userModel.findById(leaderUserId),
		findProductByIdentifier(productId),
	]);

	console.log("  Leader found:", !!leader, "| Product found:", !!product);

	if (!leader) {
		return { error: { status: 404, message: "Leader user not found" } };
	}

	if (!product) {
		console.log("  ❌ Product lookup failed for ID:", productId);
		return { error: { status: 404, message: "Product not found" } };
	}

	if (product.isActive === false) {
		return { error: { status: 400, message: "Product is not active" } };
	}

	const shippingAddress = pickShippingAddress(leader.addresses || []);
	if (!shippingAddress) {
		return {
			error: {
				status: 400,
				message:
					"Leader must complete profile with at least one address",
			},
		};
	}

	// Enforce per-user cooldown: one squad per 3 hours (skip in development)
	const COOLDOWN_SECONDS = 3 * 60 * 60; // 3 hours
	const cooldownKey = `squad:create:cooldown:${String(leader._id)}`;
	const isDev = process.env.NODE_ENV !== "production";

	if (isDev) {
		console.log("⏭️  Development mode: skipping rate limit cooldown");
	} else {
		// Enforce cooldown in production
		const reserved = await redis.set(
			cooldownKey,
			"1",
			"NX",
			"EX",
			COOLDOWN_SECONDS,
		);

		if (!reserved) {
			const ttl = await redis.ttl(cooldownKey);
			const remaining = Math.max(1, ttl || 0);
			const hours = Math.floor(remaining / 3600);
			const minutes = Math.ceil((remaining % 3600) / 60);
			const human = `${hours}h ${minutes}m`;
			return {
				error: {
					status: 429,
					message: `Squad creation rate limit: try again in ${human}`,
				},
			};
		}
	}

	try {
		const capacity = await resolveProductCapacity(product);
		const expiresAt = new Date(Date.now() + SQUAD_EXPIRY_SECONDS * 1000);

		const squad = await squadModel.create({
			leader_user_id: String(leader._id),
			product_id: product.product_id || String(product._id),
			expires_at: expiresAt,
			capacity_locked: capacity,
			shipping_address_snapshot: shippingAddress,
		});

		await initializeSquadState(squad.squad_id, secondsUntil(expiresAt));
		await enqueueSquadExpiryJob(squad.squad_id, expiresAt);

		return {
			data: {
				squad_id: squad.squad_id,
				product_id: squad.product_id,
				status: squad.status,
				expires_at: squad.expires_at,
				capacity_locked: squad.capacity_locked,
				min_threshold: squad.min_threshold,
				share_url: `${process.env.FRONTEND_ORIGIN || "http://localhost:3001"}/squads/${squad.squad_id}`,
			},
		};
	} catch (err) {
		// Creation failed — remove cooldown so user can retry (only in production)
		if (!isDev) {
			try {
				await redis.del(cooldownKey);
			} catch (e) {
				console.error("Failed to remove cooldown key:", e.message);
			}
		}

		throw err;
	}
}

async function getSquadStatus(squadId) {
	await connectRedis();
	const squad = await squadModel.findBySquadId(squadId);
	if (!squad) {
		return { error: { status: 404, message: "Squad not found" } };
	}

	const [count, redisStatus] = await Promise.all([
		getSquadCount(squad.squad_id),
		getSquadStatusCache(squad.squad_id),
	]);

	const remainingSec = Math.max(
		0,
		Math.ceil((new Date(squad.expires_at).getTime() - Date.now()) / 1000),
	);

	return {
		data: {
			squad_id: squad.squad_id,
			product_id: squad.product_id,
			count,
			capacity_locked: squad.capacity_locked,
			remaining_sec: remainingSec,
			status: redisStatus || squad.status,
			threshold: squad.min_threshold,
		},
	};
}

async function getMySquads(userId) {
	await connectRedis();

	const [leaderSquads, memberRows] = await Promise.all([
		squadModel.findByLeaderUserId(userId),
		squadMemberModel.findByMemberUserId(userId),
	]);

	const memberSquadIds = Array.from(
		new Set((memberRows || []).map((row) => row.squad_id).filter(Boolean)),
	);
	const memberSquads = await squadModel.findBySquadIds(memberSquadIds);

	const leaderIds = new Set(leaderSquads.map((squad) => squad.squad_id));
	const merged = [...leaderSquads];
	for (const squad of memberSquads) {
		if (!leaderIds.has(squad.squad_id)) {
			merged.push(squad);
		}
	}

	const output = await Promise.all(
		merged
			.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
			.map(async (squad) => {
				const count = await getSquadCount(squad.squad_id);
				const remainingSec = Math.max(
					0,
					Math.ceil(
						(new Date(squad.expires_at).getTime() - Date.now()) /
							1000,
					),
				);

				const membership = memberRows.find(
					(row) => row.squad_id === squad.squad_id,
				);

				return {
					squad_id: squad.squad_id,
					product_id: squad.product_id,
					status: squad.status,
					capacity_locked: squad.capacity_locked,
					threshold: squad.min_threshold,
					count,
					remaining_sec: remainingSec,
					is_leader: String(squad.leader_user_id) === String(userId),
					joined: Boolean(membership),
					member_id: membership?.member_id || null,
					order_id: membership?.order_id || null,
					created_at: squad.created_at,
					expires_at: squad.expires_at,
				};
			}),
	);

	return { data: output };
}

async function joinSquad({ squadId, memberUserId }) {
	await connectRedis();
	const squad = await squadModel.findBySquadId(squadId);
	if (!squad) {
		return { error: { status: 404, message: "Squad not found" } };
	}

	if (squad.status !== "active" && squad.status !== "full") {
		return { error: { status: 409, message: `Squad is ${squad.status}` } };
	}

	const now = new Date();
	if (new Date(squad.expires_at).getTime() <= now.getTime()) {
		await Promise.all([
			squadModel.updateBySquadId(squad.squad_id, { status: "expired" }),
			setSquadStatus(squad.squad_id, "expired"),
		]);
		return { error: { status: 410, message: "Squad has expired" } };
	}

	const existing = await squadMemberModel.findBySquadAndUser(
		squad.squad_id,
		String(memberUserId),
	);
	if (existing && !existing.evicted_at) {
		return {
			data: {
				squad_id: squad.squad_id,
				member_id: existing.member_id,
				checkout_url: `/api/squads/${squad.squad_id}/checkout`,
				already_joined: true,
			},
		};
	}

	const luaResult = await attemptAtomicJoin(
		squad.squad_id,
		String(memberUserId),
		squad.capacity_locked,
	);

	if (Number(luaResult) === -1) {
		await Promise.all([
			squadModel.updateBySquadId(squad.squad_id, { status: "full" }),
			setSquadStatus(squad.squad_id, "full"),
		]);
		return { error: { status: 409, message: "Squad is full" } };
	}

	const session = await mongoose.startSession();
	let memberDoc;
	try {
		await session.withTransaction(async () => {
			memberDoc = await squadMemberModel.Model.create(
				[
					{
						squad_id: squad.squad_id,
						member_user_id: String(memberUserId),
						joined_at: now,
						cart_lock_expires_at: new Date(
							now.getTime() + CART_LOCK_SECONDS * 1000,
						),
					},
				],
				{ session },
			);
		});
	} catch (error) {
		if (!isTransactionUnsupported(error)) {
			await decrementSquadCount(squad.squad_id);
			if (error && error.code === 11000) {
				const duplicate = await squadMemberModel.findBySquadAndUser(
					squad.squad_id,
					String(memberUserId),
				);
				if (duplicate) {
					return {
						data: {
							squad_id: squad.squad_id,
							member_id: duplicate.member_id,
							checkout_url: `/api/squads/${squad.squad_id}/checkout`,
							already_joined: true,
						},
					};
				}
			}

			throw error;
		}

		// Fallback for local MongoDB setups without transaction support.
		try {
			memberDoc = await squadMemberModel.create({
				squad_id: squad.squad_id,
				member_user_id: String(memberUserId),
				joined_at: now,
				cart_lock_expires_at: new Date(
					now.getTime() + CART_LOCK_SECONDS * 1000,
				),
			});
		} catch (fallbackError) {
			await decrementSquadCount(squad.squad_id);
			if (fallbackError && fallbackError.code === 11000) {
				const duplicate = await squadMemberModel.findBySquadAndUser(
					squad.squad_id,
					String(memberUserId),
				);
				if (duplicate) {
					return {
						data: {
							squad_id: squad.squad_id,
							member_id: duplicate.member_id,
							checkout_url: `/api/squads/${squad.squad_id}/checkout`,
							already_joined: true,
						},
					};
				}
			}

			throw fallbackError;
		}
	} finally {
		session.endSession();
	}

	const currentCount = await getSquadCount(squad.squad_id);
	if (currentCount >= squad.capacity_locked) {
		await Promise.all([
			squadModel.updateBySquadId(squad.squad_id, { status: "full" }),
			setSquadStatus(squad.squad_id, "full"),
		]);
	}

	const created = Array.isArray(memberDoc) ? memberDoc[0] : memberDoc;
	return {
		data: {
			squad_id: squad.squad_id,
			member_id: created.member_id,
			checkout_url: `/api/squads/${squad.squad_id}/checkout`,
			cart_lock_expires_at: created.cart_lock_expires_at,
			already_joined: false,
		},
	};
}

async function checkoutSquad({
	squadId,
	memberUserId,
	paymentMethod,
	idempotencyKey,
}) {
	void paymentMethod;
	void idempotencyKey;
	await connectRedis();

	const squad = await squadModel.findBySquadId(squadId);
	if (!squad) {
		return { error: { status: 404, message: "Squad not found" } };
	}

	const member = await squadMemberModel.findBySquadAndUser(
		squad.squad_id,
		String(memberUserId),
	);
	if (!member || member.evicted_at) {
		return {
			error: { status: 404, message: "Squad member record not found" },
		};
	}

	const lockExists = await hasCartLock(String(memberUserId), squad.squad_id);
	if (!lockExists && !member.order_id) {
		return {
			error: {
				status: 409,
				message: "Checkout lock expired. Please rejoin the squad.",
			},
		};
	}

	const currentCount = await getSquadCount(squad.squad_id);
	if (currentCount >= squad.capacity_locked) {
		await Promise.all([
			squadModel.updateBySquadId(squad.squad_id, { status: "full" }),
			setSquadStatus(squad.squad_id, "full"),
		]);
	}

	return {
		data: {
			squad_id: squad.squad_id,
			member_id: member.member_id,
			payment_status: "placeholder",
			message:
				"Payment flow is not implemented yet. This is a placeholder for checkout.",
			checkout_enabled: false,
		},
	};
}

module.exports = {
	createSquad,
	getSquadStatus,
	joinSquad,
	checkoutSquad,
	getMySquads,
	findProductByIdentifier,
	MIN_SQUAD_CAPACITY,
};
