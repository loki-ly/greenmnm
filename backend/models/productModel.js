/**
 * Product model
 * - Basic product schema used by the example API
 * - `metadata` is a flexible field for storing arbitrary product metadata
 */
const mongoose = require("mongoose");
const { Schema } = mongoose;

const productSchema = new Schema(
	{
		// Display name for the product
		name: { type: String, required: true },
		// Price in USD (simple number for demo)
		price: { type: Number, required: true },
		// Optional SKU or identifier
		sku: { type: String },
		// Flexible metadata field for extensibility
		metadata: { type: Schema.Types.Mixed },
	},
	{ timestamps: true },
);

// Use existing compiled model when available
const Product =
	mongoose.models.Product || mongoose.model("Product", productSchema);

module.exports = {
	Model: Product,
	findAll: async () => Product.find().lean(),
	findById: async (id) => Product.findById(id).lean(),
	create: async (data) => Product.create(data),
};
