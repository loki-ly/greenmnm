import axios from 'axios';
import ProductCard from '../components/ProductCard';

// Products page - server-side renders product list by calling the backend API
// Notes:
// - This page uses `getServerSideProps` to fetch data on each request. In
//   production consider using a caching layer or `getStaticProps` + revalidate
//   depending on freshness requirements.
// - Avoid displaying any private or sensitive fields returned by the API.
export default function Products({ products }) {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Products</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((p) => (
                    <ProductCard key={p.id || p._id} product={p} />
                ))}
            </div>
        </div>
    );
}

/**
 * getServerSideProps runs on the server on every request
            // Log could be added here if desired
            return { props: { products: [] } };
        }
 */
export async function getServerSideProps() {
    try {
        const res = await axios.get('http://localhost:3000/api/products');
        return { props: { products: res.data } };
    } catch (error) {
        // Log could be added here if desired
        return { props: { products: [] } };
    }
}
