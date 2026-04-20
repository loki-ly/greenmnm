/**
 * User routes
 */
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authJwt = require("../middlewares/authJwt");
const authorize = require("../middlewares/authorize");
const sanitizeUserInput = require("../middlewares/sanitizeUserInput");

// GET /api/users - list all users (admin only)
router.get("/", authJwt, authorize("admin"), userController.listUsers);

// GET /api/users/:id - get user by id (authenticated users can view public profile)
router.get("/:id", authJwt, userController.getUser);

// PATCH /api/users/me/profile - update current user's profile (protected)
// This route is protected by `authJwt` and runs `sanitizeUserInput` so the
// server receives normalized, safe input. Clients cannot set admin-only
// flags (status, kycVerified, etc.) — those are controlled by admins only.
router.patch(
	"/me/profile",
	authJwt,
	sanitizeUserInput,
	userController.updateProfile,
);

module.exports = router;
