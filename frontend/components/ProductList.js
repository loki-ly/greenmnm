// Simple presentational component that lists products
// Expects `products` to be an array of objects with `id`, `name`, `price`.
export default function ProductList({ products }) {
	if (!products || products.length === 0)
		return <p>No products available.</p>;
	return (
		<div className="product-list">
			{products.map((p) => (
				<div key={p.id} className="product">
					<img src={p.image} alt={p.name} />
					<h3>{p.name}</h3>
					<p>Price: ${p.price}</p>
				</div>
			))}
		</div>
	);
}
