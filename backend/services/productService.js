/**
 * Product service - delegation to product model
 */
const productModel = require("../models/productModel");

module.exports = {
	// Return all products
	getAll: async () => productModel.findAll(),
	// Return a product by id
	getById: async (id) => productModel.findById(id),
};
