/**
 * Product controller - thin HTTP handlers delegating to productService
 */
const productService = require("../services/productService");

/**
 * GET /api/products
 * Returns paginated products
 * Query params:
 *   page: page number (default: 1)
 *   limit: items per page (default: 12)
 *   q: optional text search query
 */
exports.listProducts = async (req, res, next) => {
	try {
		// Extract pagination parameters
		const page = parseInt(req.query.page, 10) || 1;
		const limit = parseInt(req.query.limit, 10) || 30;
        const q = req.query.q;

		// Validate pagination params
		if (page < 1) {
			return res.status(400).json({ error: "Page must be >= 1" });
		}
		if (limit < 1 || limit > 100) {
			return res
				.status(400)
				.json({ error: "Limit must be between 1 and 100" });
		}

		const result = await productService.getPaginated(page, limit, q);
		res.json(result);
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
			Title,
			"Arabic Name": arabicName,
			"Product Links": productLinks,
			"Product Thumbnail": productThumbnail,
			"Product ID": productId,
			"Product SKU": productSku,
			"Product Ratings": productRatings,
			"Product Price": productPrice,
			"Product Previous Price": productPreviousPrice,
			Offer,
			Category,
			"Product Manufacturer": productManufacturer,
			"Product HD Image": productHdImage,
			"Product Description": productDescription,
			// Legacy fields
			price,
			description,
			images,
			stock,
			categories,
			sku,
			metadata,
		} = req.body;

		// Validate required fields
		if (!Title) {
			return res
				.status(400)
				.json({ error: "Title is required" });
		}

		// Extract numeric price from Product Price if provided
		let numericPrice = price;
		if (productPrice && !numericPrice) {
			numericPrice = parseFloat(productPrice.replace(/[^\d.-]/g, ''));
		}

		const productData = {
			Title,
			"Arabic Name": arabicName,
			"Product Links": productLinks,
			"Product Thumbnail": productThumbnail,
			"Product ID": productId,
			"Product SKU": productSku,
			"Product Ratings": productRatings,
			"Product Price": productPrice,
			"Product Previous Price": productPreviousPrice,
			Offer,
			Category,
			"Product Manufacturer": productManufacturer,
			"Product HD Image": productHdImage,
			"Product Description": productDescription,
			// Legacy fields
			price: numericPrice,
			stock: stock || 0,
			metadata,
			createdBy: req.user?.id,
			updatedBy: req.user?.id,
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
		if (req.user?.role !== "admin" && product.createdBy !== req.user?.id) {
			return res
				.status(403)
				.json({ error: "You can only update your own products" });
		}

		const {
			Title,
			"Arabic Name": arabicName,
			"Product Links": productLinks,
			"Product Thumbnail": productThumbnail,
			"Product ID": productId,
			"Product SKU": productSku,
			"Product Ratings": productRatings,
			"Product Price": productPrice,
			"Product Previous Price": productPreviousPrice,
			Offer,
			Category,
			"Product Manufacturer": productManufacturer,
			"Product HD Image": productHdImage,
			"Product Description": productDescription,
			// Legacy fields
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

		// Add fields if they're provided
		if (Title !== undefined) updateData.Title = Title;
		if (arabicName !== undefined) updateData["Arabic Name"] = arabicName;
		if (productLinks !== undefined) updateData["Product Links"] = productLinks;
		if (productThumbnail !== undefined) updateData["Product Thumbnail"] = productThumbnail;
		if (productId !== undefined) updateData["Product ID"] = productId;
		if (productSku !== undefined) updateData["Product SKU"] = productSku;
		if (productRatings !== undefined) updateData["Product Ratings"] = productRatings;
		if (productPrice !== undefined) updateData["Product Price"] = productPrice;
		if (productPreviousPrice !== undefined) updateData["Product Previous Price"] = productPreviousPrice;
		if (Offer !== undefined) updateData.Offer = Offer;
		if (Category !== undefined) updateData.Category = Category;
		if (productManufacturer !== undefined) updateData["Product Manufacturer"] = productManufacturer;
		if (productHdImage !== undefined) updateData["Product HD Image"] = productHdImage;
		if (productDescription !== undefined) updateData["Product Description"] = productDescription;
		
		// Legacy fields
		if (price !== undefined) updateData.price = price;
		if (description !== undefined) updateData.description = description;
		if (images !== undefined) updateData.images = Array.isArray(images) ? images : [];
		if (stock !== undefined) updateData.stock = stock;
		if (categories !== undefined) updateData.categories = Array.isArray(categories) ? categories : [];
		if (sku !== undefined) updateData.sku = sku;
		if (metadata !== undefined) updateData.metadata = metadata;
		if (isActive !== undefined) updateData.isActive = isActive;

		updateData.updatedBy = req.user?.id;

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
