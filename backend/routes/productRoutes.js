/**
 * Product routes
 */
const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

// GET /api/products
router.get("/", productController.listProducts);
// GET /api/products/:id
router.get("/:id", productController.getProduct);

module.exports = router;
