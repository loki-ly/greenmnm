/**
 * Cart Page
 * Main page for displaying and managing shopping cart
 * 
 * Route: /cart
 * Auth: Required
 */
import React, { useEffect } from 'react';
import Head from 'next/head';
import Cart from '../components/Cart';
import Layout from '../components/Layout';
import { useRouter } from 'next/router';

export default function CartPage() {
	const router = useRouter();

	// You could add auth check here if needed
	useEffect(() => {
		// Optional: Add authentication check
		// const token = localStorage.getItem('token');
		// if (!token) {
		//   router.push('/login');
		// }
	}, [router]);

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
