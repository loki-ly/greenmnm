/**
 * MessageBubble Component
 * - Displays a single message in the chat
 */
export default function MessageBubble({ message, currentUserId, senderName }) {
	const isCurrentUser = message.senderId === currentUserId;

	return (
		<div className={`flex mb-3 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
			<div
				className={`max-w-xs px-4 py-2 rounded-lg ${
					isCurrentUser
						? 'bg-teal-500 text-white rounded-br-none'
						: 'bg-gray-200 text-gray-900 rounded-bl-none'
				}`}
			>
				{!isCurrentUser && (
					<p className="text-xs font-semibold mb-1 opacity-75">{senderName}</p>
				)}
				<p className="text-sm break-words">{message.text}</p>
				<p className="text-xs mt-1 opacity-70">
					{new Date(message.createdAt).toLocaleTimeString([], {
						hour: '2-digit',
						minute: '2-digit',
					})}
				</p>
			</div>
		</div>
	);
}
