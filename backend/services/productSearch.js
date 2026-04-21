/**
 * Product Search Service - Integration with Python FastAPI RAG microservice
 */
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const SEARCH_SERVICE_URL = process.env.SEARCH_SERVICE_URL || 'http://localhost:8000';

class ProductSearchService {
  constructor(baseURL = SEARCH_SERVICE_URL) {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      timeout: 60000, // 60 second timeout for image processing
    });
  }

  /**
   * Search products by text query using RAG
   * @param {string} queryText - Text to search for
   * @param {number} topK - Number of results to return (default: 5)
   * @returns {Promise<Object>} Search results with normalized format
   */
  async searchByText(queryText, topK = 5) {
    try {
      const formData = new FormData();
      formData.append('query_text', queryText);
      formData.append('top_k', topK);

      const response = await this.client.post('/search', formData, {
        headers: formData.getHeaders(),
      });

      // Normalize results to match generic search format
      return this._normalizeResults(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  /**
   * Search products by image using RAG
   * @param {string|Buffer} imagePath - Path to image file or Buffer
   * @param {number} topK - Number of results to return (default: 5)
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

      return this._normalizeResults(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  /**
   * Search products by both text and image (hybrid search)
   * @param {string} queryText - Text query
   * @param {string|Buffer} imagePath - Path to image file
   * @param {number} topK - Number of results to return (default: 5)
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

      return this._normalizeResults(response.data);
    } catch (error) {
      throw this._handleError(error);
    }
  }

  /**
   * Normalize RAG search results to match generic search product format
   * @private
   */
  _normalizeResults(data) {
    if (!data.results) {
      return { products: [], total: 0 };
    }

    // Transform RAG results to match product model format
    const products = data.results.map((result) => ({
      _id: result.product_id,
      product_id: result.product_id,
      Title: result.name,
      name: result.name,
      "Product Description": result.text_description,
      description: result.text_description,
      "Product Price": result.price ? `$${result.price.toFixed(2)}` : "N/A",
      price: result.price || 0,
      "Product Thumbnail": result.image_path,
      "Product HD Image": result.image_path,
      images: result.image_path ? [result.image_path] : [],
      Category: result.category || "Search Result",
      "Product Manufacturer": result.brand || "",
      sku: result.product_id,
      // Add RAG metadata
      _ragScore: result.score, // Similarity score from RAG
      _ragRank: result.rank,
    }));

    return {
      products,
      total: products.length,
    };
  }

  /**
   * Handle and normalize API errors
   * @private
   */
  _handleError(error) {
    if (error.response) {
      // API returned an error response
      return new Error(
        error.response.data?.detail ||
          error.response.data?.error ||
          'RAG search failed'
      );
    } else if (error.code === 'ECONNREFUSED') {
      return new Error('Search service unavailable (connection refused). Ensure FastAPI service is running.');
    } else if (error.code === 'ENOTFOUND') {
      return new Error('Search service hostname not found. Check SEARCH_SERVICE_URL configuration.');
    } else {
      return new Error(error.message || 'Unknown search service error');
    }
  }

  /**
   * Check if the search service is healthy by testing the /search endpoint
   * @returns {Promise<boolean>} true if service is up, false otherwise
   */
  async isHealthy() {
    try {
      // Try a test POST request to /search endpoint with a simple query
      const formData = new FormData();
      formData.append('query_text', 'test');
      formData.append('top_k', 1);

      const response = await this.client.post('/search', formData, {
        headers: formData.getHeaders(),
        timeout: 5000,
      });
      
      // If we get any successful response, service is healthy
      return response.status === 200;
    } catch (error) {
      // Check if it's a connection error (service offline) vs other errors
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
        return false;
      }
      
      // If service returns 400 or other HTTP status, it means it's responding
      // (just with an error), so consider it healthy
      if (error.response && error.response.status) {
        return true;
      }
      
      return false;
    }
  }
}

module.exports = ProductSearchService;
