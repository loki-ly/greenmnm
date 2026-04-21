/**
 * Product service - delegation to product model
 */
const productModel = require("../models/productModel");

/**
 * Transform product to ensure it has all necessary fields for frontend
 * Maps legacy fields to new schema and provides fallbacks for images
 */
function transformProduct(product) {
	if (!product) return null;

	// Handle both objects and mongoose documents
	const prod = product.toObject ? product.toObject() : product;

	return {
		...prod,
		// Explicitly include _id so frontend can always access it
		_id: String(prod._id || ""),
		// Ensure new schema fields have values
		Title: prod.Title || prod.name || "Product",
		"Product Description": prod["Product Description"] || prod.description || "",
		"Product Thumbnail":
			prod["Product Thumbnail"] ||
			(prod.images && prod.images[0]) ||
			"",
		"Product HD Image":
			prod["Product HD Image"] ||
			(prod.images && prod.images[0]) ||
			"",
		"Product Price":
			prod["Product Price"] ||
			(prod.price ? `$${prod.price.toFixed(2)}` : ""),
		"Product Ratings": prod["Product Ratings"] || "No ratings yet",
		"Product Manufacturer": prod["Product Manufacturer"] || prod.brand || "",
		Category: prod.Category || (prod.categories && prod.categories[0]) || "Uncategorized",
		
		// Keep legacy fields for backward compatibility
		name: prod.name || prod.Title || "Product",
		price: prod.price || 0,
		description: prod.description || prod["Product Description"] || "",
		categories: prod.categories || [prod.Category || "Uncategorized"],
		sku: prod.sku || prod["Product SKU"] || "",
		images: prod.images || [],
		
		// Ensure product_id is always available and is a string for squad creation
		product_id: String(prod.product_id || prod._id || ""),
	};
}

module.exports = {
	// Return all products
	getAll: async () => {
		const products = await productModel.findAll();
		return products.map(transformProduct);
	},
	// Return paginated products (supports optional text search `q`)
	getPaginated: async (page, limit, q) => {
		const result = await productModel.findPaginated(page, limit, q);
		return {
			...result,
			products: result.products.map(transformProduct),
		};
	},
	// Return a product by id
	getById: async (id) => {
		const product = await productModel.findById(id);
		return transformProduct(product);
	},
	// Create a new product
	create: async (data) => {
		const product = await productModel.create(data);
		return transformProduct(product);
	},
	// Update a product by id
	update: async (id, data) => {
		const product = await productModel.updateById(id, data);
		return transformProduct(product);
	},
	// Delete a product by id
	delete: async (id) => productModel.deleteById(id),
};
