/**
 * ChatList Component
 * - Displays list of existing chats
 * - Shows participant info and last message
 */
import { useChatList } from '../hooks/useChat';

export default function ChatList({ onSelectChat, selectedChatId }) {
	const { chats, loading, error, refetch } = useChatList();

	if (loading) {
		return (
			<div className="flex items-center justify-center p-8">
				<div className="text-center">
					<div className="spinner mb-2"></div>
					<p className="text-gray-600 text-sm">Loading chats...</p>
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

	if (chats.length === 0) {
		return (
			<div className="flex items-center justify-center p-8 text-center">
				<div>
					<p className="text-gray-600 text-sm mb-2">No chats yet</p>
					<p className="text-xs text-gray-500">
						Start a new conversation from the "Contacts" tab
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="divide-y divide-gray-200">
			{chats.map((chat) => (
				<div
					key={chat.id}
					onClick={() => onSelectChat(chat.id, chat.participantName)}
					className={`p-4 cursor-pointer transition-colors ${
						selectedChatId === chat.id
							? 'bg-teal-50 border-l-4 border-teal-500'
							: 'hover:bg-gray-50'
					}`}
				>
					<div className="flex items-start justify-between mb-1">
						<h3 className="font-semibold text-gray-900">
							{chat.participantName}
						</h3>
						<span className="text-xs text-gray-500">
							{new Date(chat.lastMessageAt).toLocaleDateString([], {
								month: 'short',
								day: 'numeric',
								hour: '2-digit',
								minute: '2-digit',
							})}
						</span>
					</div>

					<p className="text-sm text-gray-600 truncate">
						{chat.lastMessage || 'No messages yet'}
					</p>

					<p className="text-xs text-gray-500 mt-1 capitalize">
						{chat.participantRole}
					</p>
				</div>
			))}
		</div>
	);
}
