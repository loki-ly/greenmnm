/**
 * Chat routes
 * - GET /chats - Get all chats for current user
 * - GET /chats/contacts - Get available contacts to chat with
 * - POST /chats - Start new 1:1 chat
 * - GET /chats/:chatId/messages - Get messages from chat
 * - POST /chats/:chatId/messages - Send message to chat
 * - POST /chats/:chatId/messages/:messageId/read - Mark as read
 * - GET /chats/:chatId/token - Get WebSocket token
 */
const express = require('express');
const router = express.Router();
const authJwt = require('../middlewares/authJwt');
const chatController = require('../controllers/chatController');

// All routes require authentication
router.use(authJwt);

// Chat list endpoints
router.get('/', chatController.listChats);
router.get('/contacts', chatController.getAvailableContacts);

// WebSocket token
router.get('/:chatId/token', chatController.getWebSocketToken);

// Chat operations
router.post('/', chatController.startChat);
router.get('/:chatId/messages', chatController.getMessages);
router.post('/:chatId/messages', chatController.sendMessage);
router.post('/:chatId/messages/read', chatController.markAsRead);

module.exports = router;
