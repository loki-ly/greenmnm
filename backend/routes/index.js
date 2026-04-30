/**
 * Central API router
 * Mounts resource routers under /users, /products, /auth, /uploads, /admin
 */
const express = require("express");
const router = express.Router();

const userRoutes = require("./userRoutes");
const productRoutes = require("./productRoutes");
const authRoutes = require("./authRoutes");
const uploadsRoutes = require("./uploadsRoutes");
const adminRoutes = require("./adminRoutes");
const squadRoutes = require("./squadRoutes");
const searchRoutes = require("./searchRoutes");
const chatRoutes = require("./chatRoutes");
const postRoutes = require("./postRoutes");
const notificationRoutes = require("./notificationRoutes");
const cartRoutes = require("./cartRoutes");

// Mount sub-routers
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/auth", authRoutes);
router.use("/uploads", uploadsRoutes);
router.use("/admin", adminRoutes);
router.use("/squads", squadRoutes);
router.use("/search", searchRoutes);
router.use("/chats", chatRoutes);
router.use("/posts", postRoutes);
router.use("/notifications", notificationRoutes);
router.use("/cart", cartRoutes);

module.exports = router;
