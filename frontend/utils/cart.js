/**
 * Cart API Utilities
 * Functions for cart-related API calls
 */

import { API_CONFIG } from "../config/api.config";
import { apiGet, apiPost, apiPatch, apiDelete } from "./api";

const CART_BASE = `${API_CONFIG.BASE_URL}/api/cart`;

/**
 * Get current user's cart
 */
export async function getCart() {
	return apiGet(`${CART_BASE}`);
}

/**
 * Add item to cart
 * @param {string} productId - Product ID to add
 * @param {number} quantity - Quantity to add (default: 1)
 */
export async function addToCart(productId, quantity = 1) {
	return apiPost(`${CART_BASE}/items`, {
		product_id: productId,
		quantity,
	});
}

/**
 * Remove item from cart
 * @param {string} productId - Product ID to remove
 */
export async function removeFromCart(productId) {
	return apiDelete(`${CART_BASE}/items/${productId}`);
}

/**
 * Update item quantity in cart
 * @param {string} productId - Product ID
 * @param {number} quantity - New quantity (0 removes item)
 */
export async function updateCartItemQuantity(productId, quantity) {
	return apiPatch(`${CART_BASE}/items/${productId}`, { quantity });
}

/**
 * Clear entire cart
 */
export async function clearCart() {
	return apiDelete(`${CART_BASE}`);
}

/**
 * Get cart total (price and item count)
 */
export async function getCartTotal() {
	return apiGet(`${CART_BASE}/total`);
}
