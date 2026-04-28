const { getRedisClient, connectRedis } = require("../src/config/redis");

function rateLimitRedis(options = {}) {
	const {
		prefix = "api",
		windowSeconds = 60,
		maxRequests = 30,
		identifier = (req) => req.user?.id || req.ip || "unknown",
	} = options;

	return async (req, res, next) => {
		try {
			await connectRedis();
			const redis = getRedisClient();

			const id = identifier(req);
			const nowBucket = Math.floor(Date.now() / 1000 / windowSeconds);
			const key = `ratelimit:${prefix}:${id}:${nowBucket}`;

			const count = await redis.incr(key);
			if (count === 1) {
				await redis.expire(key, windowSeconds);
			}

			if (count > maxRequests) {
				res.setHeader("Retry-After", String(windowSeconds));
				return res.status(429).json({
					error: "Too many requests",
					window_seconds: windowSeconds,
					limit: maxRequests,
				});
			}

			next();
		} catch (error) {
			next(error);
		}
	};
}

module.exports = rateLimitRedis;
