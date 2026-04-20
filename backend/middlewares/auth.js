/**
 * Authentication verification middleware
 *
 * Checks that a valid JWT token is present and verified.
 * Must be used before any route handler that requires an authenticated user.
 *
 * This middleware combines JWT verification with a fallback check for expired/missing tokens.
 * For most routes, use authJwt directly which is more efficient.
 */
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "replace_this_secret";

module.exports = function ensureAuth(req, res, next) {
	try {
		// Look for Bearer token first, then cookie token for browser clients
		const authHeader = req.headers.authorization;
		let token = null;
		if (authHeader && authHeader.startsWith("Bearer ")) {
			token = authHeader.split(" ")[1];
		} else if (req.cookies && req.cookies.token) {
			token = req.cookies.token;
		}

		if (!token) {
			return res
				.status(401)
				.json({ error: "Unauthorized - missing token" });
		}

		// Verify signature and expiry
		const payload = jwt.verify(token, JWT_SECRET);
		req.user = payload;
		next();
	} catch (err) {
		return res.status(401).json({ error: "Invalid or expired token" });
	}
};
