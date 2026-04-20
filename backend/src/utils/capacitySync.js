const productModel = require("../../models/productModel");
const {
	MIN_SQUAD_CAPACITY,
	MAX_SQUAD_CAPACITY,
	DEFAULT_SQUAD_CAPACITY,
} = require("../types");
const { cacheCapacity, getCachedCapacity } = require("../cache/squadCache");

function clampCapacity(value) {
	const normalized = Number(value);
	if (!Number.isFinite(normalized)) {
		return DEFAULT_SQUAD_CAPACITY;
	}

	return Math.max(
		MIN_SQUAD_CAPACITY,
		Math.min(MAX_SQUAD_CAPACITY, normalized),
	);
}

async function syncProductCapacityToRedis(
	productId,
	capacity,
	ttlSeconds = 3600,
) {
	const bounded = clampCapacity(capacity);
	await cacheCapacity(productId, bounded, ttlSeconds);
	return bounded;
}

async function resolveProductCapacity(product) {
	if (!product) {
		return DEFAULT_SQUAD_CAPACITY;
	}

	const productId = product.product_id || String(product._id || "");
	if (!productId) {
		return DEFAULT_SQUAD_CAPACITY;
	}

	const cached = await getCachedCapacity(productId);
	if (cached != null) {
		return clampCapacity(cached);
	}

	return clampCapacity(product.current_squad_capacity);
}

async function syncAllProductCapacities(ttlSeconds = 3600) {
	const products = await productModel.Model.find(
		{},
		{ product_id: 1, current_squad_capacity: 1 },
	).lean();

	let synced = 0;
	for (const product of products) {
		if (!product.product_id) {
			continue;
		}

		const capacity = clampCapacity(product.current_squad_capacity);
		await cacheCapacity(product.product_id, capacity, ttlSeconds);
		synced += 1;
	}

	return { synced };
}

module.exports = {
	clampCapacity,
	syncProductCapacityToRedis,
	resolveProductCapacity,
	syncAllProductCapacities,
};
