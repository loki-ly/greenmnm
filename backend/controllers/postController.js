/**
 * Post Controller
 * - HTTP handlers for post endpoints
 * - Delegates to postService for business logic
 * - Handles request validation and responses
 */
const postService = require('../services/postService');
const notificationService = require('../services/notificationService');
const userModel = require('../models/userModel');

/**
 * POST /api/posts
 * Create a new post (investors/designers only)
 */
exports.createPost = async (req, res, next) => {
	try {
		// Check authorization
		if (!['investor', 'designer'].includes(req.user.role)) {
			return res.status(403).json({ error: 'Only investors and designers can create posts' });
		}

		const { caption } = req.body;

		// Validate caption
		if (!caption || caption.trim().length === 0) {
			return res.status(400).json({ error: 'Caption is required' });
		}
		if (caption.length > 500) {
			return res.status(400).json({ error: 'Caption must be max 500 characters' });
		}

		// Handle picture if provided
		let pictureUrl = null;
		let pictureMetadata = null;
		if (req.file) {
			pictureUrl = `/uploads/posts/${req.file.filename}`;
			pictureMetadata = {
				fileName: req.file.originalname,
				fileSize: req.file.size,
				mimeType: req.file.mimetype,
				uploadedAt: new Date(),
			};
		}

		// Create post
		const post = await postService.createPost(
			req.user.id,
			req.user.name,
			req.user.role,
			caption.trim(),
			pictureUrl,
			pictureMetadata
		);

		// Create GetStream activity if configured
		if (process.env.ENABLE_GETSTREAM_ACTIVITY_FEEDS === 'true') {
			try {
				const getStreamConfig = require('../src/config/getstream');
				const activity = await getStreamConfig.createActivity(
					req.user.id,
					post._id.toString(),
					caption,
					pictureUrl,
					req.user.name
				);
				// Store activity ID for future reference
				await postService.setGetStreamActivityId(post._id, activity.id);
			} catch (err) {
				console.error('Failed to create GetStream activity:', err);
				// Don't fail the request if GetStream fails
			}
		}

		res.status(201).json({ post });
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/posts/feed
 * Get paginated feed of all posts
 */
exports.getFeed = async (req, res, next) => {
	try {
		const page = parseInt(req.query.page, 10) || 1;
		const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

		if (page < 1) {
			return res.status(400).json({ error: 'Page must be >= 1' });
		}

		const result = await postService.getFeed(page, limit);
		res.json(result);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/posts/user/:userId
 * Get all posts by a specific user
 */
exports.getUserPosts = async (req, res, next) => {
	try {
		const { userId } = req.params;
		const page = parseInt(req.query.page, 10) || 1;
		const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);

		if (page < 1) {
			return res.status(400).json({ error: 'Page must be >= 1' });
		}

		const result = await postService.getUserPosts(userId, page, limit);
		res.json(result);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/posts/:postId
 * Get a single post
 */
exports.getPost = async (req, res, next) => {
	try {
		const { postId } = req.params;
		const post = await postService.getPostById(postId);
		res.json({ post });
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		next(err);
	}
};

/**
 * PUT /api/posts/:postId
 * Update post caption (author only)
 */
exports.updatePost = async (req, res, next) => {
	try {
		const { postId } = req.params;
		const { caption } = req.body;

		if (!caption || caption.trim().length === 0) {
			return res.status(400).json({ error: 'Caption is required' });
		}
		if (caption.length > 500) {
			return res.status(400).json({ error: 'Caption must be max 500 characters' });
		}

		const post = await postService.updatePost(postId, req.user.id, caption.trim());
		res.json({ post });
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		if (err.message === 'Unauthorized') {
			return res.status(403).json({ error: 'Only post author can edit' });
		}
		next(err);
	}
};

/**
 * DELETE /api/posts/:postId
 * Delete post (author only)
 */
exports.deletePost = async (req, res, next) => {
	try {
		const { postId } = req.params;
		await postService.deletePost(postId, req.user.id);
		res.status(204).send();
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		if (err.message === 'Unauthorized') {
			return res.status(403).json({ error: 'Only post author can delete' });
		}
		next(err);
	}
};

/**
 * POST /api/posts/:postId/like
 * Like a post
 */
exports.likePost = async (req, res, next) => {
	try {
		const { postId } = req.params;

		// Get post to find author
		const post = await postService.getPostById(postId);

		const result = await postService.likePost(postId, req.user.id);

		// Send notification to post author
		await notificationService.notifyLike(
			post.authorId,
			req.user.id,
			req.user.name,
			postId
		);

		res.json(result);
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		if (err.message === 'User already liked this post') {
			return res.status(400).json({ error: 'User already liked this post' });
		}
		next(err);
	}
};

/**
 * DELETE /api/posts/:postId/like
 * Unlike a post
 */
exports.unlikePost = async (req, res, next) => {
	try {
		const { postId } = req.params;
		const result = await postService.unlikePost(postId, req.user.id);
		res.json(result);
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		if (err.message === 'User has not liked this post') {
			return res.status(400).json({ error: 'User has not liked this post' });
		}
		next(err);
	}
};

/**
 * POST /api/posts/:postId/comments
 * Add a comment to post
 */
exports.addComment = async (req, res, next) => {
	try {
		const { postId } = req.params;
		const { text } = req.body;

		// Get post to find author
		const post = await postService.getPostById(postId);

		const result = await postService.addComment(
			postId,
			req.user.id,
			req.user.name,
			req.user.role,
			text
		);

		// Send notification to post author
		await notificationService.notifyComment(
			post.authorId,
			req.user.id,
			req.user.name,
			postId
		);

		res.status(201).json(result);
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		if (err.message.includes('Comment')) {
			return res.status(400).json({ error: err.message });
		}
		next(err);
	}
};

/**
 * DELETE /api/posts/:postId/comments/:commentId
 * Delete a comment from post (author only)
 */
exports.deleteComment = async (req, res, next) => {
	try {
		const { postId, commentId } = req.params;
		await postService.deleteComment(postId, commentId, req.user.id);
		res.status(204).send();
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		if (err.message === 'Comment not found') {
			return res.status(404).json({ error: 'Comment not found' });
		}
		if (err.message === 'Unauthorized') {
			return res.status(403).json({ error: 'Only comment author can delete' });
		}
		next(err);
	}
};

/**
 * POST /api/posts/:postId/rate
 * Rate a post (investors/designers only)
 */
exports.ratePost = async (req, res, next) => {
	try {
		// Check authorization
		if (!['investor', 'designer'].includes(req.user.role)) {
			return res.status(403).json({ error: 'Only investors and designers can rate posts' });
		}

		const { postId } = req.params;
		const { rating } = req.body;

		// Get post to find author
		const post = await postService.getPostById(postId);

		const result = await postService.ratePost(
			postId,
			req.user.id,
			req.user.role,
			req.user.name,
			rating
		);

		// Send notification to post author
		await notificationService.notifyRate(
			post.authorId,
			req.user.id,
			req.user.name,
			postId
		);

		res.json(result);
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		if (err.message.includes('Rating')) {
			return res.status(400).json({ error: err.message });
		}
		next(err);
	}
};

/**
 * GET /api/posts/:postId/ratings
 * Get all ratings for a post
 */
exports.getRatings = async (req, res, next) => {
	try {
		const { postId } = req.params;
		const result = await postService.getPostRatings(postId);
		res.json(result);
	} catch (err) {
		if (err.message === 'Post not found') {
			return res.status(404).json({ error: 'Post not found' });
		}
		next(err);
	}
};
