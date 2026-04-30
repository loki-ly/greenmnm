/**
 * AddToCart Button Component
 * - Reusable component for adding products to cart
 * - Shows loading state and error messages
 * - Redirects to login if not authenticated
 * - Can be used in ProductCard or standalone
 */
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useCart } from '../hooks/useCart';

export default function AddToCartButton({
	productId,
	productName,
	onSuccess = null,
	onError = null,
	className = '',
	quantity = 1,
	label = 'Add to Cart',
}) {
	const router = useRouter();
	const { addItem } = useCart();
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState('');
	const [messageType, setMessageType] = useState('');

	const handleAddToCart = async () => {
		if (!productId) {
			setMessage('Product ID is missing');
			setMessageType('error');
			return;
		}

		setLoading(true);
		setMessage('');
		setMessageType('');

		try {
			await addItem(productId, quantity);
			setMessage(`${productName || 'Item'} added to cart!`);
			setMessageType('success');

			if (onSuccess) {
				onSuccess();
			}

			// Clear message after 3 seconds
			setTimeout(() => {
				setMessage('');
			}, 3000);
		} catch (err) {
			// Check if error is 401 Unauthorized (not logged in)
			if (err.message && err.message.includes('401')) {
				router.push('/login');
				return;
			}

			const errorMsg =
				err.message ||
				'Failed to add item to cart. Please try again.';
			setMessage(errorMsg);
			setMessageType('error');

			if (onError) {
				onError(err);
			}

			// Clear message after 5 seconds
			setTimeout(() => {
				setMessage('');
			}, 5000);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="add-to-cart-wrapper">
			<button
				onClick={handleAddToCart}
				disabled={loading}
				className={`
					px-4 py-2 rounded font-medium transition-colors
					${
						loading
							? 'bg-gray-400 text-white cursor-not-allowed'
							: 'bg-blue-600 text-white hover:bg-blue-700'
					}
					${className}
				`}
			>
				{loading ? 'Adding...' : label}
			</button>

			{message && (
				<div
					className={`
						mt-2 text-sm rounded px-3 py-2
						${
							messageType === 'success'
								? 'bg-green-50 text-green-800 border border-green-200'
								: 'bg-red-50 text-red-800 border border-red-200'
						}
					`}
				>
					{message}
				</div>
			)}
		</div>
	);
}

