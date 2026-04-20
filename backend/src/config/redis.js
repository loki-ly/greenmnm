const IORedis = require("ioredis");
const { logger } = require("../utils/logger");

let redisClient = null;

function buildRedisOptions(overrides = {}) {
	const redisUrl = overrides.url || process.env.REDIS_URL;
	if (redisUrl) {
		return {
			...overrides,
			lazyConnect: true,
			reconnectOnError: (error) => error != null,
		};
	}

	return {
		host: overrides.host || process.env.REDIS_HOST || "127.0.0.1",
		port: Number(overrides.port || process.env.REDIS_PORT || 6379),
		password: overrides.password || process.env.REDIS_PASSWORD || undefined,
		db: Number(overrides.db || process.env.REDIS_DB || 0),
		lazyConnect: true,
		reconnectOnError: (error) => error != null,
	};
}

function createRedisClient(overrides = {}) {
	const client = new IORedis(
		overrides.url || process.env.REDIS_URL || buildRedisOptions(overrides),
	);

	client.on("connect", () => {
		logger.info("Redis connected");
	});

	client.on("error", (error) => {
		logger.error("Redis error", error);
	});

	client.on("close", () => {
		logger.warn("Redis connection closed");
	});

	return client;
}

function getRedisClient() {
	if (!redisClient) {
		redisClient = createRedisClient();
	}

	return redisClient;
}

async function connectRedis() {
	const client = getRedisClient();
	if (client.status === "ready") {
		return client;
	}

	await client.connect();
	await client.ping();
	return client;
}

function getBullMQConnection() {
	if (process.env.REDIS_URL) {
		return { connection: { url: process.env.REDIS_URL } };
	}

	return {
		connection: {
			host: process.env.REDIS_HOST || "127.0.0.1",
			port: Number(process.env.REDIS_PORT || 6379),
			password: process.env.REDIS_PASSWORD || undefined,
			db: Number(process.env.REDIS_DB || 0),
		},
	};
}

module.exports = {
	createRedisClient,
	getRedisClient,
	connectRedis,
	getBullMQConnection,
};
