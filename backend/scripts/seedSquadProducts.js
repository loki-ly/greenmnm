require("dotenv").config();

const { connectDatabase } = require("../src/config/database");
const productModel = require("../models/productModel");
const { logger } = require("../src/utils/logger");

require("dotenv").config();

const { connectDatabase } = require("../src/config/database");
const productModel = require("../models/productModel");
const { logger } = require("../src/utils/logger");

const seedProducts = [
	{
		// New Schema Fields
		Title: "Eco Bamboo Planter",
		"Product ID": 1001,
		"Product SKU": 10001,
		"Product Manufacturer": "GreenMart",
		"Product Price": "$24.99",
		"Product Thumbnail": "https://images.unsplash.com/photo-1469022563149-aa64dbd37dae?w=265&h=265&fit=crop",
		"Product HD Image": "https://images.unsplash.com/photo-1469022563149-aa64dbd37dae?w=454&h=454&fit=crop",
		"Product Description": "Durable bamboo planter perfect for balcony and indoor plants. Made from sustainable bamboo with excellent drainage.",
		"Product Ratings": "4.8 out of 5 stars. 156 reviews",
		Category: "Garden & Outdoor",
		Offer: "Buy 2, Save 15%",
		
		// Legacy Fields for Backward Compatibility
		name: "Eco Bamboo Planter",
		sku: "GM-SQUAD-001",
		description: "Durable bamboo planter for balcony and indoor plants.",
		price: 24.99,
		base_price: 24.99,
		current_squad_capacity: 7,
		max_squad_discount: 0.25,
		volume_tier: "small",
		trending_score: 68,
		stock: 240,
		categories: ["garden", "home"],
		isActive: true,
	},
	{
		// New Schema Fields
		Title: "Solar Pathway Lights (4-Pack)",
		"Product ID": 1002,
		"Product SKU": 10002,
		"Product Manufacturer": "SolarTech",
		"Product Price": "$39.99",
		"Product Thumbnail": "https://images.unsplash.com/photo-1565636192335-14375bc721ee?w=265&h=265&fit=crop",
		"Product HD Image": "https://images.unsplash.com/photo-1565636192335-14375bc721ee?w=454&h=454&fit=crop",
		"Product Description": "Weather-safe solar pathway lights with warm auto-on glow. Perfect for outdoor pathways and gardens.",
		"Product Ratings": "4.6 out of 5 stars. 243 reviews",
		Category: "Lighting",
		Offer: "2 + 1 FREE",
		
		// Legacy Fields for Backward Compatibility
		name: "Solar Pathway Lights (4-Pack)",
		sku: "GM-SQUAD-002",
		description: "Weather-safe pathway lights with warm auto-on glow.",
		price: 39.99,
		base_price: 39.99,
		current_squad_capacity: 10,
		max_squad_discount: 0.2,
		volume_tier: "medium",
		trending_score: 83,
		stock: 180,
		categories: ["lighting", "outdoor"],
		isActive: true,
	},
	{
		// New Schema Fields
		Title: "Compost Bin Starter Kit",
		"Product ID": 1003,
		"Product SKU": 10003,
		"Product Manufacturer": "EcoLiving",
		"Product Price": "$54.50",
		"Product Thumbnail": "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=265&h=265&fit=crop",
		"Product HD Image": "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=454&h=454&fit=crop",
		"Product Description": "Compact compost starter with odor filter and comprehensive guide. Start your eco-friendly composting journey today.",
		"Product Ratings": "4.7 out of 5 stars. 189 reviews",
		Category: "Sustainable Living",
		Offer: "First Time Buyer - 20% Off",
		
		// Legacy Fields for Backward Compatibility
		name: "Compost Bin Starter Kit",
		sku: "GM-SQUAD-003",
		description: "Compact compost starter with odor filter and guide.",
		price: 54.5,
		base_price: 54.5,
		current_squad_capacity: 3,
		max_squad_discount: 0.15,
		volume_tier: "large",
		trending_score: 41,
		stock: 95,
		categories: ["sustainable", "kitchen"],
		isActive: true,
	},
	{
		// New Schema Fields
		Title: "Bamboo Cutting Board Set (3-Piece)",
		"Product ID": 1004,
		"Product SKU": 10004,
		"Product Manufacturer": "KitchenCraft",
		"Product Price": "$32.99",
		"Product Thumbnail": "https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=265&h=265&fit=crop",
		"Product HD Image": "https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=454&h=454&fit=crop",
		"Product Description": "Premium bamboo cutting board set with 3 different sizes. Durable, eco-friendly, and perfect for any kitchen.",
		"Product Ratings": "4.9 out of 5 stars. 324 reviews",
		Category: "Kitchen",
		Offer: "Bundle Deal",
		
		// Legacy Fields for Backward Compatibility
		name: "Bamboo Cutting Board Set (3-Piece)",
		sku: "GM-SQUAD-004",
		description: "Premium bamboo cutting board set with 3 different sizes.",
		price: 32.99,
		base_price: 32.99,
		current_squad_capacity: 5,
		max_squad_discount: 0.22,
		volume_tier: "small",
		trending_score: 75,
		stock: 150,
		categories: ["kitchen", "dining"],
		isActive: true,
	},
	{
		// New Schema Fields
		Title: "Portable Water Bottle (1L, Eco-Friendly)",
		"Product ID": 1005,
		"Product SKU": 10005,
		"Product Manufacturer": "HydroFlask",
		"Product Price": "$28.99",
		"Product Thumbnail": "https://images.unsplash.com/photo-1602088113235-229c19758e9f?w=265&h=265&fit=crop",
		"Product HD Image": "https://images.unsplash.com/photo-1602088113235-229c19758e9f?w=454&h=454&fit=crop",
		"Product Description": "Durable 1L eco-friendly water bottle made from recycled materials. Keeps drinks hot or cold for hours.",
		"Product Ratings": "4.7 out of 5 stars. 512 reviews",
		Category: "Sports & Outdoors",
		Offer: "Buy 3, Get 25% Off",
		
		// Legacy Fields for Backward Compatibility
		name: "Portable Water Bottle (1L, Eco-Friendly)",
		sku: "GM-SQUAD-005",
		description: "Durable 1L water bottle that keeps drinks hot or cold for hours.",
		price: 28.99,
		base_price: 28.99,
		current_squad_capacity: 8,
		max_squad_discount: 0.28,
		volume_tier: "medium",
		trending_score: 91,
		stock: 300,
		categories: ["sports", "outdoor"],
		isActive: true,
	},
];

async function seed() {
	await connectDatabase();

	for (const data of seedProducts) {
		await productModel.Model.updateOne(
			{ sku: data.sku },
			{
				$set: data,
				$setOnInsert: { createdBy: "system", updatedBy: "system" },
			},
			{ upsert: true },
		);
	}

	// Backfill existing products so phase-3 services can rely on these fields.
	await productModel.Model.updateMany(
		{ current_squad_capacity: { $exists: false } },
		{
			$set: {
				current_squad_capacity: 7,
				max_squad_discount: 0.25,
				volume_tier: "medium",
				trending_score: 0,
			},
		},
	);

	logger.info("Squad seed completed", {
		seededSkus: seedProducts.map((p) => p.sku),
	});
}

seed()
	.then(() => process.exit(0))
	.catch((error) => {
		logger.error("Squad seed failed", error);
		process.exit(1);
	});
