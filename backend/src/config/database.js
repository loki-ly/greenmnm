const mongoose = require("mongoose");
const { logger } = require("../utils/logger");

let connectPromise = null;

async function connectDatabase(options = {}) {
	if (mongoose.connection.readyState === 1) {
		return mongoose.connection;
	}

	if (connectPromise) {
		return connectPromise;
	}

	const uri = options.uri || process.env.MONGODB_URI;
	if (!uri) {
		throw new Error("MONGODB_URI is required");
	}

	mongoose.set("strictQuery", true);

	connectPromise = mongoose
		.connect(uri, {
			serverSelectionTimeoutMS: options.serverSelectionTimeoutMS || 10000,
			maxPoolSize: options.maxPoolSize || 10,
			autoIndex: process.env.NODE_ENV !== "production",
		})
		.then((connection) => {
			logger.info("MongoDB connected", {
				database: connection.connection.name,
				readyState: connection.connection.readyState,
			});
			return connection;
		})
		.catch((error) => {
			connectPromise = null;
			logger.error("MongoDB connection failed", error);
			throw error;
		});

	return connectPromise;
}

function getMongoConnectionState() {
	return mongoose.connection.readyState;
}

module.exports = {
	connectDatabase,
	getMongoConnectionState,
};
