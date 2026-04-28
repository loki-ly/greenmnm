const { z } = require("zod");
const {
	MAX_SQUAD_CAPACITY,
	MIN_SQUAD_CAPACITY,
	DEFAULT_SQUAD_CAPACITY,
} = require("../types");

const objectIdOrKeySchema = z
	.union([z.string(), z.number()])
	.transform(val => String(val).trim())
	.refine(val => val.length > 0, "A valid identifier is required");

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
	PORT: z.coerce.number().int().positive().default(3000),
	FRONTEND_ORIGIN: z.string().min(1).default("http://localhost:3001"),
	MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
	REDIS_URL: z.string().min(1).optional(),
	REDIS_HOST: z.string().min(1).optional(),
	REDIS_PORT: z.coerce.number().int().positive().optional(),
	REDIS_PASSWORD: z.string().optional(),
	REDIS_DB: z.coerce.number().int().min(0).default(0),
	JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
	PICKUP_QR_SALT: z.string().min(8).optional(),
	AWS_REGION: z.string().min(1).optional(),
	S3_BUCKET: z.string().optional(),
	UPLOADS_DIR: z.string().optional(),
	GETSTREAM_API_KEY: z.string().min(1, "GETSTREAM_API_KEY is required"),
	GETSTREAM_API_SECRET: z.string().min(1, "GETSTREAM_API_SECRET is required"),
	GETSTREAM_APP_ID: z.coerce.number().int().positive("GETSTREAM_APP_ID must be a positive number"),
});

const createSquadSchema = z.object({
	product_id: objectIdOrKeySchema,
});

const squadIdParamsSchema = z.object({
	id: objectIdOrKeySchema,
});

const joinSquadSchema = z.object({}).strict();

const checkoutSchema = z.object({
	payment_method: z.string().trim().min(1, "payment_method is required"),
	idempotency_key: z.string().trim().min(8).optional(),
	amount: z.coerce.number().positive().optional(),
});

const verifyPickupSchema = z.object({
	qr_code: z.string().trim().min(1, "qr_code is required"),
});

const squadCapacitySchema = z.object({
	current_squad_capacity: z.coerce
		.number()
		.int()
		.min(MIN_SQUAD_CAPACITY)
		.max(MAX_SQUAD_CAPACITY)
		.default(DEFAULT_SQUAD_CAPACITY),
});

// Chat validation schemas
const startChatSchema = z.object({
	targetUserId: objectIdOrKeySchema,
});

const sendMessageSchema = z.object({
	text: z
		.string()
		.trim()
		.min(1, "Message cannot be empty")
		.max(5000, "Message cannot exceed 5000 characters"),
	attachments: z
		.array(
			z.object({
				url: z.string().url(),
				type: z.string().optional(),
				name: z.string().optional(),
				size: z.number().positive().optional(),
			})
		)
		.optional()
		.default([]),
});

const chatIdParamsSchema = z.object({
	chatId: objectIdOrKeySchema,
});

// Post validation schemas
const createPostSchema = z.object({
	caption: z
		.string()
		.trim()
		.min(1, "Caption is required")
		.max(500, "Caption cannot exceed 500 characters"),
});

const updatePostSchema = z.object({
	caption: z
		.string()
		.trim()
		.min(1, "Caption is required")
		.max(500, "Caption cannot exceed 500 characters"),
});

const addCommentSchema = z.object({
	text: z
		.string()
		.trim()
		.min(1, "Comment cannot be empty")
		.max(500, "Comment cannot exceed 500 characters"),
});

const ratePostSchema = z.object({
	rating: z
		.number()
		.int()
		.min(1, "Rating must be at least 1")
		.max(5, "Rating cannot exceed 5"),
});

const postIdParamsSchema = z.object({
	postId: objectIdOrKeySchema,
});

const commentIdParamsSchema = z.object({
	postId: objectIdOrKeySchema,
	commentId: objectIdOrKeySchema,
});

const notificationIdParamsSchema = z.object({
	notificationId: objectIdOrKeySchema,
});

function validateEnv(env = process.env) {
	return envSchema.parse(env);
}

module.exports = {
	envSchema,
	validateEnv,
	createSquadSchema,
	squadIdParamsSchema,
	joinSquadSchema,
	checkoutSchema,
	verifyPickupSchema,
	squadCapacitySchema,
	objectIdOrKeySchema,
	startChatSchema,
	sendMessageSchema,
	chatIdParamsSchema,
	// Post schemas
	createPostSchema,
	updatePostSchema,
	addCommentSchema,
	ratePostSchema,
	postIdParamsSchema,
	commentIdParamsSchema,
	notificationIdParamsSchema,
};
