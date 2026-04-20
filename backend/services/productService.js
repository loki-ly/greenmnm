/**
 * Product service - delegation to product model
 */
const productModel = require("../models/productModel");

module.exports = {
	// Return all products
	getAll: async () => productModel.findAll(),
	// Return a product by id
	getById: async (id) => productModel.findById(id),
	// Create a new product
	create: async (data) => productModel.create(data),
	// Update a product by id
	update: async (id, data) => productModel.updateById(id, data),
	// Delete a product by id
	delete: async (id) => productModel.deleteById(id),
};
