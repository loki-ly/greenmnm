/**
 * Community Feeds Page (/feeds)
 * - Main feed showing all posts from investors and designers
 * - Post creation form (for investors/designers only)
 * - Pagination
 */
import { useState, useEffect } from 'react';
import Link from 'next/link';
import PostForm from '../../components/PostForm';
import PostCard from '../../components/PostCard';
import { useFeed, useLikePost, useAddComment, useRatePost, useNotifications } from '../../hooks/usePost';
import * as postApi from '../../utils/post';

export default function FeedsPage() {
	const [user, setUser] = useState(null);
	const [authLoading, setAuthLoading] = useState(true);

	const { posts, loading, error, pagination, fetchFeed, addPost, removePost } = useFeed();
	const { toggleLike } = useLikePost();
	const { addComment, deleteComment } = useAddComment();
	const { ratePost } = useRatePost();
	const { unreadCount } = useNotifications();

	// Fetch user info
	useEffect(() => {
		async function fetchUser() {
			try {
				const res = await fetch('http://localhost:3000/api/auth/me', {
					credentials: 'include',
				});
				if (res.ok) {
					const data = await res.json();
					setUser(data.user || data);
				}
			} catch (err) {
				console.error('Failed to fetch user:', err);
			} finally {
				setAuthLoading(false);
			}
		}

		fetchUser();
	}, []);

	const handlePostCreated = (newPost) => {
		addPost(newPost);
	};

	const handleLike = async (postId, isLiked) => {
		try {
			const result = await toggleLike(postId, isLiked);
			// Refresh feed to get updated like count
			await fetchFeed(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleComment = async (postId, text) => {
		try {
			await addComment(postId, text);
			// Refresh feed to get updated comments
			await fetchFeed(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleDeleteComment = async (postId, commentId) => {
		try {
			await deleteComment(postId, commentId);
			// Refresh feed
			await fetchFeed(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleRate = async (postId, rating) => {
		try {
			await ratePost(postId, rating);
			// Refresh feed to get updated ratings
			await fetchFeed(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleDelete = async (postId) => {
		try {
			await postApi.deletePost(postId);
			removePost(postId);
		} catch (err) {
			alert(err.message);
		}
	};

	if (authLoading) {
		return (
			<div className="min-h-screen bg-gray-100 pt-24 flex items-center justify-center">
				<p className="text-gray-600">Loading...</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-100 pt-24">
			<div className="max-w-2xl mx-auto px-4 py-6">
				{/* Page Header */}
				<div className="mb-6 flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold text-gray-900">Community Feed</h1>
						<p className="text-gray-600 mt-2">
							Discover posts from designers and investors
						</p>
					</div>
					<Link href="/" className="text-sm text-teal-600 hover:text-teal-700 font-medium">
						← Back to Home
					</Link>
				</div>

				{error && (
					<div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
						{error}
					</div>
				)}

				{/* Post Creation Form (for investors/designers only) */}
				{user && (
					<PostForm user={user} onPostCreated={handlePostCreated} />
				)}

				{/* Feed Loading State */}
				{loading && posts.length === 0 && (
					<div className="text-center py-12">
						<p className="text-gray-600">Loading posts...</p>
					</div>
				)}

				{/* Empty State */}
				{!loading && posts.length === 0 && (
					<div className="text-center py-12 bg-white rounded-lg shadow">
						<p className="text-gray-600 text-lg">No posts yet.</p>
						<p className="text-gray-500">
							Be the first to share your thoughts!
						</p>
					</div>
				)}

				{/* Posts List */}
				<div>
					{posts.map(post => (
						<PostCard
							key={post._id}
							post={post}
							user={user}
							onLike={handleLike}
							onComment={handleComment}
							onRate={handleRate}
							onDelete={handleDelete}
						/>
					))}
				</div>

				{/* Pagination */}
				{pagination.pages > 1 && (
					<div className="flex items-center justify-center gap-2 mt-8 mb-8">
						<button
							onClick={() => fetchFeed(Math.max(1, pagination.page - 1))}
							disabled={pagination.page === 1 || loading}
							className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
						>
							← Previous
						</button>

						<div className="flex gap-1">
							{Array.from({ length: Math.min(5, pagination.pages) }).map((_, i) => {
								const pageNum = i + 1;
								return (
									<button
										key={pageNum}
										onClick={() => fetchFeed(pageNum)}
										className={`px-3 py-2 rounded ${
											pagination.page === pageNum
												? 'bg-blue-600 text-white'
												: 'bg-gray-200 text-gray-700 hover:bg-gray-300'
										}`}
									>
										{pageNum}
									</button>
								);
							})}
							{pagination.pages > 5 && (
								<span className="px-3 py-2 text-gray-600">...</span>
							)}
						</div>

						<button
							onClick={() => fetchFeed(Math.min(pagination.pages, pagination.page + 1))}
							disabled={pagination.page === pagination.pages || loading}
							className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
						>
							Next →
						</button>
					</div>
				)}
			</div>
		</div>
	);
}