/**
 * Custom hooks for chat functionality
 */
import { useState, useEffect, useCallback } from 'react';
import * as chatApi from '../utils/chat';

/**
 * Hook for managing chat list (existing chats)
 * @returns {Object} { chats, loading, error, refetch }
 */
export function useChatList() {
	const [chats, setChats] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchChats = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const data = await chatApi.getChatList();
			setChats(data);
		} catch (err) {
			setError(err.message || 'Failed to fetch chats');
			console.error(err);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchChats();
	}, [fetchChats]);

	return {
		chats,
		loading,
		error,
		refetch: fetchChats,
	};
}

/**
 * Hook for managing available contacts (new users to chat with)
 * @returns {Object} { contacts, loading, error, refetch }
 */
export function useAvailableContacts() {
	const [contacts, setContacts] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchContacts = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const data = await chatApi.getAvailableContacts();
			setContacts(data);
		} catch (err) {
			setError(err.message || 'Failed to fetch contacts');
			console.error(err);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchContacts();
	}, [fetchContacts]);

	return {
		contacts,
		loading,
		error,
		refetch: fetchContacts,
	};
}

/**
 * Hook for managing messages in a chat
 * @param {string} chatId - Channel ID
 * @returns {Object} { messages, loading, error, refetch }
 */
export function useMessages(chatId) {
	const [messages, setMessages] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchMessages = useCallback(async () => {
		if (!chatId) return;

		setLoading(true);
		setError(null);
		try {
			const data = await chatApi.getMessages(chatId);
			setMessages(data);
		} catch (err) {
			setError(err.message || 'Failed to fetch messages');
			console.error(err);
		} finally {
			setLoading(false);
		}
	}, [chatId]);

	useEffect(() => {
		fetchMessages();
	}, [fetchMessages]);

	return {
		messages,
		loading,
		error,
		refetch: fetchMessages,
	};
}

/**
 * Hook for sending messages
 * @returns {Object} { sendMessage, sending, error }
 */
export function useSendMessage() {
	const [sending, setSending] = useState(false);
	const [error, setError] = useState(null);

	const sendMessage = useCallback(async (chatId, text, attachments = []) => {
		setSending(true);
		setError(null);
		try {
			const message = await chatApi.sendMessage(chatId, text, attachments);
			setSending(false);
			return message;
		} catch (err) {
			const errorMsg = err.message || 'Failed to send message';
			setError(errorMsg);
			setSending(false);
			throw err;
		}
	}, []);

	return {
		sendMessage,
		sending,
		error,
	};
}

/**
 * Hook for starting a new chat
 * @returns {Object} { startChat, loading, error }
 */
export function useStartChat() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const startChat = useCallback(async (targetUserId) => {
		setLoading(true);
		setError(null);
		try {
			const chat = await chatApi.startChat(targetUserId);
			setLoading(false);
			return chat;
		} catch (err) {
			const errorMsg = err.message || 'Failed to start chat';
			setError(errorMsg);
			setLoading(false);
			throw err;
		}
	}, []);

	return {
		startChat,
		loading,
		error,
	};
}
