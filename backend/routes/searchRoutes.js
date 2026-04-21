/**
 * RAG-based product search routes
 * Handles text, image, and hybrid search via Python FastAPI microservice
 */
const express = require('express');
const multer = require('multer');
const ProductSearchService = require('../services/productSearch');

const router = express.Router();
const searchService = new ProductSearchService(
  process.env.SEARCH_SERVICE_URL || 'http://localhost:8000'
);

// Configure multer for image uploads
const upload = multer({
  dest: 'uploads/temp/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only jpeg, png, webp, gif allowed.'));
    }
  },
});

/**
 * POST /api/search/rag/text
 * Search products by text query using RAG
 * Body: { query: string, top_k?: number }
 */
router.post('/rag/text', async (req, res, next) => {
  try {
    const { query, top_k } = req.body;

    if (!query || String(query).trim() === '') {
      return res.status(400).json({
        error: 'query parameter is required',
      });
    }

    const topK = Math.min(parseInt(top_k) || 5, 50);
    const results = await searchService.searchByText(query, topK);
    res.json(results);
  } catch (error) {
    console.error('RAG text search error:', error);
    res.status(503).json({
      error: error.message || 'RAG search failed',
    });
  }
});

/**
 * POST /api/search/rag/image
 * Search products by image using RAG
 * Form Data: image (file), top_k? (number)
 */
router.post('/rag/image', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'image file is required',
      });
    }

    const topK = Math.min(parseInt(req.body.top_k) || 5, 50);
    const results = await searchService.searchByImage(req.file.path, topK);

    // Clean up uploaded file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    res.json(results);
  } catch (error) {
    console.error('RAG image search error:', error);
    // Clean up on error
    if (req.file) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    res.status(503).json({
      error: error.message || 'RAG image search failed',
    });
  }
});

/**
 * POST /api/search/rag/hybrid
 * Search products by both text and image using RAG
 * Form Data: query (string), image (file), top_k? (number)
 */
router.post('/rag/hybrid', upload.single('image'), async (req, res, next) => {
  try {
    const { query, top_k } = req.body;

    if (!query || !req.file) {
      return res.status(400).json({
        error: 'Both query text and image file are required',
      });
    }

    const topK = Math.min(parseInt(top_k) || 5, 50);
    const results = await searchService.searchHybrid(query, req.file.path, topK);

    // Clean up uploaded file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    res.json(results);
  } catch (error) {
    console.error('RAG hybrid search error:', error);
    // Clean up on error
    if (req.file) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
    res.status(503).json({
      error: error.message || 'RAG hybrid search failed',
    });
  }
});

/**
 * GET /api/search/rag/health
 * Check if RAG search service is available
 */
router.get('/rag/health', async (req, res) => {
  try {
    const isHealthy = await searchService.isHealthy();
    res.json({ healthy: isHealthy });
  } catch (error) {
    res.json({ healthy: false });
  }
});

module.exports = router;
