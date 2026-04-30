/**
 * Cart routes
 * - All endpoints require authentication
 * - Consumers can manage their own cart
 */
const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const authJwt = require("../middlewares/authJwt");

// All cart routes require authentication
router.use(authJwt);

// GET /api/cart - get user's cart
router.get("/", cartController.getCart);

// POST /api/cart/items - add item to cart
router.post("/items", cartController.addItem);

// PATCH /api/cart/items/:productId - update item quantity
router.patch("/items/:productId", cartController.updateItemQuantity);

// DELETE /api/cart/items/:productId - remove item from cart
router.delete("/items/:productId", cartController.removeItem);

// DELETE /api/cart - clear entire cart
router.delete("/", cartController.clearCart);

// GET /api/cart/total - get cart total
router.get("/total", cartController.getCartTotal);

module.exports = router;
