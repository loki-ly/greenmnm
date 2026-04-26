/**
 * GetStream client initialization
 * - Creates StreamChat client for frontend WebSocket connection
 * - Handles authentication tokens
 */
import { StreamChat } from 'stream-chat';

let chatClient = null;
let userId = null;
let userName = null;
let apiKey = null;

/**
 * Initialize GetStream client with user credentials
 * @param {string} user_id - Current user ID
 * @param {string} user_name - Current user name
 * @param {string} token - GetStream token from backend
 * @param {string} api_key - GetStream API key
 * @returns {Promise<StreamChat>} Initialized StreamChat client
 */
export async function initializeStreamClient(user_id, user_name, token, api_key) {
	if (chatClient && userId === user_id) {
		// Already initialized for this user
		return chatClient;
	}

	try {
		// Create new client instance
		chatClient = StreamChat.getInstance(api_key);

		// Connect with user credentials
		await chatClient.connectUser(
			{
				id: user_id,
				name: user_name,
			},
			token
		);

		// Store for reference
		userId = user_id;
		userName = user_name;
		apiKey = api_key;

		console.log('✓ GetStream client connected for user:', user_id);
		return chatClient;
	} catch (error) {
		console.error('Failed to initialize GetStream client:', error);
		throw error;
	}
}

/**
 * Get initialized StreamChat client
 * @returns {StreamChat|null} Current client instance or null if not initialized
 */
export function getStreamClient() {
	if (!chatClient) {
		console.warn('GetStream client not initialized yet');
	}
	return chatClient;
}

/**
 * Disconnect GetStream client
 * @returns {Promise<void>}
 */
export async function disconnectStreamClient() {
	if (chatClient) {
		try {
			await chatClient.disconnectUser();
			chatClient = null;
			userId = null;
			userName = null;
			console.log('✓ GetStream client disconnected');
		} catch (error) {
			console.error('Failed to disconnect GetStream client:', error);
		}
	}
}

/**
 * Get current user info
 * @returns {Object|null} Current user info or null
 */
export function getCurrentUser() {
	if (!chatClient || !userId) {
		return null;
	}
	return { id: userId, name: userName };
}

/**
 * Subscribe to new messages in a channel
 * @param {string} channelId - Channel to listen to
 * @param {Function} onMessage - Callback for new messages
 * @returns {Function} Unsubscribe function
 */
export function subscribeToChannel(channelId, onMessage) {
	if (!chatClient) {
		throw new Error('GetStream client not initialized');
	}

	const channel = chatClient.channel('messaging', channelId);

	// Listen for new messages
	const handleMessage = (event) => {
		if (onMessage) {
			onMessage(event.message);
		}
	};

	chatClient.on('message.new', handleMessage);

	// Return unsubscribe function
	return () => {
		chatClient.off('message.new', handleMessage);
	};
}

export default chatClient;
