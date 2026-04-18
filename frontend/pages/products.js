import axios from "axios";
import ProductCard from "../components/ProductCard";

// Products page - server-side renders product list by calling the backend API
export default function Products({ products }) {
	return (
		<div>
			<h1 className="text-2xl font-bold mb-6">Products</h1>
			<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
				{products.map(p => (
					<ProductCard key={p.id || p._id} product={p} />
				))}
			</div>
		</div>
	);
}

/**
 * getServerSideProps runs on the server on every request
 * - Fetches products from the backend API using axios
 * - Returns an empty array on failure to avoid crashing the page
 */
export async function getServerSideProps() {
	try {
		const res = await axios.get("http://localhost:3000/api/products");
		return { props: { products: res.data } };
	} catch (err) {
		// Log could be added here if desired
		return { props: { products: [] } };
	}
}
