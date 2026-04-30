/**
 * Cart service - core business logic for cart operations
 * - Add/remove items from cart
 * - Calculate totals
 * - Retrieve cart for user
 */
const cartModel = require("../models/cartModel");
const productModel = require("../models/productModel");

/**
 * Transform cart to ensure consistent structure
 */
function transformCart(cart) {
	if (!cart) return null;

	const cartObj = cart.toObject ? cart.toObject() : cart;

	return {
		...cartObj,
		_id: String(cartObj._id || ""),
		user_id: String(cartObj.user_id || ""),
		items: (cartObj.items || []).map((item) => ({
			_id: String(item._id || ""),
			product_id: String(item.product_id || ""),
			product_name: item.product_name || "",
			product_thumbnail: item.product_thumbnail || "",
			quantity: Number(item.quantity || 1),
			unit_price: Number(item.unit_price || 0),
			item_total: Number(item.item_total || 0),
		})),
		cart_total: Number(cartObj.cart_total || 0),
		item_count: Number(cartObj.item_count || 0),
	};
}

/**
 * Calculate totals from cart items
 */
function calculateCartTotals(items) {
	const cart_total = items.reduce((sum, item) => sum + (item.item_total || 0), 0);
	const item_count = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
	return { cart_total, item_count };
}

module.exports = {
	/**
	 * Get cart for user
	 */
	getCart: async (userId) => {
		const cart = await cartModel.findOrCreateByUserId(userId);
		return transformCart(cart);
	},

	/**
	 * Add item to cart
	 * - If product already in cart, increase quantity
	 * - Otherwise, add new item
	 */
	addItem: async (userId, productId, quantity = 1) => {
		// Validate quantity
		if (!Number.isInteger(quantity) || quantity < 1) {
			throw new Error("Quantity must be a positive integer");
		}

		// Get or create cart
		let cart = await cartModel.findOrCreateByUserId(userId);
		cart = transformCart(cart);

		// Get product details
		const product = await productModel.findById(productId);
		if (!product) {
			throw new Error("Product not found");
		}

		// Transform product to get necessary fields
		const productInfo = product.toObject ? product.toObject() : product;
		const unit_price = parseFloat(productInfo.price || 0);
		const product_name = productInfo.Title || productInfo.name || "Unknown Product";
		const product_thumbnail = productInfo["Product Thumbnail"] || productInfo.images?.[0] || "";

		// Check if item already in cart
		const existingItemIndex = cart.items.findIndex(
			(item) => item.product_id === productId,
		);

		if (existingItemIndex >= 0) {
			// Update existing item
			cart.items[existingItemIndex].quantity += quantity;
			cart.items[existingItemIndex].item_total =
				cart.items[existingItemIndex].quantity * unit_price;
		} else {
			// Add new item
			cart.items.push({
				product_id: String(productId),
				product_name,
				product_thumbnail,
				quantity,
				unit_price,
				item_total: quantity * unit_price,
			});
		}

		// Recalculate totals
		const { cart_total, item_count } = calculateCartTotals(cart.items);
		cart.cart_total = cart_total;
		cart.item_count = item_count;

		// Save to DB
		const updated = await cartModel.updateByUserId(userId, {
			items: cart.items,
			cart_total,
			item_count,
		});

		return transformCart(updated);
	},

	/**
	 * Remove item from cart
	 */
	removeItem: async (userId, productId) => {
		const cart = await cartModel.findByUserId(userId);
		if (!cart) {
			throw new Error("Cart not found");
		}

		const cartData = transformCart(cart);

		// Filter out the item
		cartData.items = cartData.items.filter(
			(item) => item.product_id !== productId,
		);

		// Recalculate totals
		const { cart_total, item_count } = calculateCartTotals(cartData.items);
		cartData.cart_total = cart_total;
		cartData.item_count = item_count;

		// Save to DB
		const updated = await cartModel.updateByUserId(userId, {
			items: cartData.items,
			cart_total,
			item_count,
		});

		return transformCart(updated);
	},

	/**
	 * Update item quantity in cart
	 */
	updateItemQuantity: async (userId, productId, quantity) => {
		// Validate quantity
		if (!Number.isInteger(quantity) || quantity < 0) {
			throw new Error("Quantity must be a non-negative integer");
		}

		const cart = await cartModel.findByUserId(userId);
		if (!cart) {
			throw new Error("Cart not found");
		}

		const cartData = transformCart(cart);

		// Find item and update quantity
		const itemIndex = cartData.items.findIndex(
			(item) => item.product_id === productId,
		);

		if (itemIndex < 0) {
			throw new Error("Product not in cart");
		}

		// If quantity is 0, remove the item
		if (quantity === 0) {
			cartData.items.splice(itemIndex, 1);
		} else {
			cartData.items[itemIndex].quantity = quantity;
			cartData.items[itemIndex].item_total =
				quantity * cartData.items[itemIndex].unit_price;
		}

		// Recalculate totals
		const { cart_total, item_count } = calculateCartTotals(cartData.items);
		cartData.cart_total = cart_total;
		cartData.item_count = item_count;

		// Save to DB
		const updated = await cartModel.updateByUserId(userId, {
			items: cartData.items,
			cart_total,
			item_count,
		});

		return transformCart(updated);
	},

	/**
	 * Clear all items from cart
	 */
	clearCart: async (userId) => {
		const cart = await cartModel.clearCartItems(userId);
		return transformCart(cart);
	},

	/**
	 * Get cart total
	 */
	getCartTotal: async (userId) => {
		const cart = await cartModel.findByUserId(userId);
		if (!cart) {
			return { cart_total: 0, item_count: 0 };
		}
		return {
			cart_total: cart.cart_total || 0,
			item_count: cart.item_count || 0,
		};
	},
};
