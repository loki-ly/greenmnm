/**
 * Product controller - thin HTTP handlers delegating to productService
 */
const productService = require("../services/productService");

/**
 * GET /api/products
 * Returns all products as a JSON array
 */
exports.listProducts = async (req, res, next) => {
	try {
		const products = await productService.getAll();
		res.json(products);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/products/:id
 * Returns single product or 404
 */
exports.getProduct = async (req, res, next) => {
	try {
		const product = await productService.getById(req.params.id);
		if (!product)
			return res.status(404).json({ error: "Product not found" });
		res.json(product);
	} catch (err) {
		next(err);
	}
};
