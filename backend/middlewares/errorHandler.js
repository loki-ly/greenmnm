/**
 * Global error handler
 * Logs the error server-side and returns a minimal JSON error payload
 */
module.exports = function errorHandler(err, req, res, next) {
	// Log the full error for server-side debugging
	console.error(err);
	// Return only the message and status to the client
	res.status(err.status || 500).json({
		error: err.message || "Internal Server Error",
	});
};
