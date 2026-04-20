/**
 * Admin routes
 * All endpoints protected by JWT authentication and admin role requirement
 * - PATCH /users/:id/role - update user role
 * - PATCH /users/:id/status - update user status
 * - DELETE /users/:id - delete user
 * - GET /users - list all users (with filtering)
 * - GET /stats - get admin dashboard statistics
 */
const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authJwt = require("../middlewares/authJwt");
const authorize = require("../middlewares/authorize");

// All admin routes require JWT authentication and admin role
router.use(authJwt);
router.use(authorize("admin"));

// GET /api/admin/users - list all users (with optional role/status filtering)
router.get("/users", adminController.listAllUsers);

// PATCH /api/admin/users/:id/role - update user role
router.patch("/users/:id/role", adminController.updateUserRole);

// PATCH /api/admin/users/:id/status - update user status and KYC verification
router.patch("/users/:id/status", adminController.updateUserStatus);

// DELETE /api/admin/users/:id - delete user
router.delete("/users/:id", adminController.deleteUser);

// GET /api/admin/stats - get dashboard statistics
router.get("/stats", adminController.getStats);

module.exports = router;
