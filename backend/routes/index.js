/**
 * Central API router
 * Mounts resource routers under /users, /products, /auth
 */
const express = require("express");
const router = express.Router();

const userRoutes = require("./userRoutes");
const productRoutes = require("./productRoutes");
const authRoutes = require("./authRoutes");

// Mount sub-routers
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/auth", authRoutes);

module.exports = router;
