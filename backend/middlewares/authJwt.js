/**
 * JWT auth middleware
 * - Extracts token from `Authorization: Bearer <token>` header or `req.cookies.token`
 * - Verifies token and attaches payload to `req.user`
 */
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "replace_this_secret";

module.exports = async function authJwt(req, res, next) {
	try {
		// Look for Bearer token first, then cookie token for browser clients
		const authHeader = req.headers.authorization;
		let token = null;
		if (authHeader && authHeader.startsWith("Bearer ")) {
			token = authHeader.split(" ")[1];
		} else if (req.cookies && req.cookies.token) {
			token = req.cookies.token;
		}

		if (!token) return res.status(401).json({ error: "Unauthorized" });

		// Verify signature and expiry
		const payload = jwt.verify(token, JWT_SECRET);
		// Expose the token payload (id, email, role) to downstream handlers
		req.user = payload;
		next();
	} catch (err) {
		// Token invalid or expired
		return res.status(401).json({ error: "Invalid or expired token" });
	}
};
