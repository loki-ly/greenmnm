/**
 * Product routes
 * - GET endpoints are public
 * - POST/PUT/DELETE require authentication and appropriate role
 */
const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const authJwt = require("../middlewares/authJwt");
const authorize = require("../middlewares/authorize");

// GET /api/products - list all products (public)
router.get("/", productController.listProducts);

// GET /api/products/:id - get single product (public)
router.get("/:id", productController.getProduct);

// POST /api/products - create product (admin or designer only)
router.post(
	"/",
	authJwt,
	authorize(["admin", "designer"]),
	productController.createProduct,
);

// PUT /api/products/:id - update product (admin or designer only)
router.put(
	"/:id",
	authJwt,
	authorize(["admin", "designer"]),
	productController.updateProduct,
);

// DELETE /api/products/:id - delete product (admin only)
router.delete(
	"/:id",
	authJwt,
	authorize("admin"),
	productController.deleteProduct,
);

module.exports = router;
