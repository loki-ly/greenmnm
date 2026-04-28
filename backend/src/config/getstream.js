/**
 * GetStream.io Configuration
 * - Initializes GetStream client for real-time messaging
 * - Handles JWT token generation for frontend clients
 * - Provides server-side access to GetStream API
 */
const { StreamChat } = require('stream-chat');
const jwt = require('jsonwebtoken');

const API_KEY = process.env.GETSTREAM_API_KEY;
const API_SECRET = process.env.GETSTREAM_API_SECRET;
const APP_ID = process.env.GETSTREAM_APP_ID;

if (!API_KEY || !API_SECRET || !APP_ID) {
	throw new Error(
		'Missing GetStream credentials: GETSTREAM_API_KEY, GETSTREAM_API_SECRET, or GETSTREAM_APP_ID'
	);
}

// Initialize GetStream server client (with admin privileges)
const serverClient = StreamChat.getInstance(API_KEY, API_SECRET);

/**
 * Generate a GetStream JWT token for a user to connect to WebSocket
 * @param {string} userId - MongoDB user ID
 * @param {string} userName - User's display name
 * @param {Object} userRole - User role (investor/designer/consumer/admin)
 * @returns {string} JWT token for GetStream frontend client
 */
function generateGetStreamToken(userId, userName, userRole) {
	if (!userId || !userName) {
		throw new Error('userId and userName are required to generate GetStream token');
	}

	// Create token payload with user info
	const payload = {
		user_id: userId,
	};

	// Sign with GetStream API secret
	// The token is used to authenticate the user on the frontend WebSocket connection
	const token = serverClient.createToken(userId);
	return token;
}

/**
 * Get GetStream user object (creates if doesn't exist)
 * @param {string} userId - MongoDB user ID
 * @param {Object} user - User data { name, email, role, avatar }
 * @returns {Promise<Object>} User object from GetStream
 */
async function upsertGetStreamUser(userId, user) {
	if (!user || !user.name) {
		throw new Error('User object with name is required');
	}

	// Build GetStream user data
	const getStreamUser = {
		id: userId,
		name: user.name,
		email: user.email || undefined,
		role: user.role || 'user',
		custom: {
			userRole: user.role, // Store user role for filtering in chats
		},
	};

	try {
		// Upsert user in GetStream (create or update)
		await serverClient.upsertUser(getStreamUser);
		return getStreamUser;
	} catch (err) {
		console.error(`Failed to upsert GetStream user ${userId}:`, err);
		throw err;
	}
}

/**
 * Create a 1:1 direct chat channel between two users
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {Promise<Object>} Channel object
 */
async function createOrGetDirectChannel(userId1, userId2) {
	if (!userId1 || !userId2) {
		throw new Error('Both userId1 and userId2 are required');
	}

	// Generate deterministic channel ID (always same for [A, B] and [B, A])
	const sortedIds = [userId1, userId2].sort();
	const channelId = `${sortedIds[0]}-${sortedIds[1]}`;

	try {
		// Get or create channel
		const channel = serverClient.channel('messaging', channelId, {
			members: [userId1, userId2],
			created_by_id: userId1, // Track who initiated
		});

		// Create channel if it doesn't exist
		await channel.create();
		return channel;
	} catch (err) {
		// Channel might already exist, which is fine
		if (err.status === 409 || err.message?.includes('already exists')) {
			const channel = serverClient.channel('messaging', channelId);
			return channel;
		}
		console.error(`Failed to create direct channel:`, err);
		throw err;
	}
}

/**
 * Send a message to a channel
 * @param {string} channelId - Channel ID (1:1 user IDs)
 * @param {string} userId - Sender user ID
 * @param {Object} messageData - { text, attachments }
 * @returns {Promise<Object>} Message object from GetStream
 */
async function sendMessage(channelId, userId, messageData) {
	if (!channelId || !userId || !messageData) {
		throw new Error('channelId, userId, and messageData are required');
	}

	try {
		const channel = serverClient.channel('messaging', channelId);
		const message = await channel.sendMessage({
			user_id: userId,
			text: messageData.text || '',
			attachments: messageData.attachments || [],
			metadata: {
				sendAt: new Date().toISOString(),
			},
		});
		return message;
	} catch (err) {
		console.error(`Failed to send message to channel ${channelId}:`, err);
		throw err;
	}
}

/**
 * Get messages from a channel
 * @param {string} channelId - Channel ID
 * @param {number} limit - Number of messages to retrieve
 * @param {string} idempotencyKey - Optional message ID offset for pagination
 * @returns {Promise<Array>} Array of messages
 */
async function getChannelMessages(channelId, limit = 50, idempotencyKey = null) {
	if (!channelId) {
		throw new Error('channelId is required');
	}

	try {
		const channel = serverClient.channel('messaging', channelId);
		const response = await channel.query({
			messages: { limit },
			watch: false,
			state: true,
		});
		return response.messages || [];
	} catch (err) {
		console.error(`Failed to get messages from channel ${channelId}:`, err);
		throw err;
	}
}

/**
 * Mark a message as read
 * @param {string} channelId - Channel ID
 * @param {string} userId - User who is marking as read
 * @returns {Promise<Object>} Read receipt data
 */
async function markMessageAsRead(channelId, userId) {
	if (!channelId || !userId) {
		throw new Error('channelId and userId are required');
	}

	try {
		const channel = serverClient.channel('messaging', channelId);
		const receipt = await channel.markRead(userId);
		return receipt;
	} catch (err) {
		console.error(`Failed to mark messages as read in channel ${channelId}:`, err);
		throw err;
	}
}

/**
 * List all channels for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of channel objects
 */
async function listUserChannels(userId) {
	if (!userId) {
		throw new Error('userId is required');
	}

	try {
		// Query channels where user is a member
		const channels = await serverClient.queryChannels(
			{ members: { $in: [userId] } },
			[{ last_message_at: -1 }], // Sort by recent messages
		);
		return channels;
	} catch (err) {
		console.error(`Failed to list channels for user ${userId}:`, err);
		throw err;
	}
}

/**
 * Search for users (for chat contact list)
 * @param {string} searchTerm - Name or email to search
 * @param {string} excludeUserId - User ID to exclude from results (typically the current user)
 * @param {string} filterRole - Optional: filter by user role (investor/designer)
 * @returns {Promise<Array>} Array of matching users
 */
async function searchUsers(searchTerm, excludeUserId, filterRole = null) {
	if (!searchTerm || !excludeUserId) {
		throw new Error('searchTerm and excludeUserId are required');
	}

	try {
		// Build query filter
		let filter = {
			id: { $ne: excludeUserId }, // Exclude current user
		};

		// Add role filter if specified
		if (filterRole) {
			filter['custom.userRole'] = filterRole;
		}

		// Search by name
		const users = await serverClient.queryUsers(
			filter,
			[{ name: 1 }], // Sort by name
			{ limit: 50 }
		);

		return users.users || [];
	} catch (err) {
		console.error(`Failed to search users:`, err);
		throw err;
	}
}

/**
 * ==================== ACTIVITY FEEDS METHODS ====================
 * For social feed features (posts, likes, comments, ratings)
 */

/**
 * Create an activity for a post
 * @param {string} userId - User ID (actor)
 * @param {string} postId - Post ID (object)
 * @param {string} caption - Post caption
 * @param {string} pictureUrl - Picture URL (optional)
 * @param {string} userName - User name
 * @returns {Promise<Object>} Activity object
 */
async function createActivity(userId, postId, caption, pictureUrl, userName) {
	if (!userId || !postId) {
		throw new Error('userId and postId are required');
	}

	try {
		// Get or create the flat feed for global posts
		const feed = serverClient.feed('flat', 'global');

		// Create activity
		const activity = await feed.addActivity({
			actor: userId,
			verb: 'post',
			object: postId,
			target: 'feeds:global',
			foreign_id: `post:${postId}`,
			time: new Date().toISOString(),
			data: {
				caption,
				pictureUrl: pictureUrl || null,
				userName,
			},
		});

		return activity;
	} catch (err) {
		console.error(`Failed to create activity for post ${postId}:`, err);
		throw err;
	}
}

/**
 * Add a reaction to an activity (like, comment, rate)
 * @param {string} activityId - Activity ID
 * @param {string} userId - User ID
 * @param {string} type - Reaction type (like, comment, rate)
 * @param {Object} data - Reaction data (optional, for comment/rate details)
 * @returns {Promise<Object>} Reaction object
 */
async function addActivityReaction(activityId, userId, type, data = {}) {
	if (!activityId || !userId || !type) {
		throw new Error('activityId, userId, and type are required');
	}

	try {
		const reaction = await serverClient.reactions.add(type, activityId, {
			userId,
			...data,
		});

		return reaction;
	} catch (err) {
		console.error(`Failed to add ${type} reaction:`, err);
		throw err;
	}
}

/**
 * Remove a reaction from an activity
 * @param {string} reactionId - Reaction ID
 * @returns {Promise<void>}
 */
async function removeActivityReaction(reactionId) {
	if (!reactionId) {
		throw new Error('reactionId is required');
	}

	try {
		await serverClient.reactions.delete(reactionId);
	} catch (err) {
		console.error(`Failed to remove reaction:`, err);
		throw err;
	}
}

/**
 * Get global activity feed (all posts)
 * @param {number} limit - Number of activities to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Object>} Feed response with activities
 */
async function getGlobalActivityFeed(limit = 10, offset = 0) {
	try {
		const feed = serverClient.feed('flat', 'global');
		const response = await feed.get({
			limit,
			offset,
		});

		return response;
	} catch (err) {
		console.error(`Failed to get global feed:`, err);
		throw err;
	}
}

/**
 * Get user's personalized feed
 * @param {string} userId - User ID
 * @param {number} limit - Number of activities to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Object>} Feed response
 */
async function getUserActivityFeed(userId, limit = 10, offset = 0) {
	if (!userId) {
		throw new Error('userId is required');
	}

	try {
		const feed = serverClient.feed('flat', userId);
		const response = await feed.get({
			limit,
			offset,
		});

		return response;
	} catch (err) {
		console.error(`Failed to get user feed:`, err);
		throw err;
	}
}

module.exports = {
	serverClient,
	generateGetStreamToken,
	upsertGetStreamUser,
	createOrGetDirectChannel,
	sendMessage,
	getChannelMessages,
	markMessageAsRead,
	listUserChannels,
	searchUsers,
	// Activity Feeds methods
	createActivity,
	addActivityReaction,
	removeActivityReaction,
	getGlobalActivityFeed,
	getUserActivityFeed,
};
