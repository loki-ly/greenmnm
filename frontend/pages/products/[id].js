/**
 * Product Details Page
 * - Displays full product information
 * - Fetches product by ID from /api/products/:id
 * - Shows images, description, reviews, related info
 * - Add to cart functionality (placeholder)
 */
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import axios from "axios";
import { squadApi } from "../../utils/api";

const API_BASE = "http://localhost:3000";

export default function ProductDetails() {
	const router = useRouter();
	const { id } = router.query;
	const [product, setProduct] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [quantity, setQuantity] = useState(1);
	const [addedToCart, setAddedToCart] = useState(false);
	const [creatingSquad, setCreatingSquad] = useState(false);
	const [squadError, setSquadError] = useState("");

	// Fetch product details
	useEffect(() => {
		if (!id) return;

		let mounted = true;

		async function fetchProduct() {
			setLoading(true);
			setError("");
			try {
				const res = await axios.get(`${API_BASE}/api/products/${id}`);
				if (mounted) {
					setProduct(res.data);
				}
			} catch (err) {
				if (mounted) {
					setError(
						err.response?.data?.error ||
							err.message ||
							"Failed to load product",
					);
					console.error(err);
				}
			} finally {
				if (mounted) {
					setLoading(false);
				}
			}
		}

		fetchProduct();

		return () => {
			mounted = false;
		};
	}, [id]);

	const handleAddToCart = () => {
		setAddedToCart(true);
		setTimeout(() => setAddedToCart(false), 2000);
	};

	const handleQuantityChange = (value) => {
		const num = parseInt(value);
		if (num > 0 && num <= (product?.stock || 1)) {
			setQuantity(num);
		}
	};

	const handleStartSquad = async () => {
		if (!product) {
			return;
		}

		setCreatingSquad(true);
		setSquadError("");
		try {
			const payload = {
				product_id: product.product_id || product._id || id,
			};
			const result = await squadApi.create(payload);
			router.push(`/squads/${result.squad_id}`);
		} catch (err) {
			if (err.status === 401) {
				router.push(
					`/login?next=${encodeURIComponent(`/products/${id}`)}`,
				);
				return;
			}

			setSquadError(err.message || "Failed to start squad");
		} finally {
			setCreatingSquad(false);
		}
	};

	if (!id) {
		return (
			<div className="pt-24 min-h-screen bg-slate-50 dark:bg-slate-900">
				<div className="max-w-6xl mx-auto px-4 py-8">
					<p className="text-slate-600 dark:text-slate-400">
						Loading...
					</p>
				</div>
			</div>
		);
	}

	if (loading) {
		return (
			<div className="pt-24 min-h-screen bg-slate-50 dark:bg-slate-900">
				<div className="max-w-6xl mx-auto px-4 py-8">
					<div className="text-center">
						<div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
						<p className="mt-2 text-slate-600 dark:text-slate-400">
							Loading product details...
						</p>
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="pt-24 min-h-screen bg-slate-50 dark:bg-slate-900">
				<div className="max-w-6xl mx-auto px-4 py-8">
					<div className="mb-6">
						<Link
							href="/products"
							className="text-teal-600 dark:text-teal-400 hover:underline mb-4 inline-block"
						>
							← Back to Products
						</Link>
					</div>
					<div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
						<p className="text-red-700 dark:text-red-400">
							{error}
						</p>
					</div>
				</div>
			</div>
		);
	}

	if (!product) {
		return (
			<div className="pt-24 min-h-screen bg-slate-50 dark:bg-slate-900">
				<div className="max-w-6xl mx-auto px-4 py-8">
					<Link
						href="/products"
						className="text-teal-600 dark:text-teal-400 hover:underline mb-4 inline-block"
					>
						← Back to Products
					</Link>
					<p className="text-slate-600 dark:text-slate-400">
						Product not found.
					</p>
				</div>
			</div>
		);
	}


	// Adapt to new schema - support both old and new field names
	const inStock = true; // New schema doesn't include stock, assume available
	const price = product["Product Price"] ? parseFloat(product["Product Price"].replace(/[^\d.]/g, "")) : (product.price || 0);
	const squadCapacity = product.current_squad_capacity || null;
	const squadDiscount = product.max_squad_discount || null;
	const ratingString = product["Product Ratings"] || "";
	const averageRating = ratingString ? parseFloat(ratingString.split(" ")[0]) : 0;
	const reviewCount = ratingString ? parseInt(ratingString.replace(/\D/g, "")) : 0;
	const title = product.Title || product.name || "Product";
	const manufacturer = product["Product Manufacturer"] || "";
	const hdImage = product["Product HD Image"] || product["Product Thumbnail"] || product.image || "";
	const category = product.Category || product.categories?.[0] || "Uncategorized";
	const description = product["Product Description"] || product.description || "";
	const offer = product.Offer || "";
	const previousPrice = product["Product Previous Price"] || "";
	const sku = product["Product SKU"] || product.sku || "N/A";
	const stock = product.stock || 0;

	return (
		<div className="pt-24 min-h-screen bg-slate-50 dark:bg-slate-900 pb-16">
			<div className="max-w-6xl mx-auto px-4 py-8">
				{/* Back Button */}
				<Link
					href="/products"
					className="text-teal-600 dark:text-teal-400 hover:underline mb-6 inline-flex items-center gap-1"
				>
					← Back to Products
				</Link>

				{/* Main Content Grid */}
				<div className="grid md:grid-cols-2 gap-8 mb-8">
					{/* Product Image */}
					<div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 flex items-center justify-center">
						{hdImage ? (
							<img
								src={hdImage}
								alt={title}
								className="w-full h-auto max-h-96 object-contain"
								onError={(e) => {
									e.target.style.display = "none";
								}}
							/>
						) : (
							<div className="text-center text-slate-400">
								<p className="text-lg">No image available</p>
							</div>
						)}
					</div>

					{/* Product Info & Purchase */}
					<div className="flex flex-col gap-6">
						{/* Header Info */}
						<div>
							<h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
							   {title}
						</h1>
						<p className="text-slate-600 dark:text-slate-400 mb-4">
							   {manufacturer && `By ${manufacturer}`}
						</p>

						{/* Offer Badge */}
						{offer && (
							<div className="inline-block mb-4 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
								{offer}
							</div>
						)}
								<div className="flex items-center">
									{Array.from({ length: 5 }).map((_, i) => (
										<span
											key={i}
											className={`text-lg ${
												i < Math.floor(averageRating)
													? "text-yellow-400"
													: "text-gray-300"
											}`}
										>
											★
										</span>
									))}
								</div>
								<span className="text-sm text-slate-600 dark:text-slate-400">
									{averageRating.toFixed(1)} ({reviewCount}{" "}
									review{reviewCount !== 1 ? "s" : ""})
								</span>
							</div>
						</div>

						{/* Price Section */}
						<div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
							       <div className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
								       {product["Product Price"]}
							       </div>
						{previousPrice && (
							<div className="text-sm text-gray-400 line-through mb-2">
								{previousPrice}
							</div>
						)}
						</div>

						{/* Squad Purchase */}
						<div className="bg-emerald-50 rounded-lg p-5 border border-emerald-200">
							<div className="flex items-center justify-between gap-3 mb-3">
								<h3 className="text-lg font-semibold text-emerald-900">
									Squad Purchase
								</h3>
								{Boolean(squadCapacity) && (
									<span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-1 rounded">
										Capacity: {squadCapacity}
									</span>
								)}
							</div>
							<p className="text-sm text-emerald-800 mb-4">
								Start a 30-minute group buy and unlock better
								pricing for nearby members.
								{squadDiscount > 0
									? ` Max discount: ${squadDiscount.toFixed(0)}%`
									: ""}
							</p>
							<button
								onClick={handleStartSquad}
								disabled={creatingSquad || !inStock}
								className="w-full px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white rounded-lg font-semibold transition-colors"
							>
								{creatingSquad
									? "Creating squad..."
									: "Start Squad Purchase"}
							</button>
							{squadError && (
								<p className="mt-2 text-sm text-red-700">
									{squadError}
								</p>
							)}
						</div>

						{/* Quantity & Add to Cart */}
						{inStock && (
							<div className="space-y-3">
								<div>
									<label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
										Quantity
									</label>
									<select
										value={quantity}
										onChange={(e) =>
											handleQuantityChange(e.target.value)
										}
										className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
									>
										{Array.from(
											{
												length: Math.min(
													10,
													product.stock,
												),
											},
											(_, i) => i + 1,
										).map((num) => (
											<option key={num} value={num}>
												{num}
											</option>
										))}
									</select>
								</div>
								<button
									onClick={handleAddToCart}
									className="w-full px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold transition-all"
								>
									{addedToCart
										? "✓ Added to Cart"
										: "Add to Cart"}
								</button>
							</div>
						)}

						{/* Categories & Tags */}
						<div>
							<h3 className="font-semibold text-slate-900 dark:text-white mb-2">
								Categories
							</h3>
							<p className="text-slate-700 dark:text-slate-300">
								{product.category || "Uncategorized"}
							</p>
						</div>

						{product.tags && product.tags.length > 0 && (
							<div>
								<h3 className="font-semibold text-slate-900 dark:text-white mb-2">
									Tags
								</h3>
								<div className="flex flex-wrap gap-2">
									{product.tags.map((tag) => (
										<span
											key={tag}
											className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full text-sm"
										>
											{tag}
										</span>
									))}
								</div>
							</div>
						)}
					</div>
				</div>

				{/* Description Section */}
			{description && (
				<div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 mb-8 border border-slate-200 dark:border-slate-700">
					<h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
						Description
					</h2>
					<p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
						{description}
					</p>
				</div>
			)}

				{/* Product Details Table */}
			<div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 border border-slate-200 dark:border-slate-700 mb-8">
				<h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
					Product Details
				</h2>
				<div className="grid md:grid-cols-2 gap-4">
					<div className="space-y-3">
						<div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
							<span className="font-medium text-slate-700 dark:text-slate-300">
								Brand
							</span>
							<span className="text-slate-900 dark:text-white">
								{manufacturer || "N/A"}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
							<span className="font-medium text-slate-700 dark:text-slate-300">
								Category
							</span>
							<span className="text-slate-900 dark:text-white">
								{category}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
							<span className="font-medium text-slate-700 dark:text-slate-300">
								SKU
							</span>
							<span className="text-slate-900 dark:text-white">
								{sku}
							</span>
						</div>
					</div>
					<div className="space-y-3">
						<div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
							<span className="font-medium text-slate-700 dark:text-slate-300">
								Stock
							</span>
							<span className="text-slate-900 dark:text-white">
								{stock > 0 ? `${stock} units` : "Out of Stock"}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
							<span className="font-medium text-slate-700 dark:text-slate-300">
								Status
							</span>
							<span className={`px-2 py-1 rounded text-sm font-semibold ${inStock ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"}`}>
								{inStock ? "Available" : "Unavailable"}
							</span>
						</div>
						<div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
							<span className="font-medium text-slate-700 dark:text-slate-300">
								Rating
							</span>
							<span className="text-slate-900 dark:text-white">
								{averageRating.toFixed(1)} / 5.0
							</span>
						</div>
					</div>
				</div>

				{/* Continue Shopping Button */}
				<div className="mt-8 text-center">
					<Link
						href="/products"
						className="inline-block px-6 py-3 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
					>
						Continue Shopping
					</Link>
				</div>
			</div>
		</div>
	);
}
