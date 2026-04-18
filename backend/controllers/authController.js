/**
 * Authentication controller
 * - Handles registration, login, logout and retrieving the current user
 * - Uses bcrypt for password hashing and JWT for stateless sessions
 */
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const UserModule = require("../models/userModel");
const User = UserModule.Model;

// Secrets and token lifetime are configurable via environment variables
const JWT_SECRET = process.env.JWT_SECRET || "replace_this_secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

/**
 * Sign a JWT for a user
 * @param {Object} user - Mongoose user document
 * @returns {String} JWT
 */
function signToken(user) {
	// Include role so clients and middlewares can make authorization decisions
	return jwt.sign(
		{ id: user._id, email: user.email, role: user.role },
		JWT_SECRET,
		{
			expiresIn: JWT_EXPIRES_IN,
		},
	);
}

/**
 * POST /api/auth/register
 * Register a new user. `role` may be provided but admins cannot self-register.
 */
exports.register = async (req, res, next) => {
	try {
		const { name, email, password, role } = req.body;
		if (!email || !password || !name)
			return res
				.status(400)
				.json({ error: "name, email and password required" });

		const existing = await User.findOne({ email });
		if (existing)
			return res.status(409).json({ error: "User already exists" });

		// Allowed roles for self-registration
		const allowedRoles = ["consumer", "investor", "designer"];
		let roleToSave = "consumer";
		if (role) {
			const r = String(role).toLowerCase();
			if (!allowedRoles.includes(r)) {
				// Disallow admin registration via public endpoint
				return res
					.status(400)
					.json({ error: "Invalid role; cannot register as admin" });
			}
			roleToSave = r;
		}

		// Hash password and create user
		const passwordHash = await bcrypt.hash(password, 10);
		const user = await User.create({
			name,
			email,
			passwordHash,
			role: roleToSave,
		});

		// Issue cookie token for convenience in browser-based clients
		const token = signToken(user);
		res.cookie("token", token, { httpOnly: true, sameSite: "lax" });

		// Return basic user info (do not return passwordHash)
		res.json({
			id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		});
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/auth/login
 * Authenticate with email + password, set cookie and return user info
 */
exports.login = async (req, res, next) => {
	try {
		const { email, password } = req.body;
		if (!email || !password)
			return res
				.status(400)
				.json({ error: "email and password required" });

		const user = await User.findOne({ email });
		if (!user)
			return res.status(401).json({ error: "Invalid credentials" });

		// Compare supplied password with stored bcrypt hash
		const ok = await bcrypt.compare(password, user.passwordHash || "");
		if (!ok) return res.status(401).json({ error: "Invalid credentials" });

		const token = signToken(user);
		res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
		res.json({
			id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		});
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/auth/logout
 * Clears the auth cookie
 */
exports.logout = async (req, res, next) => {
	try {
		res.clearCookie("token");
		res.json({ ok: true });
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/auth/me
 * Returns the current authenticated user (req.user is set by authJwt middleware)
 */
exports.me = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: "Unauthorized" });
		const user = await User.findById(req.user.id).lean();
		if (!user) return res.status(404).json({ error: "User not found" });
		res.json({
			id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		});
	} catch (err) {
		next(err);
	}
};
