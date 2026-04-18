/**
 * Authentication routes
 * - POST /register -> create account
 * - POST /login -> authenticate
 * - POST /logout -> clear cookie
 * - GET /me -> returns current user (protected)
 */
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authJwt = require("../middlewares/authJwt");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
// `me` is protected by the JWT middleware
router.get("/me", authJwt, authController.me);

module.exports = router;
