/**
 * Post Routes
 * - POST   /api/posts                    (create post - investors/designers)
 * - GET    /api/posts/feed              (get feed - all users)
 * - GET    /api/posts/user/:userId      (get user posts - all users)
 * - GET    /api/posts/:postId           (get single post - all users)
 * - PUT    /api/posts/:postId           (update post - author only)
 * - DELETE /api/posts/:postId           (delete post - author/admin)
 * - POST   /api/posts/:postId/like      (like post - all users)
 * - DELETE /api/posts/:postId/like      (unlike post - all users)
 * - POST   /api/posts/:postId/comments  (add comment - all users)
 * - DELETE /api/posts/:postId/comments/:commentId (delete comment)
 * - POST   /api/posts/:postId/rate      (rate post - investors/designers)
 * - GET    /api/posts/:postId/ratings   (get ratings - all users)
 */
const express = require('express');
const router = express.Router();
const authJwt = require('../middlewares/authJwt');
const postController = require('../controllers/postController');
const uploadFile = require('../middlewares/uploadFile');

// Feed endpoints (no auth required for reading)
router.get('/feed', postController.getFeed);
router.get('/user/:userId', postController.getUserPosts);

// Specific post operations (must come before generic /:postId route)
router.get('/:postId/ratings', postController.getRatings);

// Post CRUD (auth required for write operations)
router.post('/', authJwt, uploadFile, postController.createPost);
router.get('/:postId', postController.getPost);
router.put('/:postId', authJwt, postController.updatePost);
router.delete('/:postId', authJwt, postController.deletePost);

// Like/Unlike (auth required)
router.post('/:postId/like', authJwt, postController.likePost);
router.delete('/:postId/like', authJwt, postController.unlikePost);

// Comments (auth required)
router.post('/:postId/comments', authJwt, postController.addComment);
router.delete('/:postId/comments/:commentId', authJwt, postController.deleteComment);

// Rating (auth required)
router.post('/:postId/rate', authJwt, postController.ratePost);

module.exports = router;
