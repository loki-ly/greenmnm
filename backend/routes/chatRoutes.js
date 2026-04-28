/**
 * Chat routes
 * - GET /api/chats -> get all chats for user
 * - POST /api/chats -> create new chat
 * - GET /api/chats/:chatId -> get single chat
 * - GET /api/chats/:chatId/messages -> get messages
 * - POST /api/chats/:chatId/messages -> send message
 * - PATCH /api/chats/:chatId/messages/:messageId/read -> mark message as read
 * - PATCH /api/chats/:chatId/read -> mark all as read
 * - GET /api/chats/unread/count -> get unread count
 * - PATCH /api/chats/:chatId/close -> close chat
 * - DELETE /api/chats/:chatId -> delete chat (admin only)
 */
const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authJwt = require('../middlewares/authJwt');

// All chat routes require authentication
router.use(authJwt);

// Get all chats for logged-in user
router.get('/', chatController.getUserChats);

// Get unread count (place before :chatId to avoid conflicts)
router.get('/unread/count', chatController.getUnreadCount);

// Create new chat
router.post('/', chatController.createChat);

// Get single chat
router.get('/:chatId', chatController.getChat);

// Get messages from chat
router.get('/:chatId/messages', chatController.getChatMessages);

// Send message to chat
router.post('/:chatId/messages', chatController.sendMessage);

// Mark single message as read
router.patch('/:chatId/messages/:messageId/read', chatController.markMessageAsRead);

// Mark all messages in chat as read
router.patch('/:chatId/read', chatController.markChatAsRead);

// Close chat
router.patch('/:chatId/close', chatController.closeChat);

// Delete chat (admin only)
router.delete('/:chatId', chatController.deleteChat);

module.exports = router;
