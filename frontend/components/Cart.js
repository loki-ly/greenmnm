/**
 * Cart Component
 * - Displays cart items
 * - Shows individual prices and running total
 * - Allows quantity adjustments and item removal
 */
import React, { useState } from 'react';
import { useCart } from '../hooks/useCart';

export default function Cart() {
	const { cart, loading, error, removeItem, updateQuantity, clear } =
		useCart();
	const [removingId, setRemovingId] = useState(null);

	const handleRemoveItem = async (productId) => {
		setRemovingId(productId);
		try {
			await removeItem(productId);
		} catch (err) {
			console.error("Failed to remove item:", err);
		} finally {
			setRemovingId(null);
		}
	};

	const handleQuantityChange = async (productId, newQuantity) => {
		try {
			if (newQuantity < 1) {
				await removeItem(productId);
			} else {
				await updateQuantity(productId, newQuantity);
			}
		} catch (err) {
			console.error("Failed to update quantity:", err);
		}
	};

	const handleClearCart = async () => {
		if (window.confirm("Are you sure you want to clear your cart?")) {
			try {
				await clear();
			} catch (err) {
				console.error("Failed to clear cart:", err);
			}
		}
	};

	if (loading && cart.items.length === 0) {
		return (
			<div className="flex justify-center items-center p-8">
				<div className="text-gray-500">Loading cart...</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="bg-red-50 border border-red-200 rounded p-4 m-4">
				<div className="text-red-800 font-semibold">Error</div>
				<div className="text-red-600 text-sm">{error}</div>
			</div>
		);
	}

	if (cart.items.length === 0) {
		return (
			<div className="text-center py-12">
				<div className="text-gray-400 text-lg mb-4">
					Your cart is empty
				</div>
				<a
					href="/products"
					className="text-blue-600 hover:text-blue-800"
				>
					Continue shopping
				</a>
			</div>
		);
	}

	return (
		<div className="cart-container">
			<div className="max-w-4xl mx-auto p-4">
				<div className="flex justify-between items-center mb-6">
					<h2 className="text-2xl font-bold">Shopping Cart</h2>
					<button
						onClick={handleClearCart}
						className="text-red-600 hover:text-red-800 text-sm"
					>
						Clear Cart
					</button>
				</div>

				{/* Cart Items Table */}
				<div className="bg-white rounded-lg shadow overflow-hidden mb-6">
					<table className="w-full">
						<thead className="bg-gray-50 border-b">
							<tr>
								<th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
									Product
								</th>
								<th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
									Price
								</th>
								<th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
									Quantity
								</th>
								<th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
									Total
								</th>
								<th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
									Action
								</th>
							</tr>
						</thead>
						<tbody className="divide-y">
							{cart.items.map((item) => (
								<tr key={item.product_id} className="hover:bg-gray-50">
									{/* Product Info */}
									<td className="px-6 py-4">
										<div className="flex items-center gap-4">
											{item.product_thumbnail && (
												<img
													src={item.product_thumbnail}
													alt={item.product_name}
													className="w-12 h-12 object-cover rounded"
												/>
											)}
											<div className="flex-1">
												<div className="font-medium text-gray-900">
													{item.product_name}
												</div>
												<div className="text-xs text-gray-500">
													ID: {item.product_id.slice(0, 8)}
												</div>
											</div>
										</div>
									</td>

									{/* Unit Price */}
									<td className="px-6 py-4 text-right">
										<div className="font-medium">
											${item.unit_price.toFixed(2)}
										</div>
									</td>

									{/* Quantity */}
									<td className="px-6 py-4">
										<div className="flex items-center gap-2 w-32">
											<button
												onClick={() =>
													handleQuantityChange(
														item.product_id,
														item.quantity - 1,
													)
												}
												disabled={loading}
												className="px-2 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
											>
												−
											</button>
											<input
												type="number"
												value={item.quantity}
												onChange={(e) =>
													handleQuantityChange(
														item.product_id,
														parseInt(e.target.value) ||
															1,
													)
												}
												disabled={loading}
												className="w-12 px-2 py-1 text-center border border-gray-300 rounded disabled:opacity-50"
												min="1"
											/>
											<button
												onClick={() =>
													handleQuantityChange(
														item.product_id,
														item.quantity + 1,
													)
												}
												disabled={loading}
												className="px-2 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
											>
												+
											</button>
										</div>
									</td>

									{/* Item Total */}
									<td className="px-6 py-4 text-right">
										<div className="font-bold text-lg">
											$
											{item.item_total
												? item.item_total.toFixed(2)
												: (
													item.quantity *
													item.unit_price
												).toFixed(2)}
										</div>
									</td>

									{/* Remove Button */}
									<td className="px-6 py-4">
										<button
											onClick={() =>
												handleRemoveItem(item.product_id)
											}
											disabled={
												loading ||
												removingId === item.product_id
											}
											className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50"
										>
											{removingId === item.product_id
												? "Removing..."
												: "Remove"}
										</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* Cart Summary */}
				<div className="flex justify-end">
					<div className="bg-gray-50 rounded-lg p-6 w-full max-w-sm">
						<div className="mb-4">
							<div className="flex justify-between mb-2">
								<span className="text-gray-600">
									Total Items:
								</span>
								<span className="font-medium">
									{cart.item_count}
								</span>
							</div>
							<div className="border-t pt-2 mt-2">
								<div className="flex justify-between">
									<span className="text-lg font-bold">
										Cart Total:
									</span>
									<span className="text-lg font-bold text-blue-600">
										$
										{cart.cart_total
											? cart.cart_total.toFixed(2)
											: "0.00"}
									</span>
								</div>
							</div>
						</div>
						<button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium">
							Proceed to Checkout
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
