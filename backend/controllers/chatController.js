/**
 * Chat Controller
 * - HTTP handlers for chat endpoints
 * - Delegates to chatService for business logic
 * - Handles request validation and responses
 */
const chatService = require('../services/chatService');
const getStreamConfig = require('../src/config/getstream');

/**
 * GET /api/chats
 * Get all chats for current user (with pagination)
 */
exports.listChats = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const chats = await chatService.getChatListForUser(req.user.id);
		res.json({ chats, count: chats.length });
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/chats/contacts
 * Get available users to start a chat with
 * Only shows users not yet in a chat with current user
 */
exports.getAvailableContacts = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const contacts = await chatService.getAvailableContacts(
			req.user.id,
			req.user.role
		);
		res.json({ contacts, count: contacts.length });
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/chats
 * Start a new 1:1 chat with another user
 * Creates channel in GetStream if it doesn't exist
 */
exports.startChat = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const { targetUserId } = req.body;

		if (!targetUserId) {
			return res.status(400).json({ error: 'targetUserId is required' });
		}

		// Prevent self-chat
		if (targetUserId === req.user.id) {
			return res.status(400).json({ error: 'Cannot chat with yourself' });
		}

		const chat = await chatService.startOrGetChat(req.user.id, targetUserId);
		res.status(201).json(chat);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/chats/:chatId/messages
 * Get messages from a specific chat
 * Requires user to be a chat participant
 */
exports.getMessages = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const { chatId } = req.params;
		const { limit = 50, offset = 0 } = req.query;

		if (!chatId) {
			return res.status(400).json({ error: 'chatId is required' });
		}

		// Verify user is participant in this chat
		const serverClient = getStreamConfig.serverClient;
		const channel = serverClient.channel('messaging', chatId);

		try {
			const channelData = await channel.query();
			if (!channelData.members?.map((m) => m.user_id).includes(req.user.id)) {
				return res.status(403).json({ error: 'Access denied - not a chat member' });
			}
		} catch (err) {
			// Channel doesn't exist
			return res.status(404).json({ error: 'Chat not found' });
		}

		const messages = await chatService.getMessages(
			chatId,
			parseInt(limit),
			parseInt(offset)
		);

		res.json({ messages, count: messages.length });
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/chats/:chatId/messages
 * Send a message to a chat
 * Requires user to be a chat participant
 */
exports.sendMessage = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const { chatId } = req.params;
		const { text, attachments = [] } = req.body;

		if (!chatId) {
			return res.status(400).json({ error: 'chatId is required' });
		}

		if (!text || text.trim().length === 0) {
			return res.status(400).json({ error: 'Message text is required' });
		}

		// Verify user is participant in this chat
		const serverClient = getStreamConfig.serverClient;
		const channel = serverClient.channel('messaging', chatId);

		try {
			const channelData = await channel.query();
			if (!channelData.members?.map((m) => m.user_id).includes(req.user.id)) {
				return res.status(403).json({ error: 'Access denied - not a chat member' });
			}
		} catch (err) {
			return res.status(404).json({ error: 'Chat not found' });
		}

		const message = await chatService.sendMessage(
			chatId,
			req.user.id,
			text,
			attachments
		);

		res.status(201).json(message);
	} catch (err) {
		next(err);
	}
};

/**
 * POST /api/chats/:chatId/messages/:messageId/read
 * Mark a message (and all before it) as read
 */
exports.markAsRead = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const { chatId } = req.params;

		if (!chatId) {
			return res.status(400).json({ error: 'chatId is required' });
		}

		// Verify user is participant
		const serverClient = getStreamConfig.serverClient;
		const channel = serverClient.channel('messaging', chatId);

		try {
			const channelData = await channel.query();
			if (!channelData.members?.map((m) => m.user_id).includes(req.user.id)) {
				return res.status(403).json({ error: 'Access denied - not a chat member' });
			}
		} catch (err) {
			return res.status(404).json({ error: 'Chat not found' });
		}

		const result = await chatService.markAsRead(chatId, req.user.id);
		res.json(result);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/chats/:chatId
 * Get a specific chat by ID with participant info
 * Requires user to be a chat participant
 */
exports.getChat = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const { chatId } = req.params;

		if (!chatId) {
			return res.status(400).json({ error: 'chatId is required' });
		}

		const chat = await chatService.getChatById(req.user.id, chatId);
		res.json(chat);
	} catch (err) {
		if (err.status === 403) {
			return res.status(403).json({ error: err.message });
		}
		if (err.status === 404) {
			return res.status(404).json({ error: err.message });
		}
		next(err);
	}
};

/**
 * GET /api/chats/:chatId/token
 * Generate a GetStream token for frontend WebSocket connection
 * Used by frontend to connect to real-time chat
 */
exports.getWebSocketToken = async (req, res, next) => {
	try {
		if (!req.user || !req.user.id || !req.user.name) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const token = getStreamConfig.generateGetStreamToken(
			req.user.id,
			req.user.name,
			req.user.role
		);

		res.json({
			token,
			apiKey: process.env.GETSTREAM_API_KEY,
			userId: req.user.id,
		});
	} catch (err) {
		next(err);
	}
};
