// Modernized homepage with hero and featured products
// Notes for contributors:
// - This page server-side renders featured products using `getServerSideProps`.
// - The backend API base URL is hardcoded to localhost for local development;
//   replace with an environment-driven URL for production deployments.
// - Avoid rendering sensitive fields returned by the API directly in the UI.
import Link from 'next/link';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

export default function Home({ products = [] }) {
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
                    <Link
                        href="/products"
                        className="inline-block px-6 py-3 bg-blue-600 text-white rounded"
                    >
                        Browse Products
                    </Link>
                </div>
            </section>

            <section>
                <h2 className="text-2xl font-semibold mb-4">
                    Featured Products
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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
