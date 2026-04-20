const { ZodError } = require("zod");

function formatZodIssue(issue) {
	const path =
		issue.path && issue.path.length ? issue.path.join(".") : "value";
	return `${path}: ${issue.message}`;
}

function validateRequest(schema, source = "body") {
	return (req, res, next) => {
		try {
			const parsed = schema.parse(req[source] || {});
			req[source] = parsed;
			next();
		} catch (error) {
			if (error instanceof ZodError) {
				return res.status(400).json({
					error: "Validation failed",
					details: error.issues.map(formatZodIssue),
				});
			}

			next(error);
		}
	};
}

module.exports = validateRequest;
