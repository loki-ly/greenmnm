/**
 * Uploads routes
 */
const express = require('express');
const router = express.Router();
const uploadsController = require('../controllers/uploadsController');
const authJwt = require('../middlewares/authJwt');

// POST /api/uploads/presign
router.post('/presign', authJwt, uploadsController.presign);

module.exports = router;
