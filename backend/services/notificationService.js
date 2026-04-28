/**
 * Notification Service
 * - Business logic for notifications
 * - Creates notifications for likes, comments, ratings
 * - Manages notification read status
 */
const notificationModel = require('../models/notificationModel');

module.exports = {
	/**
	 * Create a notification
	 */
	createNotification: async (recipientId, senderId, senderName, postId, type, message) => {
		// Don't notify if user is notifying themselves
		if (recipientId.toString() === senderId.toString()) {
			return null;
		}

		const notification = await notificationModel.create({
			recipientId,
			senderId,
			senderName,
			postId,
			type,
			message,
			read: false,
		});

		return notification;
	},

	/**
	 * Get user notifications
	 */
	getUserNotifications: async (userId, page = 1, limit = 20, read = null) => {
		const skip = (page - 1) * limit;
		const notifications = await notificationModel.findByRecipient(userId, limit, skip, read);
		const total = await notificationModel.getTotalCount(userId, read);
		const pages = Math.ceil(total / limit);
		const unreadCount = await notificationModel.getUnreadCount(userId);

		return {
			notifications,
			unreadCount,
			pagination: {
				page,
				limit,
				total,
				pages,
			},
		};
	},

	/**
	 * Mark notification as read
	 */
	markAsRead: async (notificationId, userId) => {
		const notification = await notificationModel.findById(notificationId);
		if (!notification) throw new Error('Notification not found');
		if (notification.recipientId.toString() !== userId.toString()) {
			throw new Error('Unauthorized');
		}

		const updated = await notificationModel.updateById(notificationId, { read: true });
		return updated;
	},

	/**
	 * Get unread count for user
	 */
	getUnreadCount: async (userId) => {
		return notificationModel.getUnreadCount(userId);
	},

	/**
	 * Create like notification
	 */
	notifyLike: async (postAuthorId, likerId, likerName, postId) => {
		return module.exports.createNotification(
			postAuthorId,
			likerId,
			likerName,
			postId,
			'like',
			`${likerName} liked your post`
		);
	},

	/**
	 * Create comment notification
	 */
	notifyComment: async (postAuthorId, commenterId, commenterName, postId) => {
		return module.exports.createNotification(
			postAuthorId,
			commenterId,
			commenterName,
			postId,
			'comment',
			`${commenterName} commented on your post`
		);
	},

	/**
	 * Create rate notification
	 */
	notifyRate: async (postAuthorId, raterId, raterName, postId) => {
		return module.exports.createNotification(
			postAuthorId,
			raterId,
			raterName,
			postId,
			'rate',
			`${raterName} rated your post`
		);
	},
};
