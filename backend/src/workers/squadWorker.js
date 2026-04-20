require("dotenv").config();

const { Worker } = require("bullmq");
const { connectDatabase } = require("../config/database");
const { connectRedis, getBullMQConnection } = require("../config/redis");
const { logger } = require("../utils/logger");
const {
	SQUAD_LIFECYCLE_QUEUE,
	SQUAD_MAINTENANCE_QUEUE,
	registerMaintenanceSchedules,
} = require("./queues");
const {
	handleSquadExpiry,
	processCartSquatterCleanup,
	scheduleMissedExpiryJobs,
} = require("./squadProcessors");

async function startWorkers() {
	await connectDatabase();
	await connectRedis();
	await registerMaintenanceSchedules();

	const lifecycleWorker = new Worker(
		SQUAD_LIFECYCLE_QUEUE,
		async (job) => {
			if (job.name === "squad-expiry") {
				return handleSquadExpiry(job.data.squadId, {
					isGraceRun: false,
				});
			}

			if (job.name === "squad-expiry-grace") {
				return handleSquadExpiry(job.data.squadId, {
					isGraceRun: true,
				});
			}

			return { skipped: true, reason: "unknown-job", name: job.name };
		},
		getBullMQConnection(),
	);

	const maintenanceWorker = new Worker(
		SQUAD_MAINTENANCE_QUEUE,
		async (job) => {
			if (job.name === "cart-squatter-cleanup") {
				return processCartSquatterCleanup();
			}

			if (job.name === "expiry-scan") {
				return scheduleMissedExpiryJobs();
			}

			return { skipped: true, reason: "unknown-job", name: job.name };
		},
		getBullMQConnection(),
	);

	for (const worker of [lifecycleWorker, maintenanceWorker]) {
		worker.on("completed", (job, result) => {
			logger.info("Worker job completed", {
				queue: job.queueName,
				name: job.name,
				id: job.id,
				result,
			});
		});

		worker.on("failed", (job, error) => {
			logger.error("Worker job failed", {
				queue: job?.queueName,
				name: job?.name,
				id: job?.id,
				error: error?.message,
			});
		});
	}

	logger.info("Squad workers started", {
		queues: [SQUAD_LIFECYCLE_QUEUE, SQUAD_MAINTENANCE_QUEUE],
	});
}

startWorkers().catch((error) => {
	logger.error("Failed to start squad workers", error);
	process.exit(1);
});
