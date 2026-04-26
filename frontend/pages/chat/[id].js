/**
 * Individual Chat Page
 * - Full chat conversation view
 * - Shows messages and input
 * - Dynamic route: /chat/[id]
 */
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ChatWindow from '../../components/ChatWindow';
import axios from 'axios';

export default function ChatPage() {
	const router = useRouter();
	const { id } = router.query;
	const [currentUser, setCurrentUser] = useState(null);
	const [participantName, setParticipantName] = useState('');
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	// Fetch current user info
	useEffect(() => {
		async function fetchUser() {
			try {
				const response = await axios.get('http://localhost:3000/api/auth/me', {
					withCredentials: true,
				});
				const user = response.data.user || response.data;
				setCurrentUser(user);
			} catch (err) {
				setError('Failed to load user info');
				console.error(err);
			}
		}

		fetchUser();
	}, []);

	// Fetch chat info to get participant name
	useEffect(() => {
		if (!id || !currentUser) return;

		async function fetchChatInfo() {
			try {
				const response = await axios.get(
					`http://localhost:3000/api/chats`,
					{
						withCredentials: true,
					}
				);

				const chats = response.data.chats || [];
				// Extract channel ID from the path (might be different format)
				const chat = chats.find((c) => c.id === id);

				if (chat) {
					setParticipantName(chat.participantName);
				} else {
					setError('Chat not found');
				}
			} catch (err) {
				console.error('Failed to fetch chat info:', err);
				setError('Failed to load chat');
			} finally {
				setLoading(false);
			}
		}

		fetchChatInfo();
	}, [id, currentUser]);

	if (!router.isReady) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<p className="text-gray-600">Loading...</p>
			</div>
		);
	}

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<div className="spinner mb-4"></div>
					<p className="text-gray-600">Loading chat...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen flex items-center justify-center pt-24">
				<div className="text-center">
					<p className="text-red-600 mb-4">{error}</p>
					<Link 
						href="/chat"
						className="text-teal-600 hover:text-teal-700 font-medium"
					>
						← Back to messages
					</Link>
				</div>
			</div>
		);
	}

	if (!currentUser) {
		return (
			<div className="min-h-screen flex items-center justify-center pt-24">
				<div className="text-center">
					<p className="text-gray-600 mb-4">Please log in to view chats</p>
					<Link 
						href="/login"
						className="text-teal-600 hover:text-teal-700 font-medium"
					>
						Go to login
					</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-100 pt-20 pb-4">
			<div className="max-w-4xl mx-auto px-4 h-[calc(100vh-80px)]">
				<div className="bg-white rounded-lg shadow h-full flex flex-col">
					<ChatWindow
						chatId={id}
						currentUserId={currentUser._id || currentUser.id}
						participantName={participantName}
					/>
				</div>

				<div className="mt-4">
					<Link 
						href="/chat"
						className="text-sm text-teal-600 hover:text-teal-700 font-medium"
					>
						← Back to all messages
					</Link>
				</div>
			</div>
		</div>
	);
}