import Link from "next/link";
import { useState } from "react";
import { getProductThumbnail, getFallbackImage } from "../utils/imageUtils";
import AddToCartButton from "./AddToCartButton";

export default function ProductCard({ product }) {
	const [imageError, setImageError] = useState(false);
	
	const id = product._id || product["Product ID"] || product.id;
	const title = product.Title || product.name || "Product";
	const price = product["Product Price"] || (product.price ? `$${product.price.toFixed(2)}` : "N/A");
	const thumbnail = imageError ? getFallbackImage(product.Category) : getProductThumbnail(product);
	const rating = product["Product Ratings"];
	const offer = product.Offer;
	const manufacturer = product["Product Manufacturer"] || "";
	const description = product["Product Description"] || product.description;
	const previousPrice = product["Product Previous Price"];

	const handleImageError = () => {
		setImageError(true);
	};

	return (
		<article className="bg-white rounded-md shadow-sm hover:shadow-md transition p-4 flex flex-col h-full">
			{/* Image Container */}
			<div className="h-56 bg-gray-100 rounded flex items-center justify-center mb-4 text-gray-400 overflow-hidden relative">
				{offer && (
					<div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold z-10">
						{offer}
					</div>
				)}
				{thumbnail && !imageError ? (
					<img 
						src={thumbnail} 
						alt={title}
						className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
						onError={handleImageError}
						loading="lazy"
					/>
				) : (
					<div className="flex flex-col items-center justify-center w-full h-full">
						<svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
						</svg>
						<span className="text-sm">No Image</span>
					</div>
				)}
			</div>

			{/* Manufacturer */}
			{manufacturer && (
				<p className="text-xs text-gray-500 mb-1">
					{manufacturer}
				</p>
			)}

			{/* Title */}
			<h3 className="text-lg font-semibold mb-2 line-clamp-2">
				{title}
			</h3>

			{/* Description */}
			{description && (
				<p className="text-sm text-gray-600 mb-3 line-clamp-2">
					{description}
				</p>
			)}

			{/* Ratings */}
			{rating && (
				<p className="text-xs text-yellow-600 mb-2">
					★ {rating}
				</p>
			)}

			{/* Price Section */}
			<div className="mt-auto pt-3 border-t">
				<div className="flex items-center gap-2 mb-3">
					<div className="text-lg font-bold text-green-600">
						{price}
					</div>
					{previousPrice && (
						<div className="text-sm text-gray-400 line-through">
							{previousPrice}
						</div>
					)}
				</div>

				{/* Actions */}
			<div className="flex flex-col gap-2">
				<Link
					href={"/products/" + id}
					className="text-center text-sm p-2 text-blue-800 hover:underline"
				>
					View Details
				</Link>
				<AddToCartButton
					productId={id}
					productName={title}
					quantity={1}
					className="w-full"
					label="Add to Cart"
				/>
			</div>
		</div>
		</article>
	);
}
