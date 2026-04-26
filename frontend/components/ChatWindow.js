/**
 * ChatWindow Component
 * - Main chat display
 * - Shows messages and input
 * - Displays loading and error states
 */
import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import { useMessages, useSendMessage } from '../hooks/useChat';

export default function ChatWindow({ chatId, currentUserId, participantName }) {
	const { messages, loading, error, refetch } = useMessages(chatId);
	const { sendMessage, sending, error: sendError } = useSendMessage();
	const messagesEndRef = useRef(null);

	// Auto-scroll to bottom when new messages arrive
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
	}, [messages]);

	const handleSendMessage = async (text) => {
		await sendMessage(chatId, text);
		// Refetch messages to show the newly sent message
		await refetch();
	};

	if (loading && messages.length === 0) {
		return (
			<div className="flex-1 flex items-center justify-center">
				<div className="text-center">
					<div className="spinner mb-4"></div>
					<p className="text-gray-600">Loading messages...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex-1 flex items-center justify-center">
				<div className="text-center text-red-600">
					<p className="mb-2">Failed to load messages</p>
					<p className="text-sm text-gray-600 mb-4">{error}</p>
					<button
						onClick={refetch}
						className="px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600"
					>
						Retry
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col h-full">
			{/* Header */}
			<div className="border-b border-gray-200 p-4 bg-white">
				<h2 className="text-xl font-semibold text-gray-900">
					{participantName}
				</h2>
				<p className="text-sm text-gray-500">Chat with {participantName}</p>
			</div>

			{/* Messages */}
			<div className="flex-1 overflow-y-auto p-4 bg-gray-50">
				{messages.length === 0 ? (
					<div className="flex items-center justify-center h-full">
						<p className="text-gray-500 text-center">
							No messages yet. Start the conversation!
						</p>
					</div>
				) : (
					<div>
						{/* Reverse display: newest messages at bottom */}
						{[...messages].reverse().map((msg) => (
							<MessageBubble
								key={msg.id}
								message={msg}
								currentUserId={currentUserId}
								senderName={msg.senderName}
							/>
						))}
						<div ref={messagesEndRef} />
					</div>
				)}
			</div>

			{/* Message Input */}
			<MessageInput onSendMessage={handleSendMessage} sending={sending} />

			{sendError && (
				<div className="bg-red-50 border-t border-red-200 p-3">
					<p className="text-sm text-red-700">{sendError}</p>
				</div>
			)}
		</div>
	);
}
