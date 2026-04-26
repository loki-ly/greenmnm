/**
 * Chat Index Page
 * - Main chat page with tabs for existing chats and available contacts
 * - Shows chat list and allows starting new conversations
 */
import { useState } from 'react';
import Link from 'next/link';
import ChatList from '../../components/ChatList';
import AvailableContacts from '../../components/AvailableContacts';

export default function ChatPage() {
	const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'contacts'
	const [selectedChatId, setSelectedChatId] = useState(null);
	const [selectedChatName, setSelectedChatName] = useState(null);

	const handleSelectChat = (chatId, participantName) => {
		setSelectedChatId(chatId);
		setSelectedChatName(participantName);
	};

	const handleChatStarted = (newChatId) => {
		// Switch to chats tab and select the new chat
		setActiveTab('chats');
		// The ChatList component will automatically include the new chat
		// So we just need to wait a moment for the UI to update
		setTimeout(() => {
			window.location.href = `/chat/${newChatId}`;
		}, 500);
	};

	return (
		<div className="min-h-screen bg-gray-100 pt-24">
			<div className="max-w-6xl mx-auto px-4 py-6">
				<div className="flex items-center justify-between mb-6">
					<h1 className="text-3xl font-bold text-gray-900">Messages</h1>
					<Link
						href="/"
						className="text-sm text-teal-600 hover:text-teal-700 font-medium"
					>
						← Back to Home
					</Link>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					{/* Sidebar with chat list */}
					<div className="md:col-span-1 bg-white rounded-lg shadow">
						{/* Tabs */}
						<div className="flex border-b border-gray-200">
							<button
								onClick={() => setActiveTab('chats')}
								className={`flex-1 px-4 py-3 text-center font-medium text-sm transition-colors ${
									activeTab === 'chats'
										? 'text-teal-600 border-b-2 border-teal-600'
										: 'text-gray-600 hover:text-gray-900'
								}`}
							>
								Chats
							</button>
							<button
								onClick={() => setActiveTab('contacts')}
								className={`flex-1 px-4 py-3 text-center font-medium text-sm transition-colors ${
									activeTab === 'contacts'
										? 'text-teal-600 border-b-2 border-teal-600'
										: 'text-gray-600 hover:text-gray-900'
								}`}
							>
								Contacts
							</button>
						</div>

						{/* Tab Content */}
						<div>
							{activeTab === 'chats' && (
								<ChatList
									onSelectChat={handleSelectChat}
									selectedChatId={selectedChatId}
								/>
							)}
							{activeTab === 'contacts' && (
								<AvailableContacts onChatStarted={handleChatStarted} />
							)}
						</div>
					</div>

					{/* Main chat area */}
					<div className="md:col-span-2">
						{selectedChatId ? (
							<div className="bg-white rounded-lg shadow overflow-hidden">
								<Link 
									href={`/chat/${selectedChatId}`}
									className="block p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors"
								>
									<h2 className="text-lg font-semibold text-teal-600">
										Click to open full chat with {selectedChatName} →
									</h2>
								</Link>
							</div>
						) : (
							<div className="bg-white rounded-lg shadow p-8 text-center">
								<h2 className="text-xl font-semibold text-gray-900 mb-2">
									{activeTab === 'chats'
										? 'Select a chat to continue'
										: 'Start a new conversation'}
								</h2>
								<p className="text-gray-600">
									{activeTab === 'chats'
										? 'Choose from your existing chats or create a new one'
										: 'Click on any contact to start messaging'}
								</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}