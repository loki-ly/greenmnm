/**
 * Cart controller - thin HTTP handlers delegating to cartService
 */
const cartService = require("../services/cartService");

/**
 * GET /api/cart
 * Returns current user's cart
 */
exports.getCart = async (req, res, next) => {
	try {
		const userId = req.user.id || req.user.sub;
		const cart = await cartService.getCart(userId);
		res.json(cart);
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/cart/items
 * Add item to cart
 * Body: { product_id: string, quantity: number (optional, default: 1) }
 */
exports.addItem = async (req, res, next) => {
	try {
		const userId = req.user.id || req.user.sub;
		const { product_id, quantity } = req.body;

		// Validate required fields
		if (!product_id) {
			return res
				.status(400)
				.json({ error: "product_id is required" });
		}

		const cart = await cartService.addItem(
			userId,
			product_id,
			quantity || 1,
		);
		res.status(200).json(cart);
	} catch (err) {
		if (err.message.includes("Product not found")) {
			return res.status(404).json({ error: err.message });
		}
		if (err.message.includes("Quantity must be")) {
			return res.status(400).json({ error: err.message });
		}
		next(err);
	}
};

/**
 * DELETE /api/cart/items/:productId
 * Remove item from cart
 */
exports.removeItem = async (req, res, next) => {
	try {
		const userId = req.user.id || req.user.sub;
		const { productId } = req.params;

		if (!productId) {
			return res
				.status(400)
				.json({ error: "productId is required" });
		}

		const cart = await cartService.removeItem(userId, productId);
		res.json(cart);
	} catch (err) {
		if (err.message.includes("not found")) {
			return res.status(404).json({ error: err.message });
		}
		next(err);
	}
};

/**
 * PATCH /api/cart/items/:productId
 * Update item quantity in cart
 * Body: { quantity: number }
 */
exports.updateItemQuantity = async (req, res, next) => {
	try {
		const userId = req.user.id || req.user.sub;
		const { productId } = req.params;
		const { quantity } = req.body;

		if (!productId) {
			return res
				.status(400)
				.json({ error: "productId is required" });
		}

		if (quantity === undefined || quantity === null) {
			return res
				.status(400)
				.json({ error: "quantity is required" });
		}

		const cart = await cartService.updateItemQuantity(
			userId,
			productId,
			quantity,
		);
		res.json(cart);
	} catch (err) {
		if (
			err.message.includes("Quantity must be") ||
			err.message.includes("not found")
		) {
			return res.status(400).json({ error: err.message });
		}
		next(err);
	}
};

/**
 * DELETE /api/cart
 * Clear entire cart
 */
exports.clearCart = async (req, res, next) => {
	try {
		const userId = req.user.id || req.user.sub;
		const cart = await cartService.clearCart(userId);
		res.json(cart);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/cart/total
 * Get cart total (price and item count)
 */
exports.getCartTotal = async (req, res, next) => {
	try {
		const userId = req.user.id || req.user.sub;
		const totals = await cartService.getCartTotal(userId);
		res.json(totals);
	} catch (err) {
		next(err);
	}
};
