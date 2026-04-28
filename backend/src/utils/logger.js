const levels = ["debug", "info", "warn", "error"];

function serializeMeta(meta) {
	if (meta === undefined) {
		return undefined;
	}

	if (meta instanceof Error) {
		return {
			name: meta.name,
			message: meta.message,
			stack: meta.stack,
		};
	}

	return meta;
}

function writeLog(level, message, meta) {
	const entry = {
		timestamp: new Date().toISOString(),
		level,
		message,
	};

	const serializedMeta = serializeMeta(meta);
	if (serializedMeta !== undefined) {
		entry.meta = serializedMeta;
	}

	const output = JSON.stringify(entry);
	if (level === "error") {
		console.error(output);
		return;
	}

	if (level === "warn") {
		console.warn(output);
		return;
	}

	console.log(output);
}

const logger = levels.reduce((accumulator, level) => {
	accumulator[level] = (message, meta) => writeLog(level, message, meta);
	return accumulator;
}, {});

module.exports = {
	logger,
};
