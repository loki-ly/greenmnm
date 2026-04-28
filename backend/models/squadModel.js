/**
 * Squad model
 */
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const { Schema } = mongoose;
const {
	SQUAD_STATUSES,
	MIN_SQUAD_CAPACITY,
	MAX_SQUAD_CAPACITY,
} = require("../src/types");

const SquadSchema = new Schema(
	{
		squad_id: {
			type: String,
			default: () => randomUUID(),
			unique: true,
			index: true,
		},
		leader_user_id: { type: String, required: true, index: true },
		product_id: { type: String, required: true, index: true },
		status: {
			type: String,
			enum: SQUAD_STATUSES,
			default: "active",
			index: true,
		},
		expires_at: { type: Date, required: true, index: true },
		capacity_locked: {
			type: Number,
			required: true,
			min: MIN_SQUAD_CAPACITY,
			max: MAX_SQUAD_CAPACITY,
		},
		min_threshold: { type: Number, default: 3, immutable: true },
		shipping_address_snapshot: { type: Schema.Types.Mixed, required: true },
	},
	{ timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

SquadSchema.index({ status: 1, expires_at: 1 });
SquadSchema.index({ product_id: 1 });

const Squad = mongoose.models.Squad || mongoose.model("Squad", SquadSchema);

module.exports = {
	Model: Squad,
	findById: async (id) => Squad.findById(id).lean(),
	findBySquadId: async (squadId) =>
		Squad.findOne({ squad_id: squadId }).lean(),
	findByLeaderUserId: async (leaderUserId) =>
		Squad.find({ leader_user_id: String(leaderUserId) })
			.sort({ created_at: -1 })
			.lean(),
	findBySquadIds: async (squadIds = []) => {
		if (!Array.isArray(squadIds) || squadIds.length === 0) {
			return [];
		}

		return Squad.find({ squad_id: { $in: squadIds } })
			.sort({ created_at: -1 })
			.lean();
	},
	findExpirableSquads: async (now = new Date()) =>
		Squad.find({
			status: { $in: ["active", "full"] },
			expires_at: { $lte: now },
		}).lean(),
	findActiveByProductId: async (productId) =>
		Squad.find({ product_id: productId, status: "active" })
			.sort({ created_at: -1 })
			.lean(),
	create: async (data) => Squad.create(data),
	updateBySquadId: async (squadId, data) =>
		Squad.findOneAndUpdate(
			{ squad_id: squadId },
			{ $set: data },
			{ new: true },
		).lean(),
};
