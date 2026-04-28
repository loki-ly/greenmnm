const fs = require("fs");
const path = require("path");
const { getRedisClient } = require("../config/redis");
const {
	SQUAD_EXPIRY_SECONDS,
	CART_LOCK_SECONDS,
	SQUAD_GRACE_SECONDS,
} = require("../types");

const luaPath = path.join(__dirname, "lua", "squadJoin.lua");
const joinScript = fs.readFileSync(luaPath, "utf8");

function keySquadCount(squadId) {
	return `squad:${squadId}:count`;
}

function keySquadStatus(squadId) {
	return `squad:${squadId}:status`;
}

function keyCartLock(userId, squadId) {
	return `cart:lock:${userId}:${squadId}`;
}

function keySquadGrace(squadId) {
	return `squad:grace:${squadId}`;
}

function keySquadCapacity(productId) {
	return `squad:capacity:${productId}`;
}

async function initializeSquadState(
	squadId,
	expirySeconds = SQUAD_EXPIRY_SECONDS,
) {
	const redis = getRedisClient();
	await redis.set(keySquadCount(squadId), "0", "EX", expirySeconds);
	await redis.set(keySquadStatus(squadId), "active", "EX", 30);
}

async function getSquadCount(squadId) {
	const redis = getRedisClient();
	const value = await redis.get(keySquadCount(squadId));
	return Number(value || 0);
}

async function setSquadStatus(squadId, status) {
	const redis = getRedisClient();
	await redis.set(keySquadStatus(squadId), status, "EX", 30);
}

async function getSquadStatus(squadId) {
	const redis = getRedisClient();
	return redis.get(keySquadStatus(squadId));
}

async function attemptAtomicJoin(squadId, userId, maxCapacity) {
	const redis = getRedisClient();
	return redis.eval(joinScript, 0, squadId, userId, String(maxCapacity));
}

async function hasCartLock(userId, squadId) {
	const redis = getRedisClient();
	const value = await redis.get(keyCartLock(userId, squadId));
	return Boolean(value);
}

async function createCartLock(userId, squadId, ttlSeconds = CART_LOCK_SECONDS) {
	const redis = getRedisClient();
	await redis.set(keyCartLock(userId, squadId), "1", "EX", ttlSeconds);
}

async function releaseCartLock(userId, squadId) {
	const redis = getRedisClient();
	await redis.del(keyCartLock(userId, squadId));
}

async function decrementSquadCount(squadId) {
	const redis = getRedisClient();
	const count = await redis.decr(keySquadCount(squadId));
	if (count < 0) {
		await redis.set(keySquadCount(squadId), "0");
		return 0;
	}
	return count;
}

async function setGraceWindow(squadId, ttlSeconds = SQUAD_GRACE_SECONDS) {
	const redis = getRedisClient();
	await redis.set(keySquadGrace(squadId), "1", "EX", ttlSeconds);
}

async function getGraceWindow(squadId) {
	const redis = getRedisClient();
	const value = await redis.get(keySquadGrace(squadId));
	return Boolean(value);
}

async function cacheCapacity(productId, capacity, ttlSeconds = 3600) {
	const redis = getRedisClient();
	await redis.set(
		keySquadCapacity(productId),
		String(capacity),
		"EX",
		ttlSeconds,
	);
}

async function getCachedCapacity(productId) {
	const redis = getRedisClient();
	const value = await redis.get(keySquadCapacity(productId));
	if (value == null) {
		return null;
	}

	return Number(value);
}

module.exports = {
	keySquadCount,
	keySquadStatus,
	keyCartLock,
	keySquadGrace,
	keySquadCapacity,
	initializeSquadState,
	getSquadCount,
	setSquadStatus,
	getSquadStatus,
	attemptAtomicJoin,
	hasCartLock,
	createCartLock,
	releaseCartLock,
	decrementSquadCount,
	setGraceWindow,
	getGraceWindow,
	cacheCapacity,
	getCachedCapacity,
};
