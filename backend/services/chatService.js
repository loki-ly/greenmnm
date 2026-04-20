/**
 * Chat service - business logic for chat operations
 * Handles creation, retrieval, and management of 1:1 chats and messages
 */
const chatModel = require('../models/chatModel');
const messageModel = require('../models/messageModel');
const mongoose = require('mongoose');

module.exports = {
	/**
	 * Get or create a chat between two users
	 * Deterministically handles duplicate prevention
	 */
	getOrCreateChat: async (userId1, userId2) => {
		if (!userId1 || !userId2) {
			throw new Error('Both user IDs are required');
		}

		if (userId1.toString() === userId2.toString()) {
			throw new Error('Cannot create chat with the same user');
		}

		// Participants with their roles (will be inferred from context)
		const participants = [
			{ userId: userId1, role: 'investor' },
			{ userId: userId2, role: 'designer' },
		];

		try {
			// Try to find existing chat (participantIds are auto-sorted in pre-validate hook)
			let chat = await mongoose
				.model('Chat')
				.findOne({
					participantIds: { $all: [userId1, userId2] },
				})
				.populate('participants.userId', 'name email role');

			if (chat) {
				return chat;
			}

			// Create new chat if it doesn't exist
			chat = await chatModel.create({
				participantIds: [userId1, userId2],
				participants,
				status: 'active',
			});

			return await mongoose
				.model('Chat')
				.findById(chat._id)
				.populate('participants.userId', 'name email role');
		} catch (err) {
			throw new Error(`Failed to get or create chat: ${err.message}`);
		}
	},

	/**
	 * Get all chats for a user
	 */
	getChatsByUser: async (userId, limit = 50, skip = 0) => {
		try {
			const chats = await mongoose
				.model('Chat')
				.find({
					participantIds: userId,
					status: 'active',
				})
				.sort({ lastMessageAt: -1 })
				.limit(limit)
				.skip(skip)
				.populate('participantIds', 'name email role profilePicture')
				.lean();

			return chats;
		} catch (err) {
			throw new Error(`Failed to fetch chats: ${err.message}`);
		}
	},

	/**
	 * Get a single chat by ID
	 */
	getChatById: async (chatId) => {
		try {
			const chat = await mongoose
				.model('Chat')
				.findById(chatId)
				.populate('participantIds', 'name email role profilePicture');

			if (!chat) {
				throw new Error('Chat not found');
			}

			return chat;
		} catch (err) {
			throw new Error(`Failed to fetch chat: ${err.message}`);
		}
	},

	/**
	 * Send a message in a chat
	 */
	sendMessage: async (chatId, senderId, receiverId, content, fileData) => {
		try {
			// Validate required fields
			if (!chatId || !senderId || !receiverId) {
				throw new Error('chatId, senderId, and receiverId are required');
			}

			if (!content && !fileData) {
				throw new Error(
					'Message must contain either text content or a file'
				);
			}

			// Verify chat exists and sender is a participant
			const chat = await mongoose.model('Chat').findById(chatId);
			if (!chat) {
				throw new Error('Chat not found');
			}

			const isParticipant = chat.participantIds.some(
				(id) => id.toString() === senderId.toString()
			);
			if (!isParticipant) {
				throw new Error('Sender is not a participant in this chat');
			}

			// Create message
			const messageData = {
				chatId,
				senderId,
				receiverId,
				content: content || null,
				deliveredAt: new Date(),
			};

			// Attach file if provided
			if (fileData) {
				if (fileData.size > 50 * 1024 * 1024) {
					throw new Error('File size exceeds 50MB limit');
				}
				messageData.file = fileData;
			}

			const message = await messageModel.create(messageData);

			// Update chat's lastMessageAt
			await mongoose
				.model('Chat')
				.findByIdAndUpdate(
					chatId,
					{ lastMessageAt: new Date() },
					{ new: true }
				);

			// Return populated message
			return await mongoose
				.model('Message')
				.findById(message._id)
				.populate('senderId', 'name email profilePicture role')
				.populate('receiverId', 'name email profilePicture role');
		} catch (err) {
			throw new Error(`Failed to send message: ${err.message}`);
		}
	},

	/**
	 * Get messages from a chat (paginated)
	 */
	getMessagesByChat: async (chatId, limit = 50, skip = 0) => {
		try {
			const messages = await mongoose
				.model('Message')
				.find({ chatId })
				.sort({ createdAt: -1 })
				.limit(limit)
				.skip(skip)
				.populate('senderId', 'name email profilePicture role')
				.populate('receiverId', 'name email profilePicture role')
				.lean();

			// Reverse to show oldest first when displayed
			return messages.reverse();
		} catch (err) {
			throw new Error(`Failed to fetch messages: ${err.message}`);
		}
	},

	/**
	 * Mark a message as read
	 */
	markMessageAsRead: async (messageId, userId) => {
		try {
			const message = await mongoose
				.model('Message')
				.findById(messageId);

			if (!message) {
				throw new Error('Message not found');
			}

			// Only the receiver can mark as read
			if (message.receiverId.toString() !== userId.toString()) {
				throw new Error(
					'Only the receiver can mark this message as read'
				);
			}

			message.readAt = new Date();
			await message.save();

			return message;
		} catch (err) {
			throw new Error(`Failed to mark message as read: ${err.message}`);
		}
	},

	/**
	 * Mark all unread messages in a chat as read by a user
	 */
	markChatAsRead: async (chatId, userId) => {
		try {
			const result = await mongoose
				.model('Message')
				.updateMany(
					{
						chatId,
						receiverId: userId,
						readAt: null,
					},
					{
						readAt: new Date(),
					}
				);

			return result;
		} catch (err) {
			throw new Error(`Failed to mark chat as read: ${err.message}`);
		}
	},

	/**
	 * Get unread message count for a user
	 */
	getUnreadCount: async (userId) => {
		try {
			const count = await mongoose
				.model('Message')
				.countDocuments({
					receiverId: userId,
					readAt: null,
				});

			return count;
		} catch (err) {
			throw new Error(`Failed to get unread count: ${err.message}`);
		}
	},

	/**
	 * Close a chat
	 */
	closeChat: async (chatId, userId) => {
		try {
			const chat = await mongoose.model('Chat').findById(chatId);

			if (!chat) {
				throw new Error('Chat not found');
			}

			const isParticipant = chat.participantIds.some(
				(id) => id.toString() === userId.toString()
			);

			if (!isParticipant) {
				throw new Error('Only chat participants can close the chat');
			}

			chat.status = 'closed';
			await chat.save();

			return chat;
		} catch (err) {
			throw new Error(`Failed to close chat: ${err.message}`);
		}
	},

	/**
	 * Delete a chat (admin only)
	 */
	deleteChat: async (chatId) => {
		try {
			// Delete all messages first
			await mongoose.model('Message').deleteMany({ chatId });

			// Delete chat
			const result = await mongoose
				.model('Chat')
				.findByIdAndDelete(chatId);

			if (!result) {
				throw new Error('Chat not found');
			}

			return result;
		} catch (err) {
			throw new Error(`Failed to delete chat: ${err.message}`);
		}
	},
};
