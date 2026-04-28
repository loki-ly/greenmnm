/**
 * Notification Controller
 * - HTTP handlers for notification endpoints
 */
const notificationService = require('../services/notificationService');

/**
 * GET /api/notifications
 * Get user notifications
 */
exports.getNotifications = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const page = parseInt(req.query.page, 10) || 1;
		const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
		const read = req.query.read ? req.query.read === 'true' : null;

		if (page < 1) {
			return res.status(400).json({ error: 'Page must be >= 1' });
		}

		const result = await notificationService.getUserNotifications(
			req.user.id,
			page,
			limit,
			read
		);
		res.json(result);
	} catch (err) {
		next(err);
	}
};

/**
 * PUT /api/notifications/:notificationId/read
 * Mark notification as read
 */
exports.markAsRead = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const { notificationId } = req.params;
		const notification = await notificationService.markAsRead(notificationId, req.user.id);

		res.json({ success: true, notification });
	} catch (err) {
		if (err.message === 'Notification not found') {
			return res.status(404).json({ error: 'Notification not found' });
		}
		if (err.message === 'Unauthorized') {
			return res.status(403).json({ error: 'Unauthorized' });
		}
		next(err);
	}
};

/**
 * GET /api/notifications/unread/count
 * Get unread notification count
 */
exports.getUnreadCount = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const unreadCount = await notificationService.getUnreadCount(req.user.id);
		res.json({ unreadCount });
	} catch (err) {
		next(err);
	}
};
