require("dotenv").config();

const { connectDatabase } = require("../src/config/database");
const productModel = require("../models/productModel");
const { logger } = require("../src/utils/logger");

const seedProducts = [
	{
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
		images: [],
		isActive: true,
	},
	{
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
		images: [],
		isActive: true,
	},
	{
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
		images: [],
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
