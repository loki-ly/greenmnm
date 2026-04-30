/**
 * CartIcon Component
 * - Shows cart item count in header
 * - Links to cart page
 * - Updates in real-time as items are added/removed
 * - Only visible when user is authenticated
 */
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '../hooks/useCart';

export default function CartIcon() {
	const { cart, loading } = useCart();
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const itemCount = cart.item_count || 0;

	// Check if user is authenticated
	useEffect(() => {
		let mounted = true;

		async function checkAuth() {
			try {
				const res = await fetch('http://localhost:3000/api/auth/me', {
					credentials: 'include',
				});
				if (mounted) {
					setIsAuthenticated(res.ok);
				}
			} catch (err) {
				if (mounted) {
					setIsAuthenticated(false);
				}
			}
		}

		checkAuth();

		return () => {
			mounted = false;
		};
	}, []);

	// Don't show cart icon if not authenticated
	if (!isAuthenticated) {
		return null;
	}

	return (
		<Link 
			href="/cart"
			className="relative inline-flex items-center justify-center p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-600 dark:text-slate-400 hover:text-teal-600"
			title="Shopping Cart"
		>
			{/* Cart Icon */}
			<svg
				className="w-6 h-6"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293a1 1 0 00-.263 1.157l1.905 5.93A2 2 0 0010.25 23h3.5a2 2 0 001.941-1.515l1.905-5.93a1 1 0 00-.263-1.157L17 13M9 5a1 1 0 11-2 0 1 1 0 012 0zm8 0a1 1 0 11-2 0 1 1 0 012 0z"
				/>
			</svg>

			{/* Item Count Badge */}
			{itemCount > 0 && (
				<span
					className={`
						absolute top-0 right-0 flex items-center justify-center
						w-5 h-5 rounded-full text-xs font-bold text-white
						${
							loading
								? 'bg-slate-400'
								: 'bg-red-500'
						}
					`}
				>
					{itemCount > 9 ? '9+' : itemCount}
				</span>
			)}
		</Link>
	);
}
