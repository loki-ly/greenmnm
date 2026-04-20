const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const { Schema } = mongoose;
const {
	MIN_SQUAD_CAPACITY,
	MAX_SQUAD_CAPACITY,
	DEFAULT_SQUAD_CAPACITY,
	VOLUME_TIERS,
} = require("../src/types");

const productSchema = new Schema(
	{
		product_id: {
			type: String,
			default: () => randomUUID(),
			unique: true,
			index: true,
		},
		name: { type: String, required: true },
		// legacy price (main currency unit)
		price: { type: Number, required: true, min: 0 },
		base_price: {
			type: Number,
			min: 0,
			default: function defaultBasePrice() {
				return this.price;
			},
		},
		// price in cents (optional - preferred for precise accounting)
		priceCents: { type: Number, min: 0 },
		current_squad_capacity: {
			type: Number,
			min: MIN_SQUAD_CAPACITY,
			max: MAX_SQUAD_CAPACITY,
			default: DEFAULT_SQUAD_CAPACITY,
		},
		max_squad_discount: { type: Number, min: 0, max: 0.9, default: 0.25 },
		volume_tier: {
			type: String,
			enum: VOLUME_TIERS,
			default: "medium",
		},
		trending_score: { type: Number, min: 0, max: 100, default: 0 },
		sku: { type: String },
		description: { type: String },
		images: { type: [String], default: [] },
		stock: { type: Number, default: 0, min: 0 },
		metadata: { type: Map, of: String },
		categories: { type: [String], default: [] },
		maxSquadSize: { type: Number },
		isActive: { type: Boolean, default: true },
		deletedAt: { type: Date },
		// Track who created and last modified the product
		createdBy: { type: String }, // user id
		updatedBy: { type: String }, // user id
	},
	{ timestamps: true },
);

// Prefer sparse unique index for SKU so existing docs without SKU won't fail index creation
productSchema.index({ sku: 1 }, { unique: true, sparse: true });
productSchema.index({ product_id: 1, trending_score: -1 });

const Product =
	mongoose.models.Product || mongoose.model("Product", productSchema);

module.exports = {
	Model: Product,
	findAll: async () => Product.find().lean(),
	findById: async (id) => Product.findById(id).lean(),
	findByProductId: async (productId) =>
		Product.findOne({ product_id: productId }).lean(),
	create: async (data) => Product.create(data),
	updateById: async (id, data) =>
		Product.findByIdAndUpdate(id, data, { new: true }).lean(),
	updateByProductId: async (productId, data) =>
		Product.findOneAndUpdate({ product_id: productId }, data, {
			new: true,
		}).lean(),
	deleteById: async (id) => Product.findByIdAndDelete(id),
};
