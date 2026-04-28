const squadModel = require("../../models/squadModel");
const squadMemberModel = require("../../models/squadMemberModel");
const {
	getSquadCount,
	setSquadStatus,
	decrementSquadCount,
	releaseCartLock,
	setGraceWindow,
} = require("../cache/squadCache");
const { logger } = require("../utils/logger");
const { enqueueSquadExpiryJob, enqueueGraceExpiryJob } = require("./queues");
const { triggerRefundsForSquad } = require("./refundService");

async function handleSquadExpiry(squadId, { isGraceRun = false } = {}) {
	const squad = await squadModel.findBySquadId(squadId);
	if (!squad) {
		return { skipped: true, reason: "missing_squad", squadId };
	}

	if (!["active", "full", "expired"].includes(squad.status)) {
		return { skipped: true, reason: `status_${squad.status}`, squadId };
	}

	const now = new Date();
	const countFromCache = await getSquadCount(squad.squad_id);
	const count =
		Number.isFinite(countFromCache) && countFromCache >= 0
			? countFromCache
			: await squadMemberModel.countBySquad(squad.squad_id);

	if (count >= squad.min_threshold) {
		await Promise.all([
			squadModel.updateBySquadId(squad.squad_id, { status: "shipped" }),
			setSquadStatus(squad.squad_id, "shipped"),
		]);

		logger.info("Squad moved to shipped", {
			squadId: squad.squad_id,
			memberCount: count,
		});

		return { squadId: squad.squad_id, status: "shipped", count };
	}

	const activeLocks = await squadMemberModel.findPendingCartLocksBySquad(
		squad.squad_id,
		now,
	);
	if (!isGraceRun && activeLocks.length > 0) {
		await Promise.all([
			squadModel.updateBySquadId(squad.squad_id, { status: "expired" }),
			setSquadStatus(squad.squad_id, "expired"),
			setGraceWindow(squad.squad_id),
			enqueueGraceExpiryJob(squad.squad_id),
		]);

		logger.info("Squad moved to grace expiry", {
			squadId: squad.squad_id,
			activeLocks: activeLocks.length,
		});

		return {
			squadId: squad.squad_id,
			status: "expired",
			graceActivated: true,
			activeLocks: activeLocks.length,
		};
	}

	const refundSummary = await triggerRefundsForSquad(squad.squad_id);
	await Promise.all([
		squadModel.updateBySquadId(squad.squad_id, { status: "failed" }),
		setSquadStatus(squad.squad_id, "failed"),
	]);

	logger.info("Squad failed and refunds triggered", {
		squadId: squad.squad_id,
		count,
		refundRequested: refundSummary.refund_requested_count,
	});

	return {
		squadId: squad.squad_id,
		status: "failed",
		count,
		refund_requested_count: refundSummary.refund_requested_count,
	};
}

async function processCartSquatterCleanup(limit = 500) {
	const now = new Date();
	const expiredMembers =
		await squadMemberModel.findExpiredPendingWithoutOrder(now, limit);

	if (expiredMembers.length === 0) {
		return { cleaned: 0, impactedSquads: 0 };
	}

	const impacted = new Set();
	for (const member of expiredMembers) {
		await squadMemberModel.updateByMemberId(member.member_id, {
			evicted_at: now,
		});

		await Promise.all([
			releaseCartLock(member.member_user_id, member.squad_id),
			decrementSquadCount(member.squad_id),
		]);

		impacted.add(member.squad_id);
	}

	logger.info("Cart squatter cleanup complete", {
		cleaned: expiredMembers.length,
		impactedSquads: impacted.size,
	});

	return { cleaned: expiredMembers.length, impactedSquads: impacted.size };
}

async function scheduleMissedExpiryJobs() {
	const expirable = await squadModel.findExpirableSquads(new Date());
	if (expirable.length === 0) {
		return { scheduled: 0 };
	}

	for (const squad of expirable) {
		await enqueueSquadExpiryJob(squad.squad_id, new Date());
	}

	logger.info("Scheduled missed squad expiry jobs", {
		scheduled: expirable.length,
	});
	return { scheduled: expirable.length };
}

module.exports = {
	handleSquadExpiry,
	processCartSquatterCleanup,
	scheduleMissedExpiryJobs,
};
