/**
 * Cart model
 * - Stores shopping cart items for authenticated users
 * - Each cart item includes product reference, quantity, and price snapshot
 * - Maintains running totals for UI display
 */
const mongoose = require("mongoose");
const { Schema } = mongoose;

const CartItemSchema = new Schema(
	{
		product_id: { type: String, required: true, index: true },
		product_name: { type: String, required: true },
		product_thumbnail: { type: String },
		quantity: { type: Number, required: true, min: 1 },
		unit_price: { type: Number, required: true, min: 0 },
		item_total: { type: Number, required: true, min: 0 }, // quantity * unit_price
	},
	{ _id: true },
);

const CartSchema = new Schema(
	{
		user_id: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		items: { type: [CartItemSchema], default: [] },
		cart_total: { type: Number, default: 0, min: 0 }, // sum of all item_total
		item_count: { type: Number, default: 0, min: 0 }, // total quantity of items
	},
	{ timestamps: true },
);

// Indexes
CartSchema.index({ user_id: 1 });

const Cart = mongoose.models.Cart || mongoose.model("Cart", CartSchema);

module.exports = {
	Model: Cart,
	findByUserId: async (userId) =>
		Cart.findOne({ user_id: userId }).lean(),
	findOrCreateByUserId: async (userId) => {
		const cart =
			(await Cart.findOne({ user_id: userId }).lean()) ||
			(await Cart.create({ user_id: userId }));
		return cart;
	},
	updateByUserId: async (userId, data) =>
		Cart.findOneAndUpdate(
			{ user_id: userId },
			{ $set: data },
			{ new: true, upsert: true },
		).lean(),
	deleteByUserId: async (userId) =>
		Cart.deleteOne({ user_id: userId }),
	clearCartItems: async (userId) =>
		Cart.findOneAndUpdate(
			{ user_id: userId },
			{ $set: { items: [], cart_total: 0, item_count: 0 } },
			{ new: true },
		).lean(),
};
