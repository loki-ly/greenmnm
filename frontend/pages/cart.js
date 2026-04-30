/**
 * Cart Page
 * Main page for displaying and managing shopping cart
 * 
 * Route: /cart
 * Auth: Required - redirects to login if not authenticated
 */
import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Cart from '../components/Cart';
import Layout from '../components/Layout';
import { useRouter } from 'next/router';

const API_BASE = 'http://localhost:3000';

export default function CartPage() {
	const router = useRouter();
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [loading, setLoading] = useState(true);

	// Check authentication on mount
	useEffect(() => {
		let mounted = true;

		async function checkAuth() {
			try {
				const res = await fetch(`${API_BASE}/api/auth/me`, {
					credentials: 'include',
				});

				if (!mounted) return;

				if (res.status === 401) {
					// Not authenticated - redirect to login
					router.push('/login');
					return;
				}

				if (res.ok) {
					setIsAuthenticated(true);
				} else {
					// Other error - redirect to login
					router.push('/login');
				}
			} catch (err) {
				if (mounted) {
					console.error('Auth check failed:', err);
					router.push('/login');
				}
			} finally {
				if (mounted) {
					setLoading(false);
				}
			}
		}

		checkAuth();

		return () => {
			mounted = false;
		};
	}, [router]);

	if (loading) {
		return (
			<>
				<Head>
					<title>Shopping Cart - GreenMart</title>
					<meta
						name="description"
						content="View and manage your shopping cart"
					/>
				</Head>
				<Layout>
					<div className="flex justify-center items-center p-8">
						<div className="text-gray-500">Loading cart...</div>
					</div>
				</Layout>
			</>
		);
	}

	if (!isAuthenticated) {
		return null;
	}

	return (
		<>
			<Head>
				<title>Shopping Cart - GreenMart</title>
				<meta
					name="description"
					content="View and manage your shopping cart"
				/>
			</Head>

			<Layout>
				<Cart />
			</Layout>
		</>
	);
}
