/**
 * Chat Service
 * - Provides business logic for 1:1 messaging between investors and designers
 * - Integrates with GetStream for real-time features
 * - Manages chat creation, message sending, and user queries
 */
const getStreamConfig = require('../src/config/getstream');
const userModel = require('../models/userModel');

module.exports = {
	/**
	 * Get all chats for the current user
	 * Returns chats sorted by most recent message
	 */
	getChatListForUser: async (userId) => {
		if (!userId) throw new Error('userId is required');

		try {
			// Get all channels user is member of
			const channels = await getStreamConfig.listUserChannels(userId);

			// Enrich with participant info
			const enrichedChats = await Promise.all(
				channels.map(async (channel) => {
					// Get other participant ID (not current user)
					const otherUserId = channel.members?.find((m) => m !== userId);

					if (!otherUserId) {
						return null; // Skip if can't find other user
					}

					// Fetch other user details from MongoDB
					const otherUser = await userModel.findById(otherUserId);

					return {
						id: channel.id,
						participantId: otherUserId,
						participantName: otherUser?.name || 'Unknown User',
						participantRole: otherUser?.role,
						participantEmail: otherUser?.email,
						lastMessage: channel.last_message?.text,
						lastMessageAt: channel.last_message?.created_at,
						memberCount: channel.member_count,
						createdAt: channel.created_at,
						updatedAt: channel.updated_at,
					};
				})
			);

			// Filter out null entries and sort by most recent
			return enrichedChats
				.filter((chat) => chat !== null)
				.sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));
		} catch (err) {
			console.error('Failed to get chat list for user:', err);
			throw err;
		}
	},

	/**
	 * Get available contacts (investors/designers not yet chatted with)
	 * Current user role determines which role they can chat with
	 */
	getAvailableContacts: async (userId, userRole) => {
		if (!userId || !userRole) throw new Error('userId and userRole are required');

		try {
			// Determine which role can be contacted
			let targetRole = null;
			if (userRole === 'investor') {
				targetRole = 'designer';
			} else if (userRole === 'designer') {
				targetRole = 'investor';
			} else {
				// Consumers can't chat
				return [];
			}

			// Get current user's channels to find who they've already chatted with
			const channels = await getStreamConfig.listUserChannels(userId);
			const existingChatUserIds = channels
				.map((ch) => ch.members?.find((m) => m !== userId))
				.filter(Boolean);

			// Search for users of target role
			const allTargetUsers = await userModel.findAll();
			const availableUsers = allTargetUsers.filter((user) => {
				// Must be correct role
				if (user.role !== targetRole) return false;
				// Must not be current user
				if (user._id.toString() === userId) return false;
				// Must not have existing chat
				if (existingChatUserIds.includes(user._id.toString())) return false;
				return true;
			});

			// Return formatted contact list
			return availableUsers.map((user) => ({
				id: user._id.toString(),
				name: user.name,
				email: user.email,
				role: user.role,
				createdAt: user.createdAt,
			}));
		} catch (err) {
			console.error('Failed to get available contacts:', err);
			throw err;
		}
	},

	/**
	 * Get a specific chat by ID
	 * Returns chat info with participant details
	 * Verifies user is a chat member
	 */
	getChatById: async (userId, chatId) => {
		if (!userId || !chatId) throw new Error('userId and chatId are required');

		try {
			// Get channel from GetStream
			const serverClient = getStreamConfig.serverClient;
			const channel = serverClient.channel('messaging', chatId);
			const channelData = await channel.query();

			// Verify user is member of chat
			if (!channelData.members?.map((m) => m.user_id).includes(userId)) {
				throw new Error('Access denied - not a chat member');
			}

			// Get other participant ID
			const otherUserId = channelData.members?.find((m) => m.user_id !== userId)?.user_id;

			if (!otherUserId) {
				throw new Error('Could not find other participant');
			}

			// Fetch other user details from MongoDB
			const otherUser = await userModel.findById(otherUserId);

			return {
				id: channelData.id,
				participantId: otherUserId,
				participantName: otherUser?.name || 'Unknown User',
				participantRole: otherUser?.role,
				participantEmail: otherUser?.email,
				lastMessage: channelData.last_message?.text,
				lastMessageAt: channelData.last_message?.created_at,
				memberCount: channelData.member_count,
				createdAt: channelData.created_at,
				updatedAt: channelData.updated_at,
			};
		} catch (err) {
			console.error('Failed to get chat by ID:', err);
			if (err.message.includes('not a chat member')) {
				const error = new Error('Access denied - not a chat member');
				error.status = 403;
				throw error;
			}
			const error = new Error('Chat not found');
			error.status = 404;
			throw error;
		}
	},

	/**
	 * Start or get an existing 1:1 chat
	 * Creates channel in GetStream if it doesn't exist
	 */
	startOrGetChat: async (userId1, userId2) => {
		if (!userId1 || !userId2) throw new Error('Both user IDs are required');

		try {
			// Validate both users exist and have compatible roles
			const user1 = await userModel.findById(userId1);
			const user2 = await userModel.findById(userId2);

			if (!user1 || !user2) {
				throw new Error('One or both users not found');
			}

			// Validate roles are compatible (investor <-> designer)
			const validRoles = ['investor', 'designer'];
			if (!validRoles.includes(user1.role) || !validRoles.includes(user2.role)) {
				throw new Error('Only investors and designers can chat');
			}

			if (user1.role === user2.role) {
				throw new Error('Cannot chat with someone of the same role');
			}

			// Ensure users exist in GetStream
			await getStreamConfig.upsertGetStreamUser(userId1, {
				name: user1.name,
				email: user1.email,
				role: user1.role,
			});

			await getStreamConfig.upsertGetStreamUser(userId2, {
				name: user2.name,
				email: user2.email,
				role: user2.role,
			});

			// Create or get channel
			const channel = await getStreamConfig.createOrGetDirectChannel(userId1, userId2);

			return {
				id: channel.id,
				participants: [
					{
						id: userId1,
						name: user1.name,
						role: user1.role,
					},
					{
						id: userId2,
						name: user2.name,
						role: user2.role,
					},
				],
				createdAt: new Date(),
			};
		} catch (err) {
			console.error('Failed to start or get chat:', err);
			throw err;
		}
	},

	/**
	 * Send a message to a chat
	 * Validates sender is chat participant
	 */
	sendMessage: async (channelId, senderId, messageText, attachments = []) => {
		if (!channelId || !senderId || !messageText) {
			throw new Error('channelId, senderId, and messageText are required');
		}

		try {
			// Get channel to validate sender is member
			const serverClient = getStreamConfig.serverClient;
			const channel = serverClient.channel('messaging', channelId);
			const channelData = await channel.query();

			// Verify sender is member
			if (!channelData.members?.map((m) => m.user_id).includes(senderId)) {
				throw new Error('User is not a member of this chat');
			}

			// Send message via GetStream
			const messageData = {
				text: messageText.trim(),
				attachments,
			};

			const message = await getStreamConfig.sendMessage(
				channelId,
				senderId,
				messageData
			);

			// Return formatted message
			return {
				id: message.id,
				channelId,
				senderId,
				text: message.text,
				attachments: message.attachments,
				createdAt: message.created_at,
				updatedAt: message.updated_at,
			};
		} catch (err) {
			console.error('Failed to send message:', err);
			throw err;
		}
	},

	/**
	 * Get messages from a chat
	 */
	getMessages: async (channelId, limit = 50, offset = 0) => {
		if (!channelId) throw new Error('channelId is required');

		try {
			const messages = await getStreamConfig.getChannelMessages(
				channelId,
				limit,
				offset
			);

			return messages.map((msg) => ({
				id: msg.id,
				channelId,
				senderId: msg.user?.id,
				senderName: msg.user?.name,
				text: msg.text,
				attachments: msg.attachments || [],
				createdAt: msg.created_at,
				updatedAt: msg.updated_at,
				readBy: msg.latest_reactions?.filter((r) => r.type === 'read'),
			}));
		} catch (err) {
			console.error('Failed to get messages:', err);
			throw err;
		}
	},

	/**
	 * Mark all messages in a chat as read
	 */
	markAsRead: async (channelId, userId) => {
		if (!channelId || !userId) throw new Error('channelId and userId are required');

		try {
			await getStreamConfig.markMessageAsRead(channelId, userId);
			return { success: true };
		} catch (err) {
			console.error('Failed to mark as read:', err);
			throw err;
		}
	},
};
