/**
 * Post Service
 * - Business logic for post CRUD operations
 * - Handles likes, comments, ratings
 * - Manages GetStream integration
 */
const postModel = require('../models/postModel');
const notificationModel = require('../models/notificationModel');

module.exports = {
	/**
	 * Create a new post
	 */
	createPost: async (authorId, authorName, authorRole, caption, pictureUrl = null, pictureMetadata = null) => {
		const post = await postModel.create({
			authorId,
			authorName,
			authorRole,
			caption,
			pictureUrl,
			pictureMetadata,
			likes: [],
			comments: [],
			ratings: [],
		});

		return post;
	},

	/**
	 * Get paginated feed (all posts, newest first)
	 */
	getFeed: async (page = 1, limit = 10) => {
		const skip = (page - 1) * limit;
		const posts = await postModel.findAll(limit, skip);
		const total = await postModel.getTotalCount();
		const pages = Math.ceil(total / limit);

		return {
			posts,
			pagination: {
				page,
				limit,
				total,
				pages,
			},
		};
	},

	/**
	 * Get all posts by a specific user
	 */
	getUserPosts: async (userId, page = 1, limit = 10) => {
		const skip = (page - 1) * limit;
		const posts = await postModel.findByAuthor(userId, limit, skip);
		const total = await postModel.Model.countDocuments({ authorId: userId }).active();
		const pages = Math.ceil(total / limit);

		// Get user info from first post
		const userInfo = posts.length > 0 ? {
			userId: posts[0].authorId,
			userName: posts[0].authorName,
			userRole: posts[0].authorRole,
		} : null;

		return {
			posts,
			userInfo,
			pagination: {
				page,
				limit,
				total,
				pages,
			},
		};
	},

	/**
	 * Get a single post by ID
	 */
	getPostById: async (postId) => {
		const post = await postModel.findById(postId);
		if (!post) throw new Error('Post not found');
		return post;
	},

	/**
	 * Update post caption
	 */
	updatePost: async (postId, userId, caption) => {
		const post = await postModel.findById(postId);
		if (!post) throw new Error('Post not found');
		if (post.authorId.toString() !== userId) throw new Error('Unauthorized');

		const updated = await postModel.updateById(postId, { caption });
		return updated;
	},

	/**
	 * Delete post (soft delete)
	 */
	deletePost: async (postId, userId) => {
		const post = await postModel.findById(postId);
		if (!post) throw new Error('Post not found');
		if (post.authorId.toString() !== userId) throw new Error('Unauthorized');

		const deleted = await postModel.deleteById(postId);
		return deleted;
	},

	/**
	 * Like a post
	 */
	likePost: async (postId, userId) => {
		const post = await postModel.Model.findById(postId);
		if (!post) throw new Error('Post not found');

		// Check if already liked
		if (post.likes.includes(userId)) {
			throw new Error('User already liked this post');
		}

		// Add like
		post.likes.push(userId);
		await post.save();

		return {
			likeCount: post.likes.length,
			liked: true,
		};
	},

	/**
	 * Unlike a post
	 */
	unlikePost: async (postId, userId) => {
		const post = await postModel.Model.findById(postId);
		if (!post) throw new Error('Post not found');

		// Check if liked
		const liked = post.likes.some(id => id.toString() === userId.toString());
		if (!liked) throw new Error('User has not liked this post');

		// Remove like
		post.likes = post.likes.filter(id => id.toString() !== userId.toString());
		await post.save();

		return {
			likeCount: post.likes.length,
			liked: false,
		};
	},

	/**
	 * Add a comment to post
	 */
	addComment: async (postId, userId, userName, userRole, text) => {
		if (!text || text.trim().length === 0) throw new Error('Comment text is required');
		if (text.length > 500) throw new Error('Comment must be max 500 characters');

		const post = await postModel.Model.findById(postId);
		if (!post) throw new Error('Post not found');

		const comment = {
			userId,
			userName,
			userRole,
			text: text.trim(),
		};

		post.comments.push(comment);
		await post.save();

		return {
			comment: post.comments[post.comments.length - 1],
			commentCount: post.comments.length,
		};
	},

	/**
	 * Delete a comment from post
	 */
	deleteComment: async (postId, commentId, userId) => {
		const post = await postModel.Model.findById(postId);
		if (!post) throw new Error('Post not found');

		const comment = post.comments.id(commentId);
		if (!comment) throw new Error('Comment not found');
		if (comment.userId.toString() !== userId.toString()) throw new Error('Unauthorized');

		post.comments.id(commentId).deleteOne();
		await post.save();

		return { commentCount: post.comments.length };
	},

	/**
	 * Rate a post (investors/designers only)
	 */
	ratePost: async (postId, userId, userRole, userName, rating) => {
		if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
			throw new Error('Rating must be an integer between 1 and 5');
		}

		const post = await postModel.Model.findById(postId);
		if (!post) throw new Error('Post not found');

		// Check if user already rated
		const existingRating = post.ratings.find(r => r.userId.toString() === userId.toString());
		if (existingRating) {
			// Update existing rating
			existingRating.rating = rating;
		} else {
			// Add new rating
			post.ratings.push({
				userId,
				userName,
				userRole,
				rating,
			});
		}

		await post.save();

		return {
			success: true,
			averageRating: post.averageRating,
			ratingCount: post.ratingCount,
			userRating: rating,
		};
	},

	/**
	 * Get all ratings for a post
	 */
	getPostRatings: async (postId) => {
		const post = await postModel.findById(postId);
		if (!post) throw new Error('Post not found');

		return {
			ratings: post.ratings,
			averageRating: post.averageRating,
			ratingCount: post.ratingCount,
		};
	},

	/**
	 * Check if user is post author
	 */
	isPostAuthor: async (postId, userId) => {
		const post = await postModel.findById(postId);
		if (!post) return false;
		return post.authorId.toString() === userId.toString();
	},

	/**
	 * Check if user is comment author
	 */
	isCommentAuthor: async (postId, commentId, userId) => {
		const post = await postModel.findById(postId);
		if (!post) return false;
		const comment = post.comments.id(commentId);
		if (!comment) return false;
		return comment.userId.toString() === userId.toString();
	},

	/**
	 * Update post with GetStream activity ID
	 */
	setGetStreamActivityId: async (postId, activityId) => {
		const updated = await postModel.updateById(postId, { getStreamActivityId: activityId });
		return updated;
	},
};
