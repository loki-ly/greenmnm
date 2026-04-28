const { Queue } = require("bullmq");
const { getBullMQConnection } = require("../config/redis");

const SQUAD_LIFECYCLE_QUEUE = "squad-lifecycle";
const SQUAD_MAINTENANCE_QUEUE = "squad-maintenance";

let lifecycleQueue = null;
let maintenanceQueue = null;

function getLifecycleQueue() {
	if (!lifecycleQueue) {
		lifecycleQueue = new Queue(SQUAD_LIFECYCLE_QUEUE, {
			...getBullMQConnection(),
			defaultJobOptions: {
				removeOnComplete: 100,
				removeOnFail: 200,
				attempts: 3,
				backoff: {
					type: "exponential",
					delay: 2000,
				},
			},
		});
	}

	return lifecycleQueue;
}

function getMaintenanceQueue() {
	if (!maintenanceQueue) {
		maintenanceQueue = new Queue(SQUAD_MAINTENANCE_QUEUE, {
			...getBullMQConnection(),
			defaultJobOptions: {
				removeOnComplete: 100,
				removeOnFail: 200,
				attempts: 2,
				backoff: {
					type: "exponential",
					delay: 1000,
				},
			},
		});
	}

	return maintenanceQueue;
}

function toDelay(expiresAt) {
	return Math.max(0, new Date(expiresAt).getTime() - Date.now());
}

async function enqueueSquadExpiryJob(squadId, expiresAt) {
	return getLifecycleQueue().add(
		"squad-expiry",
		{ squadId, scheduledFor: new Date(expiresAt).toISOString() },
		{
			jobId: `squad-expiry-${squadId}`,
			delay: toDelay(expiresAt),
		},
	);
}

async function enqueueGraceExpiryJob(squadId, delayMs = 5 * 60 * 1000) {
	return getLifecycleQueue().add(
		"squad-expiry-grace",
		{ squadId, grace: true },
		{
			jobId: `squad-expiry-${squadId}-grace`,
			delay: Math.max(0, delayMs),
		},
	);
}

async function registerMaintenanceSchedules() {
	const queue = getMaintenanceQueue();

	await queue.add(
		"cart-squatter-cleanup",
		{},
		{
			jobId: "maintenance:cart-squatter-cleanup",
			repeat: { every: 60 * 1000 },
		},
	);

	await queue.add(
		"expiry-scan",
		{},
		{
			jobId: "maintenance:expiry-scan",
			repeat: { every: 60 * 1000 },
		},
	);
}

module.exports = {
	SQUAD_LIFECYCLE_QUEUE,
	SQUAD_MAINTENANCE_QUEUE,
	getLifecycleQueue,
	getMaintenanceQueue,
	enqueueSquadExpiryJob,
	enqueueGraceExpiryJob,
	registerMaintenanceSchedules,
};
