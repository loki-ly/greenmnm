/**
 * Product model
 * - Basic product schema used by the example API
 * - `metadata` is a flexible field for storing arbitrary product metadata
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema(
    {
        name: { type: String, required: true },
        // legacy price (main currency unit)
        price: { type: Number, required: true, min: 0 },
        // price in cents (optional - preferred for precise accounting)
        priceCents: { type: Number, min: 0 },
        sku: { type: String },
        description: { type: String },
        images: { type: [String], default: [] },
        stock: { type: Number, default: 0, min: 0 },
        metadata: { type: Map, of: String },
        categories: { type: [String], default: [] },
        maxSquadSize: { type: Number },
        isActive: { type: Boolean, default: true },
        deletedAt: { type: Date },
    },
    { timestamps: true },
);

// Prefer sparse unique index for SKU so existing docs without SKU won't fail index creation
productSchema.index({ sku: 1 }, { unique: true, sparse: true });

const Product =
    mongoose.models.Product || mongoose.model('Product', productSchema);

module.exports = {
    Model: Product,
    findAll: async () => Product.find().lean(),
    findById: async (id) => Product.findById(id).lean(),
    create: async (data) => Product.create(data),
};
