/**
 * SquadMember model for group-buy membership and pickup tracking.
 */
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const { Schema } = mongoose;
const { SQUAD_MEMBER_PICKUP_STATUSES } = require("../src/types");

const SquadMemberSchema = new Schema(
	{
		member_id: {
			type: String,
			default: () => randomUUID(),
			unique: true,
			index: true,
		},
		squad_id: { type: String, required: true, index: true },
		member_user_id: { type: String, required: true, index: true },
		joined_at: { type: Date, default: Date.now },
		order_id: { type: String, default: null },
		pickup_qr_hash: { type: String, default: undefined },
		pickup_status: {
			type: String,
			enum: SQUAD_MEMBER_PICKUP_STATUSES,
			default: "pending",
		},
		cart_lock_expires_at: { type: Date, default: null },
		evicted_at: { type: Date, default: null },
	},
	{ timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

SquadMemberSchema.index({ squad_id: 1, member_user_id: 1 }, { unique: true });
SquadMemberSchema.index({ pickup_qr_hash: 1 }, { unique: true, sparse: true });

const SquadMember =
	mongoose.models.SquadMember ||
	mongoose.model("SquadMember", SquadMemberSchema);

module.exports = {
	Model: SquadMember,
	create: async (data) => SquadMember.create(data),
	findById: async (id) => SquadMember.findById(id).lean(),
	findByMemberId: async (memberId) =>
		SquadMember.findOne({ member_id: memberId }).lean(),
	findBySquadAndUser: async (squadId, userId) =>
		SquadMember.findOne({
			squad_id: squadId,
			member_user_id: userId,
		}).lean(),
	findByMemberUserId: async (userId) =>
		SquadMember.find({ member_user_id: String(userId), evicted_at: null })
			.sort({ joined_at: -1 })
			.lean(),
	findBySquad: async (squadId) =>
		SquadMember.find({ squad_id: squadId, evicted_at: null })
			.sort({ joined_at: 1 })
			.lean(),
	findPendingCartLocksBySquad: async (squadId, now = new Date()) =>
		SquadMember.find({
			squad_id: squadId,
			order_id: null,
			evicted_at: null,
			cart_lock_expires_at: { $gt: now },
		}).lean(),
	findExpiredPendingWithoutOrder: async (now = new Date(), limit = 500) =>
		SquadMember.find({
			cart_lock_expires_at: { $lt: now },
			order_id: null,
			evicted_at: null,
		})
			.sort({ cart_lock_expires_at: 1 })
			.limit(limit)
			.lean(),
	countBySquad: async (squadId) =>
		SquadMember.countDocuments({ squad_id: squadId, evicted_at: null }),
	updateByMemberId: async (memberId, data) =>
		SquadMember.findOneAndUpdate(
			{ member_id: memberId },
			{ $set: data },
			{ new: true },
		).lean(),
	softEvictExpiredPending: async (now = new Date()) =>
		SquadMember.updateMany(
			{
				cart_lock_expires_at: { $lt: now },
				order_id: null,
				evicted_at: null,
			},
			{ $set: { evicted_at: now } },
		),
};
