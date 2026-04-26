/**
 * AvailableContacts Component
 * - Displays list of users available to chat with
 * - Shows role and allows starting new chats
 */
import { useState } from 'react';
import { useAvailableContacts, useStartChat } from '../hooks/useChat';

export default function AvailableContacts({ onChatStarted }) {
	const { contacts, loading, error, refetch } = useAvailableContacts();
	const { startChat, loading: starting } = useStartChat();
	const [startingUserId, setStartingUserId] = useState(null);

	const handleStartChat = async (contactId) => {
		setStartingUserId(contactId);
		try {
			const chat = await startChat(contactId);
			// Notify parent component that chat was started
			if (onChatStarted) {
				onChatStarted(chat.id);
			}
		} catch (err) {
			const errorMsg = err.message || 'Failed to start chat';
			console.error('Failed to start chat:', errorMsg, err);
			alert(`Error starting chat: ${errorMsg}`);
		} finally {
			setStartingUserId(null);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center p-8">
				<div className="text-center">
					<div className="spinner mb-2"></div>
					<p className="text-gray-600 text-sm">Loading contacts...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="p-4">
				<div className="bg-red-50 border border-red-200 rounded p-3 mb-3">
					<p className="text-sm text-red-700 mb-2">{error}</p>
					<button
						onClick={refetch}
						className="text-sm px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
					>
						Retry
					</button>
				</div>
			</div>
		);
	}

	if (contacts.length === 0) {
		return (
			<div className="flex items-center justify-center p-8 text-center">
				<div>
					<p className="text-gray-600 text-sm">
						You've already chatted with all available users!
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="divide-y divide-gray-200">
			{contacts.map((contact) => (
				<div
					key={contact.id}
					className="p-4 hover:bg-gray-50 transition-colors"
				>
					<div className="flex items-center justify-between mb-2">
						<div className="flex-1">
							<h3 className="font-semibold text-gray-900">{contact.name}</h3>
							<p className="text-sm text-gray-600">{contact.email}</p>
							<span className="inline-block mt-1 px-2 py-1 text-xs bg-teal-50 text-teal-700 rounded capitalize">
								{contact.role}
							</span>
						</div>

						<button
							onClick={() => handleStartChat(contact.id)}
							disabled={starting && startingUserId === contact.id}
							className="px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium text-sm"
						>
							{starting && startingUserId === contact.id
								? 'Starting...'
								: 'Message'}
						</button>
					</div>
				</div>
			))}
		</div>
	);
}
