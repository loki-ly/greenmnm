/**
 * Backend application entrypoint
 * - Loads environment variables
 * - Connects request body parsing and cookie parsing middleware
 * - Enables CORS for local frontend during development
 * - Mounts API routes and error handler
 */
require("dotenv").config();
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const { validateEnv } = require("./src/validators/schema");
const { getRedisClient } = require("./src/config/redis");
const app = express();
const apiRoutes = require("./routes");
const errorHandler = require("./middlewares/errorHandler");
const connectDB = require("./db");

const env = validateEnv();

// Parse incoming JSON bodies
app.use(express.json());
// Parse cookies for reading auth tokens
app.use(cookieParser());

// Allow requests from the frontend (enable CORS for local dev)
// This is intentionally permissive for local development only.
// MUST come before all other middleware and route handlers
const FRONTEND_ORIGIN = env.FRONTEND_ORIGIN;
app.use((req, res, next) => {
	// Allow the frontend origin to make requests and send cookies
	res.header("Access-Control-Allow-Origin", FRONTEND_ORIGIN);
	// Required so the browser will accept and send cookies across origins
	res.header("Access-Control-Allow-Credentials", "true");
	// Allow common headers used by the frontend
	res.header(
		"Access-Control-Allow-Headers",
		"Origin, X-Requested-With, Content-Type, Accept, Authorization, Idempotency-Key",
	);
	// Allow typical HTTP methods for a REST API
	res.header(
		"Access-Control-Allow-Methods",
		"GET,POST,PUT,PATCH,DELETE,OPTIONS",
	);
	// Short-circuit preflight OPTIONS requests
	if (req.method === "OPTIONS") return res.sendStatus(200);
	next();
});

// Serve static files for uploads (images, documents, etc.)
// Must be after CORS middleware so CORS headers are included
// Navigate up one level from backend directory to find uploads folder
const uploadsDir = path.join(__dirname, "..", "uploads");
console.log(`Serving static files from: ${uploadsDir}`);
app.use("/uploads", express.static(uploadsDir));

// Mount API routes under /api
app.use("/api", apiRoutes);
// Global error handler for JSON API responses
app.use(errorHandler);

// Shared config and cache handles for future squad features.
app.locals.env = env;
app.locals.redis = getRedisClient();

// Simple root health-check
app.get("/", (req, res) => res.send("MVC Backend running"));

const PORT = env.PORT;

/**
 * Start the server after connecting to the database.
 * Uses async/await and exits on unrecoverable startup errors.
 */
async function start() {
	try {
		// Connect to MongoDB before accepting requests
		await connectDB();
		app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
	} catch (err) {
		console.error("Failed to start server", err);
		process.exit(1);
	}
}

// Only start the server when executed directly (not when required for tests)
if (require.main === module) {
	start();
}

module.exports = app;
