/**
 * MessageInput Component
 * - Text input for composing messages
 * - Send button
 * - File attachment support
 */
import { useState } from 'react';

export default function MessageInput({ onSendMessage, sending = false }) {
	const [text, setText] = useState('');
	const [error, setError] = useState(null);

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!text.trim()) {
			setError('Message cannot be empty');
			return;
		}

		if (text.length > 5000) {
			setError('Message cannot exceed 5000 characters');
			return;
		}

		setError(null);

		try {
			await onSendMessage(text);
			setText(''); // Clear input after sending
		} catch (err) {
			setError(err.message || 'Failed to send message');
		}
	};

	return (
		<div className="border-t border-gray-200">
			{error && (
				<div className="bg-red-50 border-l-4 border-red-500 p-3 mb-2">
					<p className="text-sm text-red-700">{error}</p>
				</div>
			)}

			<form onSubmit={handleSubmit} className="flex gap-2 p-4">
				<input
					type="text"
					value={text}
					onChange={(e) => setText(e.target.value)}
					placeholder="Type a message..."
					disabled={sending}
					className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-gray-50 disabled:cursor-not-allowed"
					maxLength={5000}
				/>

				<button
					type="submit"
					disabled={sending || !text.trim()}
					className="px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
				>
					{sending ? 'Sending...' : 'Send'}
				</button>
			</form>

			<div className="px-4 pb-2 text-xs text-gray-500">
				{text.length}/5000
			</div>
		</div>
	);
}
