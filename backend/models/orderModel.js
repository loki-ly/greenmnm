/**
 * Order model for standalone and squad checkout flows.
 */
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const { Schema } = mongoose;
const { ORDER_PAYMENT_STATUSES } = require("../src/types");

const OrderSchema = new Schema(
	{
		order_id: {
			type: String,
			default: () => randomUUID(),
			unique: true,
			index: true,
		},
		user_id: { type: String, required: true, index: true },
		squad_id: { type: String, default: null, index: true },
		shipping_address_id: { type: String, required: true },
		payment_status: {
			type: String,
			enum: ORDER_PAYMENT_STATUSES,
			default: "pending",
		},
		payment_intent_id: { type: String, default: null },
		idempotency_key: { type: String, default: null },
	},
	{ timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

OrderSchema.index({ squad_id: 1, payment_status: 1 });
OrderSchema.index({ idempotency_key: 1 }, { unique: true, sparse: true });

const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);

module.exports = {
	Model: Order,
	create: async (data) => Order.create(data),
	findById: async (id) => Order.findById(id).lean(),
	findByOrderId: async (orderId) =>
		Order.findOne({ order_id: orderId }).lean(),
	findBySquadAndPaymentStatuses: async (squadId, statuses = []) =>
		Order.find({
			squad_id: squadId,
			payment_status: { $in: statuses },
		}).lean(),
	findByIdempotencyKey: async (key) =>
		Order.findOne({ idempotency_key: key }).lean(),
	updateByOrderId: async (orderId, data) =>
		Order.findOneAndUpdate(
			{ order_id: orderId },
			{ $set: data },
			{ new: true },
		).lean(),
};
