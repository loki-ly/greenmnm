import Link from "next/link";

export default function ProductCard({ product }) {
	const id = product.id || product._id || product._rev;
	return (
		<article className="bg-white rounded-md shadow-sm hover:shadow-md transition p-4 flex flex-col">
			<div className="h-56 bg-gray-100 rounded flex items-center justify-center mb-4 text-gray-400 overflow-hidden">
				{product.image ? (
					<img 
						src={product.image} 
						alt={product.name}
						className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
						onError={(e) => {
							e.target.style.display = 'none';
						}}
					/>
				) : (
					<span>No Image</span>
				)}
			</div>
			<h3 className="text-lg font-semibold mb-2 truncate">
				{product.name}
			</h3>
			{product.description && (
				<p className="text-sm text-gray-600 mb-4 line-clamp-2">
					{product.description}
				</p>
			)}
			<div className="mt-auto flex items-center justify-between">
				<div className="text-lg font-bold">${product.price}</div>
				<div className="space-x-2">
					<Link
						href={"/products/" + id}
						className="text-sm p-[7px] text-blue-800 hover:underline"
					>
						View
					</Link>
					<button className="px-5 py-1 bg-blue-600 text-white rounded text-sm">
						Add
					</button>
				</div>
			</div>
		</article>
	);
}
