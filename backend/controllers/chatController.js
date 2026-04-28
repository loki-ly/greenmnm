/**
 * Chat controller - HTTP handlers for chat operations
 * Delegates to chatService for business logic
 */
const chatService = require('../services/chatService');

/**
 * GET /api/chats
 * Get all chats for the logged-in user
 */
exports.getUserChats = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		const limit = Math.min(parseInt(req.query.limit) || 50, 100);
		const skip = parseInt(req.query.skip) || 0;

		const chats = await chatService.getChatsByUser(
			req.user.id,
			limit,
			skip
		);
		res.json(chats);
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/chats
 * Create a new chat with another user (or get existing if already exists)
 */
exports.createChat = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		const { participantId } = req.body;

		if (!participantId) {
			return res
				.status(400)
				.json({ error: 'participantId is required' });
		}

		const chat = await chatService.getOrCreateChat(
			req.user.id,
			participantId
		);
		res.status(201).json(chat);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/chats/:chatId
 * Get a single chat by ID (must be a participant)
 */
exports.getChat = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		const chat = await chatService.getChatById(req.params.chatId);

		// Verify user is a participant
		const isParticipant = chat.participantIds.some(
			(id) => id._id.toString() === req.user.id
		);

		if (!isParticipant) {
			return res.status(403).json({
				error: 'You are not a participant in this chat',
			});
		}

		res.json(chat);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/chats/:chatId/messages
 * Get messages from a chat (paginated, newest first)
 */
exports.getChatMessages = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		// Verify user is a participant in this chat
		const chat = await chatService.getChatById(req.params.chatId);
		const isParticipant = chat.participantIds.some(
			(id) => id._id.toString() === req.user.id
		);

		if (!isParticipant) {
			return res.status(403).json({
				error: 'You are not a participant in this chat',
			});
		}

		const limit = Math.min(parseInt(req.query.limit) || 50, 100);
		const skip = parseInt(req.query.skip) || 0;

		const messages = await chatService.getMessagesByChat(
			req.params.chatId,
			limit,
			skip
		);

		res.json(messages);
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/chats/:chatId/messages
 * Send a message in a chat
 */
exports.sendMessage = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		const { content, file } = req.body;

		// Verify user is a participant in this chat
		const chat = await chatService.getChatById(req.params.chatId);
		const isParticipant = chat.participantIds.some(
			(id) => id._id.toString() === req.user.id
		);

		if (!isParticipant) {
			return res.status(403).json({
				error: 'You are not a participant in this chat',
			});
		}

		// Determine receiver (the other participant)
		const receiverId = chat.participantIds.find(
			(id) => id._id.toString() !== req.user.id
		)._id;

		const message = await chatService.sendMessage(
			req.params.chatId,
			req.user.id,
			receiverId,
			content,
			file
		);

		res.status(201).json(message);
	} catch (err) {
		next(err);
	}
};

/**
 * PATCH /api/chats/:chatId/messages/:messageId/read
 * Mark a message as read
 */
exports.markMessageAsRead = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		const message = await chatService.markMessageAsRead(
			req.params.messageId,
			req.user.id
		);

		res.json(message);
	} catch (err) {
		next(err);
	}
};

/**
 * PATCH /api/chats/:chatId/read
 * Mark all unread messages in a chat as read
 */
exports.markChatAsRead = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		// Verify user is a participant
		const chat = await chatService.getChatById(req.params.chatId);
		const isParticipant = chat.participantIds.some(
			(id) => id._id.toString() === req.user.id
		);

		if (!isParticipant) {
			return res.status(403).json({
				error: 'You are not a participant in this chat',
			});
		}

		const result = await chatService.markChatAsRead(
			req.params.chatId,
			req.user.id
		);

		res.json({
			message: 'Messages marked as read',
			modifiedCount: result.modifiedCount,
		});
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/chats/unread/count
 * Get unread message count for logged-in user
 */
exports.getUnreadCount = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		const count = await chatService.getUnreadCount(req.user.id);

		res.json({ unreadCount: count });
	} catch (err) {
		next(err);
	}
};

/**
 * PATCH /api/chats/:chatId/close
 * Close a chat
 */
exports.closeChat = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		const chat = await chatService.closeChat(req.params.chatId, req.user.id);

		res.json({ message: 'Chat closed', chat });
	} catch (err) {
		next(err);
	}
};

/**
 * DELETE /api/chats/:chatId (admin only)
 * Delete a chat and all its messages
 */
exports.deleteChat = async (req, res, next) => {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

		// Check if user is admin (role-based authorization)
		// Assumes req.user has a 'role' field set by authJwt middleware
		if (req.user.role !== 'admin') {
			return res.status(403).json({ error: 'Admin access required' });
		}

		const result = await chatService.deleteChat(req.params.chatId);

		res.json({ message: 'Chat deleted', chatId: result._id });
	} catch (err) {
		next(err);
	}
};
