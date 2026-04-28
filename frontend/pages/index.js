// Modernized homepage with hero and featured products
// Notes for contributors:
// - This page server-side renders featured products using `getServerSideProps`.
// - The backend API base URL is hardcoded to localhost for local development;
//   replace with an environment-driven URL for production deployments.
// - Avoid rendering sensitive fields returned by the API directly in the UI.
import Link from 'next/link';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import { useState, useEffect } from 'react';

export default function Home({ products = [] }) {
	const [user, setUser] = useState(null);

	useEffect(() => {
		async function fetchUser() {
			try {
				const res = await fetch('http://localhost:3000/api/auth/me', {
					credentials: 'include',
				});
				if (res.ok) {
					const data = await res.json();
					setUser(data.user || data);
				}
			} catch (err) {
				console.error('Failed to fetch user:', err);
			}
		}

		fetchUser();
	}, []);

	return (
		<div>
			<section className="bg-white rounded-lg shadow-sm p-8 mb-8">
				<div className="max-w-[1800px] mx-auto text-center">
					<h1 className="text-3xl font-extrabold mb-4">
						Demo Store — Shop Quality Items{' '}
					</h1>
					<p className="text-gray-600 mb-6">
						Fast, local demo store to showcase product listings and
						authentication flows.
					</p>
					<div className="flex gap-4 justify-center flex-wrap">
						<Link
							href="/products"
							className="inline-block px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
						>
							Browse Products
						</Link>
						<Link
							href="/feeds"
							className="inline-block px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
						>
							📰 Community Feed
						</Link>
						{user && (
							<Link
								href="/chat"
								className="inline-block px-6 py-3 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors"
							>
								💬 Messages
							</Link>
						)}
					</div>
				</div>
			</section>

			{/* Featured Products Section */}
			<section className="max-w-[1800px] mx-auto">
				<h2 className="text-2xl font-bold mb-6">Featured Products</h2>
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
					{products.map((p) => (
						<ProductCard key={p.id || p._id} product={p} />
					))}
				</div>
			</section>
		</div>
	);
}

export async function getServerSideProps() {
	try {
		// Server-side fetch of products. Keep this fast and handle errors
		// gracefully so the page still renders.
		const res = await axios.get('http://localhost:3000/api/products');
		const products = res.data || [];
		// Limit the number of featured items to avoid heavy payloads.
		return { props: { products: products.slice(0, 12) } };
	} catch (err) {
		return { props: { products: [] } };
	}
}