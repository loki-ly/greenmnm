/**
 * User routes
 */
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authJwt = require('../middlewares/authJwt');
const sanitizeUserInput = require('../middlewares/sanitizeUserInput');

// GET /api/users
router.get('/', userController.listUsers);
// GET /api/users/:id
router.get('/:id', userController.getUser);

// PATCH /api/users/me/profile - update current user's profile (protected)
// This route is protected by `authJwt` and runs `sanitizeUserInput` so the
// server receives normalized, safe input. Clients cannot set admin-only
// flags (status, kycVerified, etc.) — those are controlled by admins only.
router.patch(
    '/me/profile',
    authJwt,
    sanitizeUserInput,
    userController.updateProfile,
);

module.exports = router;
