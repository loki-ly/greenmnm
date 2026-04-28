/**
 * Notification Routes
 * - GET  /api/notifications              (get notifications - authenticated)
 * - PUT  /api/notifications/:id/read     (mark as read - authenticated)
 * - GET  /api/notifications/unread/count (get unread count - authenticated)
 */
const express = require('express');
const router = express.Router();
const authJwt = require('../middlewares/authJwt');
const notificationController = require('../controllers/notificationController');

// All routes require authentication
router.use(authJwt);

// Unread count route (must come before :notificationId route)
router.get('/unread/count', notificationController.getUnreadCount);

// Notifications
router.get('/', notificationController.getNotifications);
router.put('/:notificationId/read', notificationController.markAsRead);

module.exports = router;
