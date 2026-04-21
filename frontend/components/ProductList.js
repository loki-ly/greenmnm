// Simple presentational component that lists products
// Expects `products` to be an array of product objects with schema fields
export default function ProductList({ products }) {
	if (!products || products.length === 0)
		return <p>No products available.</p>;
	
	return (
		<div className="product-list">
			{products.map((p) => {
				const title = p.Title || p.name || "Product";
				const price = p["Product Price"] || `$${p.price}`;
				const thumbnail = p["Product Thumbnail"] || p["Product HD Image"] || p.image;
				const id = p._id || p["Product ID"] || p.id;
				
				return (
					<div key={id} className="product">
						{thumbnail && <img src={thumbnail} alt={title} />}
						<h3>{title}</h3>
						<p>Price: {price}</p>
					</div>
				);
			})}
		</div>
	);
}
