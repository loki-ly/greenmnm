/**
 * Chat API utilities
 * - Functions to call backend chat endpoints
 * - Used by components and hooks
 */
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const chatApi = axios.create({
	baseURL: `${API_BASE_URL}/chats`,
	withCredentials: true, // Include cookies for auth
});

/**
 * Get all chats for current user
 * @returns {Promise<Array>} Array of chat objects
 */
export async function getChatList() {
	try {
		const response = await chatApi.get('/');
		return response.data.chats || [];
	} catch (error) {
		console.error('Failed to fetch chats:', error);
		throw error;
	}
}

/**
 * Get available contacts to start a new chat
 * @returns {Promise<Array>} Array of available user objects
 */
export async function getAvailableContacts() {
	try {
		const response = await chatApi.get('/contacts');
		return response.data.contacts || [];
	} catch (error) {
		console.error('Failed to fetch available contacts:', error);
		throw error;
	}
}

/**
 * Start a new chat with a user
 * @param {string} targetUserId - ID of user to chat with
 * @returns {Promise<Object>} Chat object with channel ID
 */
export async function startChat(targetUserId) {
	if (!targetUserId) {
		throw new Error('Target user ID is required to start a chat');
	}

	try {
		console.log('Starting chat with user:', targetUserId);
		const response = await chatApi.post('/', {
			targetUserId,
		});
		return response.data;
	} catch (error) {
		const errorMessage = error.response?.data?.error || error.message || 'Failed to start chat';
		console.error('Failed to start chat:', errorMessage, error.response?.data);
		throw new Error(errorMessage);
	}
}

/**
 * Get messages from a chat
 * @param {string} chatId - Channel ID
 * @param {number} limit - Number of messages to fetch
 * @param {number} offset - Pagination offset
 * @returns {Promise<Array>} Array of message objects
 */
export async function getMessages(chatId, limit = 50, offset = 0) {
	try {
		const response = await chatApi.get(`/${chatId}/messages`, {
			params: { limit, offset },
		});
		return response.data.messages || [];
	} catch (error) {
		console.error('Failed to fetch messages:', error);
		throw error;
	}
}

/**
 * Send a message to a chat
 * @param {string} chatId - Channel ID
 * @param {string} text - Message text
 * @param {Array} attachments - Optional file attachments
 * @returns {Promise<Object>} Sent message object
 */
export async function sendMessage(chatId, text, attachments = []) {
	try {
		const response = await chatApi.post(`/${chatId}/messages`, {
			text,
			attachments,
		});
		return response.data;
	} catch (error) {
		console.error('Failed to send message:', error);
		throw error;
	}
}

/**
 * Mark messages as read in a chat
 * @param {string} chatId - Channel ID
 * @returns {Promise<Object>} Result object
 */
export async function markMessagesAsRead(chatId) {
	try {
		const response = await chatApi.post(`/${chatId}/messages/read`);
		return response.data;
	} catch (error) {
		console.error('Failed to mark messages as read:', error);
		throw error;
	}
}

/**
 * Get WebSocket token for frontend GetStream connection
 * @param {string} chatId - Channel ID (for verification context)
 * @returns {Promise<Object>} { token, apiKey, userId }
 */
export async function getWebSocketToken(chatId) {
	try {
		const response = await chatApi.get(`/${chatId}/token`);
		return response.data;
	} catch (error) {
		console.error('Failed to get WebSocket token:', error);
		throw error;
	}
}

export default chatApi;
