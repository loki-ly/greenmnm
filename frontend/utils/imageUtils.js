/**
 * Image utilities for product display
 */

// Default placeholder image from Unsplash with fallback
const DEFAULT_PRODUCT_IMAGE = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop";

const PLACEHOLDER_IMAGES = {
	garden: "https://images.unsplash.com/photo-1469022563149-aa64dbd37dae?w=500&h=500&fit=crop",
	lighting: "https://images.unsplash.com/photo-1565636192335-14375bc721ee?w=500&h=500&fit=crop",
	sustainable: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=500&h=500&fit=crop",
	kitchen: "https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=500&h=500&fit=crop",
	sports: "https://images.unsplash.com/photo-1602088113235-229c19758e9f?w=500&h=500&fit=crop",
	default: DEFAULT_PRODUCT_IMAGE,
};

/**
 * Get a fallback image based on category
 */
export function getFallbackImage(category) {
	if (!category) return DEFAULT_PRODUCT_IMAGE;
	const key = category.toLowerCase().split(" ")[0];
	return PLACEHOLDER_IMAGES[key] || DEFAULT_PRODUCT_IMAGE;
}

/**
 * Get the best available image for a product
 */
export function getProductImage(product) {
	// Try new schema fields first
	if (product["Product HD Image"]) return product["Product HD Image"];
	if (product["Product Thumbnail"]) return product["Product Thumbnail"];
	
	// Try legacy fields
	if (product.image) return product.image;
	if (product.images && product.images.length > 0) return product.images[0];
	
	// Return category-based fallback
	const category = product.Category || product.categories?.[0];
	return getFallbackImage(category);
}

/**
 * Get thumbnail image for product cards
 */
export function getProductThumbnail(product) {
	// Try thumbnail first (smaller, optimized for lists)
	if (product["Product Thumbnail"]) return product["Product Thumbnail"];
	
	// Fall back to full image
	return getProductImage(product);
}

export default {
	getFallbackImage,
	getProductImage,
	getProductThumbnail,
	DEFAULT_PRODUCT_IMAGE,
	PLACEHOLDER_IMAGES,
};
