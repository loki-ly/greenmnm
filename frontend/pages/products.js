import axios from 'axios';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

const API_BASE = "http://localhost:3000";
const ITEMS_PER_PAGE = 30;

export default function Products({ initialProducts, initialTotal, initialPage, initialQuery }) {
    const router = useRouter();
    const [products, setProducts] = useState(initialProducts);
    const [total, setTotal] = useState(initialTotal);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [page, setPage] = useState(initialPage || 1);
    const [searchQuery, setSearchQuery] = useState(initialQuery || "");
    const [debouncedQuery, setDebouncedQuery] = useState(initialQuery || "");
    const isFirstRender = useRef(true);
    

    const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

    // Keep router query in sync when page or debounced search changes
    useEffect(() => {
        const params = new URLSearchParams();
        params.set('page', String(page));
        if (debouncedQuery && debouncedQuery.trim().length > 0) {
            params.set('q', debouncedQuery);
        }
        router.push(`?${params.toString()}`, undefined, { shallow: true });
    }, [page, debouncedQuery]);

    const fetchPage = async (pageNum, qParam) => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.get(`${API_BASE}/api/products`, {
                params: {
                    page: pageNum,
                    limit: ITEMS_PER_PAGE,
                    ...(qParam && String(qParam).trim().length > 0 ? { q: qParam } : {}),
                }
            });
            setProducts(res.data.products);
            setTotal(res.data.total);
        } catch (err) {
            setError("Failed to load products. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
            fetchPage(newPage, debouncedQuery || undefined);
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Debounce search input and trigger fetch
    useEffect(() => {
        const t = setTimeout(() => {
            // Skip initial automatic effect if nothing changed from server-side
            if (isFirstRender.current) {
                isFirstRender.current = false;
                setDebouncedQuery(searchQuery);
                return;
            }

            setDebouncedQuery(searchQuery);
            setPage(1);
            fetchPage(1, searchQuery || undefined);
        }, 350);

        return () => clearTimeout(t);
    }, [searchQuery]);

    

    return (
        <div className="py-8">
            <h1 className="text-3xl font-bold mb-2">Products</h1>
            <p className="text-gray-600 mb-4">
                Showing {products.length} of {total} products
            </p>

            <div className="mb-6 max-w-md">
                <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products (name or description)..."
                    className="w-full px-4 py-2 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center items-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
                        {products.map((p) => (
                            <ProductCard key={p._id || p["Product ID"]} product={p} />
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            loading={loading}
                            onPageChange={handlePageChange}
                        />
                    )}
                </>
            )}
        </div>
    );
}

/**
 * getServerSideProps runs on the server on every request
 * Fetch products for initial page load
 */
export async function getServerSideProps(context) {
    try {
        const pageParam = context.query.page || '1';
        const page = Math.max(1, parseInt(pageParam, 10));
        const qParam = context.query.q || "";

        const res = await axios.get(`${API_BASE}/api/products`, {
            params: {
                page,
                limit: ITEMS_PER_PAGE,
                ...(qParam && qParam.trim().length > 0 ? { q: qParam } : {}),
            }
        });

        return {
            props: {
                initialProducts: res.data.products || [],
                initialTotal: res.data.total || 0,
                initialPage: page
                , initialQuery: qParam
            }
        };
    } catch (error) {
        console.error("Error fetching products:", error);
        return {
            props: {
                initialProducts: [],
                initialTotal: 0,
                initialPage: 1
            }
        };
    }
}
