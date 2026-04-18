/**
 * Authentication routes
 * - POST /register -> create account
 * - POST /login -> authenticate
 * - POST /logout -> clear cookie
 * - GET /me -> returns current user (protected)
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const sanitizeUserInput = require('../middlewares/sanitizeUserInput');
const authJwt = require('../middlewares/authJwt');

// Apply input sanitization to public auth endpoints to normalize inputs
// and strip any client-provided flags we don't trust (e.g. status, kycVerified).
router.post('/register', sanitizeUserInput, authController.register);
router.post('/login', sanitizeUserInput, authController.login);
router.post('/logout', authController.logout);
// `me` is protected by the JWT middleware
router.get('/me', authJwt, authController.me);

module.exports = router;
