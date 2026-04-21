# Multimodal Product Search Microservice Integration Guide

## Overview
This guide explains how to integrate the Python FastAPI product search microservice into a Node.js application (both backend and frontend).

**Microservice Details:**
- **Service**: Python FastAPI (runs on `http://localhost:8000`)
- **Model**: SigLIP (google/siglip-base-patch16-224)
- **Vector DB**: Qdrant Cloud
- **Vector Dimension**: 768

---

## Table of Contents
1. [API Reference](#api-reference)
2. [Backend Integration (Node.js)](#backend-integration-nodejs)
3. [Frontend Integration](#frontend-integration)
4. [Setup & Deployment](#setup--deployment)
5. [Error Handling](#error-handling)
6. [Example Project Structure](#example-project-structure)

---

## API Reference

### Endpoint: `POST /search`

**Base URL**: `http://localhost:8000`

**Parameters** (multipart/form-data):
- `query_text` (string, optional): Text query for product search
- `image` (file, optional): Image file for image-based search (jpg/png/webp/gif)
- `top_k` (integer, default: 5): Number of results to return (1-100)

**At least one of `query_text` or `image` must be provided.**

**Response** (200 OK):
```json
{
  "results": [
    {
      "rank": 1,
      "score": 0.8542,
      "product_id": "cb2-1001",
      "name": "Modern Sofa",
      "text_description": "A comfortable sofa...",
      "price": 1299.99,
      "image_path": "https://example.com/image.jpg",
      "category": "Furniture",
      "brand": "CB2"
    },
    ...
  ]
}
```

**Error Responses:**
- `400 Bad Request`: Neither text nor image provided
- `503 Service Unavailable`: Search service not ready
- `500 Internal Server Error`: Search processing failed

---

## Backend Integration (Node.js)

### 1. Install Dependencies

```bash
npm install express axios multer dotenv cors
```

### 2. Create Search Service Module

**File: `src/services/productSearch.js`**

```javascript
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

class ProductSearchService {
  constructor(baseURL = 'http://localhost:8000') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      timeout: 60000, // 60 second timeout for image processing
    });
  }

  /**
   * Search products by text query
   * @param {string} queryText - Text to search for
   * @param {number} topK - Number of results to return
   * @returns {Promise<Object>} Search results
   */
  async searchByText(queryText, topK = 5) {
    try {
      const formData = new FormData();
      formData.append('query_text', queryText);
      formData.append('top_k', topK);

      const response = await this.client.post('/search', formData, {
        headers: formData.getHeaders(),
      });

      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  /**
   * Search products by image
   * @param {string|Buffer} imagePath - Path to image file or Buffer
   * @param {number} topK - Number of results to return
   * @returns {Promise<Object>} Search results
   */
  async searchByImage(imagePath, topK = 5) {
    try {
      const formData = new FormData();
      const fileStream = fs.createReadStream(imagePath);
      formData.append('image', fileStream);
      formData.append('top_k', topK);

      const response = await this.client.post('/search', formData, {
        headers: formData.getHeaders(),
      });

      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  /**
   * Search products by both text and image (hybrid search)
   * @param {string} queryText - Text query
   * @param {string|Buffer} imagePath - Path to image file
   * @param {number} topK - Number of results to return
   * @returns {Promise<Object>} Search results
   */
  async searchHybrid(queryText, imagePath, topK = 5) {
    try {
      const formData = new FormData();
      formData.append('query_text', queryText);
      const fileStream = fs.createReadStream(imagePath);
      formData.append('image', fileStream);
      formData.append('top_k', topK);

      const response = await this.client.post('/search', formData, {
        headers: formData.getHeaders(),
      });

      return response.data;
    } catch (error) {
      throw this._handleError(error);
    }
  }

  /**
   * Handle and normalize API errors
   * @private
   */
  _handleError(error) {
    if (error.response) {
      // API returned an error response
      return {
        status: error.response.status,
        message: error.response.data?.detail || 'Search failed',
        data: error.response.data,
      };
    } else if (error.code === 'ECONNREFUSED') {
      return {
        status: 503,
        message: 'Search service unavailable (connection refused)',
      };
    } else if (error.code === 'ENOTFOUND') {
      return {
        status: 503,
        message: 'Search service hostname not found',
      };
    } else {
      return {
        status: 500,
        message: error.message || 'Unknown error',
      };
    }
  }
}

module.exports = ProductSearchService;
```

### 3. Create Express Routes

**File: `src/routes/search.js`**

```javascript
const express = require('express');
const multer = require('multer');
const ProductSearchService = require('../services/productSearch');

const router = express.Router();
const searchService = new ProductSearchService(
  process.env.SEARCH_SERVICE_URL || 'http://localhost:8000'
);

// Configure multer for image uploads
const upload = multer({
  dest: 'uploads/',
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
 * POST /api/search/text
 * Search by text query
 */
router.post('/text', async (req, res) => {
  try {
    const { query, top_k } = req.body;

    if (!query || query.trim() === '') {
      return res.status(400).json({
        error: 'query parameter is required',
      });
    }

    const results = await searchService.searchByText(query, top_k || 5);
    res.json(results);
  } catch (error) {
    console.error('Text search error:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Search failed',
    });
  }
});

/**
 * POST /api/search/image
 * Search by image upload
 */
router.post('/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'image file is required',
      });
    }

    const { top_k } = req.body;
    const results = await searchService.searchByImage(req.file.path, top_k || 5);

    // Clean up uploaded file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    res.json(results);
  } catch (error) {
    console.error('Image search error:', error);
    // Clean up on error
    if (req.file) {
      const fs = require('fs');
      fs.unlinkSync(req.file.path);
    }
    res.status(error.status || 500).json({
      error: error.message || 'Search failed',
    });
  }
});

/**
 * POST /api/search/hybrid
 * Search by both text and image
 */
router.post('/hybrid', upload.single('image'), async (req, res) => {
  try {
    const { query, top_k } = req.body;

    if (!query || !req.file) {
      return res.status(400).json({
        error: 'Both query text and image file are required',
      });
    }

    const results = await searchService.searchHybrid(
      query,
      req.file.path,
      top_k || 5
    );

    // Clean up uploaded file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    res.json(results);
  } catch (error) {
    console.error('Hybrid search error:', error);
    // Clean up on error
    if (req.file) {
      const fs = require('fs');
      fs.unlinkSync(req.file.path);
    }
    res.status(error.status || 500).json({
      error: error.message || 'Search failed',
    });
  }
});

module.exports = router;
```

### 4. Create Main Express App

**File: `src/index.js`**

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const searchRoutes = require('./routes/search');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/search', searchRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Product Search API Gateway' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on http://localhost:${PORT}`);
  console.log(`🔗 Search service: ${process.env.SEARCH_SERVICE_URL || 'http://localhost:8000'}`);
});

module.exports = app;
```

### 5. Environment Configuration

**File: `.env`**

```env
# API Gateway
PORT=3000
NODE_ENV=development

# Search Microservice
SEARCH_SERVICE_URL=http://localhost:8000
```

### 6. Backend Usage Examples

```javascript
// Option 1: Direct service usage
const ProductSearchService = require('./services/productSearch');
const searchService = new ProductSearchService();

// Text search
const textResults = await searchService.searchByText('red sofa', 10);

// Image search
const imageResults = await searchService.searchByImage('./path/to/image.jpg', 10);

// Hybrid search
const hybridResults = await searchService.searchHybrid('sofa', './path/to/image.jpg', 5);

// Option 2: Via Express routes
// POST http://localhost:3000/api/search/text
// Body: { "query": "red sofa", "top_k": 5 }

// POST http://localhost:3000/api/search/image
// Form Data: image=<file>

// POST http://localhost:3000/api/search/hybrid
// Form Data: query=sofa, image=<file>, top_k=5
```

---

## Frontend Integration

### Option A: React Component

**File: `src/components/ProductSearch.jsx`**

```jsx
import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000';

const ProductSearch = () => {
  const [searchType, setSearchType] = useState('text'); // 'text', 'image', 'hybrid'
  const [query, setQuery] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [topK, setTopK] = useState(5);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      // Show preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };

      if (searchType === 'text') {
        if (!query.trim()) {
          setError('Please enter a search query');
          setLoading(false);
          return;
        }
        const formData = new FormData();
        formData.append('query', query);
        formData.append('top_k', topK);
        response = await axios.post(`${API_BASE}/api/search/text`, formData, config);
      } else if (searchType === 'image') {
        if (!selectedImage) {
          setError('Please select an image');
          setLoading(false);
          return;
        }
        const formData = new FormData();
        formData.append('image', selectedImage);
        formData.append('top_k', topK);
        response = await axios.post(`${API_BASE}/api/search/image`, formData, config);
      } else if (searchType === 'hybrid') {
        if (!query.trim() || !selectedImage) {
          setError('Please enter both text and select an image');
          setLoading(false);
          return;
        }
        const formData = new FormData();
        formData.append('query', query);
        formData.append('image', selectedImage);
        formData.append('top_k', topK);
        response = await axios.post(`${API_BASE}/api/search/hybrid`, formData, config);
      }

      setResults(response.data.results || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-container">
      <h1>Product Search</h1>

      <form onSubmit={handleSearch}>
        {/* Search Type Selector */}
        <div className="search-type">
          <label>
            <input
              type="radio"
              value="text"
              checked={searchType === 'text'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            Text Search
          </label>
          <label>
            <input
              type="radio"
              value="image"
              checked={searchType === 'image'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            Image Search
          </label>
          <label>
            <input
              type="radio"
              value="hybrid"
              checked={searchType === 'hybrid'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            Hybrid Search
          </label>
        </div>

        {/* Text Input */}
        {(searchType === 'text' || searchType === 'hybrid') && (
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter product description..."
            required={searchType === 'text' || searchType === 'hybrid'}
          />
        )}

        {/* Image Upload */}
        {(searchType === 'image' || searchType === 'hybrid') && (
          <input
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            required={searchType === 'image' || searchType === 'hybrid'}
          />
        )}

        {/* Top K selector */}
        <div>
          <label>
            Results to return:
            <input
              type="number"
              min="1"
              max="50"
              value={topK}
              onChange={(e) => setTopK(parseInt(e.target.value))}
            />
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Error Display */}
      {error && <div className="error">{error}</div>}

      {/* Results */}
      {results.length > 0 && (
        <div className="results">
          <h2>Results ({results.length})</h2>
          {results.map((product, idx) => (
            <div key={idx} className="result-card">
              <div className="rank">#{product.rank}</div>
              <div className="score">Score: {product.score.toFixed(4)}</div>
              <div className="details">
                <h3>{product.name}</h3>
                <p>{product.text_description}</p>
                {product.price && <p className="price">${product.price}</p>}
                {product.image_path && (
                  <img src={product.image_path} alt={product.name} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductSearch;
```

### Option B: Vanilla JavaScript

**File: `public/search.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Product Search</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto;
      background: #f5f5f5;
      padding: 20px;
    }

    .container {
      max-width: 1000px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    h1 {
      margin-bottom: 30px;
      color: #333;
    }

    .search-form {
      background: #f9f9f9;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #333;
    }

    input[type='text'],
    input[type='number'],
    input[type='file'],
    select {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }

    .radio-group {
      display: flex;
      gap: 20px;
      margin-bottom: 20px;
    }

    .radio-group label {
      display: flex;
      align-items: center;
      margin-bottom: 0;
    }

    .radio-group input[type='radio'] {
      width: auto;
      margin-right: 8px;
    }

    button {
      background: #007bff;
      color: white;
      padding: 12px 30px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 600;
    }

    button:hover {
      background: #0056b3;
    }

    button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .error {
      background: #f8d7da;
      color: #721c24;
      padding: 12px;
      border-radius: 4px;
      margin-bottom: 20px;
    }

    .results {
      margin-top: 30px;
    }

    .result-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      display: flex;
      gap: 20px;
    }

    .result-card img {
      width: 150px;
      height: 150px;
      object-fit: cover;
      border-radius: 4px;
    }

    .result-details {
      flex: 1;
    }

    .rank {
      font-weight: bold;
      color: #007bff;
      margin-bottom: 8px;
    }

    .score {
      font-size: 12px;
      color: #666;
      margin-bottom: 10px;
    }

    .result-details h3 {
      margin-bottom: 10px;
      color: #333;
    }

    .result-details p {
      color: #666;
      line-height: 1.6;
      margin-bottom: 8px;
    }

    .price {
      font-weight: bold;
      font-size: 18px;
      color: #28a745;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🔍 Product Search</h1>

    <form class="search-form" id="searchForm">
      <!-- Search Type -->
      <div class="radio-group">
        <label>
          <input type="radio" name="searchType" value="text" checked />
          Text Search
        </label>
        <label>
          <input type="radio" name="searchType" value="image" />
          Image Search
        </label>
        <label>
          <input type="radio" name="searchType" value="hybrid" />
          Hybrid Search
        </label>
      </div>

      <!-- Text Input -->
      <div class="form-group" id="textGroup">
        <label>Search Query</label>
        <input type="text" id="query" placeholder="Enter product description..." />
      </div>

      <!-- Image Upload -->
      <div class="form-group" id="imageGroup" style="display: none">
        <label>Select Image</label>
        <input type="file" id="imageFile" accept="image/*" />
      </div>

      <!-- Top K -->
      <div class="form-group">
        <label>Results to return</label>
        <input type="number" id="topK" min="1" max="50" value="5" />
      </div>

      <button type="submit">Search</button>
    </form>

    <div id="error" style="display: none"></div>
    <div id="results"></div>
  </div>

  <script>
    const API_BASE = 'http://localhost:3000';

    const form = document.getElementById('searchForm');
    const searchType = document.querySelectorAll('input[name="searchType"]');
    const textGroup = document.getElementById('textGroup');
    const imageGroup = document.getElementById('imageGroup');
    const errorDiv = document.getElementById('error');
    const resultsDiv = document.getElementById('results');
    const queryInput = document.getElementById('query');
    const imageInput = document.getElementById('imageFile');
    const topKInput = document.getElementById('topK');

    // Toggle form fields based on search type
    searchType.forEach((radio) => {
      radio.addEventListener('change', (e) => {
        const type = e.target.value;
        textGroup.style.display =
          type === 'text' || type === 'hybrid' ? 'block' : 'none';
        imageGroup.style.display =
          type === 'image' || type === 'hybrid' ? 'block' : 'none';
      });
    });

    // Handle form submission
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorDiv.style.display = 'none';
      resultsDiv.innerHTML = '';

      const type = document.querySelector(
        'input[name="searchType"]:checked'
      ).value;
      const topK = parseInt(topKInput.value);

      try {
        let endpoint, formData;

        if (type === 'text') {
          if (!queryInput.value.trim()) {
            throw new Error('Please enter a search query');
          }
          endpoint = '/api/search/text';
          formData = new FormData();
          formData.append('query', queryInput.value);
          formData.append('top_k', topK);
        } else if (type === 'image') {
          if (!imageInput.files.length) {
            throw new Error('Please select an image');
          }
          endpoint = '/api/search/image';
          formData = new FormData();
          formData.append('image', imageInput.files[0]);
          formData.append('top_k', topK);
        } else if (type === 'hybrid') {
          if (!queryInput.value.trim() || !imageInput.files.length) {
            throw new Error('Please enter both text and select an image');
          }
          endpoint = '/api/search/hybrid';
          formData = new FormData();
          formData.append('query', queryInput.value);
          formData.append('image', imageInput.files[0]);
          formData.append('top_k', topK);
        }

        const response = await fetch(`${API_BASE}${endpoint}`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Search failed');
        }

        const data = await response.json();
        displayResults(data.results);
      } catch (err) {
        showError(err.message);
      }
    });

    function displayResults(results) {
      if (results.length === 0) {
        resultsDiv.innerHTML = '<p>No results found</p>';
        return;
      }

      let html = `<h2>Results (${results.length})</h2>`;
      results.forEach((product) => {
        html += `
          <div class="result-card">
            ${product.image_path ? `<img src="${product.image_path}" alt="${product.name}" />` : ''}
            <div class="result-details">
              <div class="rank">#${product.rank}</div>
              <div class="score">Score: ${product.score.toFixed(4)}</div>
              <h3>${product.name}</h3>
              <p>${product.text_description || ''}</p>
              ${product.price ? `<div class="price">$${product.price}</div>` : ''}
            </div>
          </div>
        `;
      });
      resultsDiv.innerHTML = html;
    }

    function showError(message) {
      errorDiv.textContent = message;
      errorDiv.style.display = 'block';
    }
  </script>
</body>
</html>
```

---

## Setup & Deployment

### Local Development Setup

```bash
# 1. Ensure Python microservice is running
cd modular-product-search-agent
python search_api_fastapi.py
# Service runs on http://localhost:8000

# 2. In a new terminal, start Node.js backend
npm install
npm start
# API Gateway runs on http://localhost:3000

# 3. In a new terminal, start React frontend
npm run dev
# Frontend runs on http://localhost:5173
```

### Docker Deployment

**File: `backend/Dockerfile`**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["node", "src/index.js"]
```

**File: `docker-compose.yml`**

```yaml
version: '3.8'

services:
  python-search:
    build:
      context: .
      dockerfile: modular-product-search-agent/Dockerfile
    ports:
      - '8000:8000'
    environment:
      - QDRANT_URL=${QDRANT_URL}
      - QDRANT_API_KEY=${QDRANT_API_KEY}

  node-backend:
    build:
      context: .
      dockerfile: backend/Dockerfile
    ports:
      - '3000:3000'
    environment:
      - SEARCH_SERVICE_URL=http://python-search:8000
      - NODE_ENV=production
    depends_on:
      - python-search

  react-frontend:
    build:
      context: .
      dockerfile: frontend/Dockerfile
    ports:
      - '80:5173'
    environment:
      - REACT_APP_API_URL=http://localhost:3000
    depends_on:
      - node-backend
```

---

## Error Handling

### Common Errors and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `ECONNREFUSED` | Python service not running | Start: `python search_api_fastapi.py` |
| `503 Service Unavailable` | Search service initializing | Wait 30-60 seconds for model to load |
| `400 Bad Request` | Missing query or image | Provide at least query_text or image |
| `413 Payload Too Large` | Image file > 10MB | Reduce image size |
| `CORS Error` | Frontend calling service directly | Use Node.js backend gateway |

---

## Example Project Structure

```
project-root/
├── modular-product-search-agent/
│   ├── .env
│   ├── search_api_fastapi.py
│   ├── search_feature.py
│   ├── train_and_ingest.py
│   ├── CB2_sofa_information.csv
│   └── Dockerfile
├── backend/
│   ├── src/
│   │   ├── index.js
│   │   ├── routes/
│   │   │   └── search.js
│   │   └── services/
│   │       └── productSearch.js
│   ├── package.json
│   ├── .env
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProductSearch.jsx
│   │   └── App.jsx
│   ├── public/
│   │   ├── search.html
│   │   └── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
└── docker-compose.yml
```

---

## Testing the Integration

### Test with cURL

```bash
# Text search
curl -X POST http://localhost:3000/api/search/text \
  -H "Content-Type: application/json" \
  -d '{"query": "red sofa", "top_k": 5}'

# Image search
curl -X POST http://localhost:3000/api/search/image \
  -F "image=@/path/to/image.jpg" \
  -F "top_k=5"

# Hybrid search
curl -X POST http://localhost:3000/api/search/hybrid \
  -F "query=sofa" \
  -F "image=@/path/to/image.jpg" \
  -F "top_k=5"
```

### Test with Postman

1. Create new POST request to `http://localhost:3000/api/search/text`
2. Body → form-data
3. Add key `query` with value `red sofa`
4. Add key `top_k` with value `5`
5. Send

---

## Performance Considerations

| Factor | Recommendation | Notes |
|--------|-----------------|-------|
| Image Size | < 5MB | Large images slow down processing |
| Top K | 5-20 | Higher values increase latency |
| Timeout | 60s | Image search takes longer than text |
| Caching | Implement for repeated queries | Reduce redundant searches |
| Rate Limiting | 10 req/min per IP | Prevent abuse |

---

## Summary

This integration provides:
- ✅ Text-based search
- ✅ Image-based search
- ✅ Hybrid search (text + image)
- ✅ Error handling and validation
- ✅ React and vanilla JS examples
- ✅ Production-ready Node.js backend
- ✅ Docker deployment ready

Proceed with the setup based on your deployment target (local dev / Docker / cloud).
