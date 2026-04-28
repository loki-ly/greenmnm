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

/**
 * POST /api/products
 * Create a new product (admin or designer only)
 */
exports.createProduct = async (req, res, next) => {
	try {
		const {
			name,
			price,
			description,
			images,
			stock,
			categories,
			sku,
			metadata,
		} = req.body;

		// Validate required fields
		if (!name || price === undefined) {
			return res
				.status(400)
				.json({ error: "Name and price are required" });
		}

		const productData = {
			name,
			price,
			description,
			images: Array.isArray(images) ? images : [],
			stock: stock || 0,
			categories: Array.isArray(categories) ? categories : [],
			sku,
			metadata,
			createdBy: req.user.id,
			updatedBy: req.user.id,
		};

		const product = await productService.create(productData);
		res.status(201).json(product);
	} catch (err) {
		next(err);
	}
};

/**
 * PUT /api/products/:id
 * Update a product (admin or designer only)
 */
exports.updateProduct = async (req, res, next) => {
	try {
		const product = await productService.getById(req.params.id);
		if (!product) {
			return res.status(404).json({ error: "Product not found" });
		}

		// Check ownership: only creator can update (unless admin)
		if (req.user.role !== "admin" && product.createdBy !== req.user.id) {
			return res
				.status(403)
				.json({ error: "You can only update your own products" });
		}

		const {
			name,
			price,
			description,
			images,
			stock,
			categories,
			sku,
			metadata,
			isActive,
		} = req.body;
		const updateData = {};

		if (name !== undefined) updateData.name = name;
		if (price !== undefined) updateData.price = price;
		if (description !== undefined) updateData.description = description;
		if (images !== undefined)
			updateData.images = Array.isArray(images) ? images : [];
		if (stock !== undefined) updateData.stock = stock;
		if (categories !== undefined)
			updateData.categories = Array.isArray(categories) ? categories : [];
		if (sku !== undefined) updateData.sku = sku;
		if (metadata !== undefined) updateData.metadata = metadata;
		if (isActive !== undefined) updateData.isActive = isActive;

		updateData.updatedBy = req.user.id;

		const updatedProduct = await productService.update(
			req.params.id,
			updateData,
		);
		res.json(updatedProduct);
	} catch (err) {
		next(err);
	}
};

/**
 * DELETE /api/products/:id
 * Delete a product (admin only)
 */
exports.deleteProduct = async (req, res, next) => {
	try {
		const product = await productService.getById(req.params.id);
		if (!product) {
			return res.status(404).json({ error: "Product not found" });
		}

		await productService.delete(req.params.id);
		res.json({ message: "Product deleted successfully" });
	} catch (err) {
		next(err);
	}
};
