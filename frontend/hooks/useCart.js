/**
 * useCart Hook
 * - Manages cart state and API calls
 * - Handles adding/removing items, calculating totals
 */
import { useState, useEffect, useCallback } from 'react';
import * as cartApi from '../utils/cart';

export function useCart() {
	const [cart, setCart] = useState({
		items: [],
		cart_total: 0,
		item_count: 0,
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	/**
	 * Fetch cart from server
	 */
	const fetchCart = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const data = await cartApi.getCart();
			setCart(data);
		} catch (err) {
			// Silently handle 401 Unauthorized (user not logged in)
			// This is expected on public pages like login/register
			if (err.status === 401) {
				setLoading(false);
				return;
			}
			setError(err.message);
			console.error("Error fetching cart:", err);
		} finally {
			setLoading(false);
		}
	}, []);

	/**
	 * Add item to cart
	 */
	const addItem = useCallback(async (productId, quantity = 1) => {
		setLoading(true);
		setError(null);
		try {
			const updated = await cartApi.addToCart(productId, quantity);
			setCart(updated);
			return updated;
		} catch (err) {
			setError(err.message);
			console.error("Error adding to cart:", err);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	/**
	 * Remove item from cart
	 */
	const removeItem = useCallback(async (productId) => {
		setLoading(true);
		setError(null);
		try {
			const updated = await cartApi.removeFromCart(productId);
			setCart(updated);
			return updated;
		} catch (err) {
			setError(err.message);
			console.error("Error removing from cart:", err);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	/**
	 * Update item quantity
	 */
	const updateQuantity = useCallback(async (productId, quantity) => {
		setLoading(true);
		setError(null);
		try {
			const updated = await cartApi.updateCartItemQuantity(
				productId,
				quantity,
			);
			setCart(updated);
			return updated;
		} catch (err) {
			setError(err.message);
			console.error("Error updating cart quantity:", err);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	/**
	 * Clear entire cart
	 */
	const clear = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const updated = await cartApi.clearCart();
			setCart(updated);
			return updated;
		} catch (err) {
			setError(err.message);
			console.error("Error clearing cart:", err);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	/**
	 * Get cart total without fetching full cart
	 */
	const getTotal = useCallback(async () => {
		try {
			return await cartApi.getCartTotal();
		} catch (err) {
			console.error("Error getting cart total:", err);
			throw err;
		}
	}, []);

	/**
	 * Check if product is in cart
	 */
	const isProductInCart = useCallback(
		(productId) => {
			return cart.items.some((item) => item.product_id === productId);
		},
		[cart.items],
	);

	/**
	 * Get item from cart
	 */
	const getCartItem = useCallback(
		(productId) => {
			return cart.items.find((item) => item.product_id === productId);
		},
		[cart.items],
	);

	// Fetch cart on mount
	useEffect(() => {
		fetchCart();
	}, [fetchCart]);

	return {
		cart,
		loading,
		error,
		fetchCart,
		addItem,
		removeItem,
		updateQuantity,
		clear,
		getTotal,
		isProductInCart,
		getCartItem,
	};
}
