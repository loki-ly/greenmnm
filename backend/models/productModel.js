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
		// Primary fields matching the database schema
		Title: { type: String, required: true },
		"Arabic Name": { type: String },
		"Product Links": { type: String },
		"Product Thumbnail": { type: String },
		"Product ID": { type: Number, unique: true, sparse: true },
		"Product SKU": { type: Number, unique: true, sparse: true },
		"Product Ratings": { type: String }, // e.g., "4.7 out of 5 stars. 230 reviews"
		"Product Price": { type: String }, // e.g., "59.95 SAR"
		"Product Previous Price": { type: String },
		Offer: { type: String }, // e.g., "2 + 1 FREE"
		Category: { type: String },
		"Product Manufacturer": { type: String },
		"Product HD Image": { type: String },
		"Product Description": { type: String },

		// Legacy/internal fields for backward compatibility and application logic
		product_id: {
			type: String,
			default: () => randomUUID(),
			unique: true,
			index: true,
		},
		price: { type: Number, min: 0 }, // numeric version of Product Price
		base_price: {
			type: Number,
			min: 0,
		},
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
		stock: { type: Number, default: 0, min: 0 },
		metadata: { type: Map, of: String },
		maxSquadSize: { type: Number },
		isActive: { type: Boolean, default: true },
		deletedAt: { type: Date },
		// Track who created and last modified the product
		createdBy: { type: String }, // user id
		updatedBy: { type: String }, // user id
	},
	{ timestamps: true },
);

// Indexes
productSchema.index({ "Product SKU": 1 }, { unique: true, sparse: true });
productSchema.index({ "Product ID": 1 }, { unique: true, sparse: true });
productSchema.index({ product_id: 1, trending_score: -1 });
productSchema.index({ Title: "text", "Product Description": "text" }); // Full-text search index

const Product =
	mongoose.models.Product || mongoose.model("Product", productSchema);

module.exports = {
       Model: Product,
       findAll: async () => Product.find().lean(),
       findPaginated: async (page = 1, limit = 12, q) => {
       	const skip = (page - 1) * limit;
       	const filter = {};

       	let query;
       	if (q && String(q).trim().length > 0) {
       		const search = String(q).trim();
       		filter.$text = { $search: search };
       		query = Product.find(filter, { score: { $meta: "textScore" } }).sort({ score: { $meta: "textScore" } });
       	} else {
       		// default ordering: newest first
       		query = Product.find(filter).sort({ createdAt: -1 });
       	}

       	const [products, total] = await Promise.all([
       		query.skip(skip).limit(limit).lean(),
       		Product.countDocuments(filter),
       	]);

       	return { products, total };
       },
       findById: async (id) => Product.findById(id).lean(),
       findByProductId: async (productId) => {
	       // Trim and normalize the productId
	       const normalizedId = String(productId).trim();
	       return Product.findOne({ product_id: normalizedId }).lean();
       },
       create: async (data) => Product.create(data),
       updateById: async (id, data) =>
	       Product.findByIdAndUpdate(id, data, { new: true }).lean(),
       updateByProductId: async (productId, data) =>
	       Product.findOneAndUpdate({ product_id: productId }, data, {
		       new: true,
	       }).lean(),
       deleteById: async (id) => Product.findByIdAndDelete(id),
};
