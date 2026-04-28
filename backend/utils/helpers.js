/**
 * Backend Utilities
 * Common helper functions for the backend
 */

const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "replace_this_secret";

/**
 * Generate JWT token
 */
function generateToken(payload, expiresIn = "7d") {
	return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

/**
 * Verify JWT token
 */
function verifyToken(token) {
	try {
		return jwt.verify(token, JWT_SECRET);
	} catch (err) {
		return null;
	}
}

/**
 * Format error response
 */
function formatErrorResponse(error, statusCode = 500) {
	return {
		statusCode,
		error: error.message || "Internal Server Error",
		timestamp: new Date().toISOString(),
	};
}

/**
 * Format success response
 */
function formatSuccessResponse(data, message = "Success", statusCode = 200) {
	return {
		statusCode,
		message,
		data,
		timestamp: new Date().toISOString(),
	};
}

/**
 * Validate email format
 */
function isValidEmail(email) {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(email);
}

/**
 * Validate password strength
 */
function isStrongPassword(password) {
	// At least 8 characters, 1 uppercase, 1 lowercase, 1 number
	return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/.test(
		password,
	);
}

/**
 * Sanitize object - remove sensitive fields
 */
function sanitizeUser(user) {
	if (!user) return null;

	const userObj = user.toObject ? user.toObject() : user;
	const { passwordHash, ...sanitized } = userObj;
	return sanitized;
}

/**
 * Check if user has required role
 */
function hasRole(userRole, requiredRoles) {
	if (typeof requiredRoles === "string") {
		return userRole === requiredRoles;
	}
	return Array.isArray(requiredRoles) && requiredRoles.includes(userRole);
}

/**
 * Paginate results
 */
function paginate(items, page = 1, limit = 10) {
	const startIndex = (page - 1) * limit;
	const endIndex = startIndex + limit;

	return {
		items: items.slice(startIndex, endIndex),
		total: items.length,
		page,
		limit,
		totalPages: Math.ceil(items.length / limit),
	};
}

/**
 * Convert MongoDB ObjectId to string
 */
function objectIdToString(id) {
	return id.toString ? id.toString() : id;
}

module.exports = {
	generateToken,
	verifyToken,
	formatErrorResponse,
	formatSuccessResponse,
	isValidEmail,
	isStrongPassword,
	sanitizeUser,
	hasRole,
	paginate,
	objectIdToString,
};
