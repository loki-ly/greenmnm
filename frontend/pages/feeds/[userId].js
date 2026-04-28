/**
 * User Feed Page (/feeds/[userId])
 * - Shows a specific user's posts
 * - Displays user information
 * - Paginated posts
 */
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import PostCard from '../../components/PostCard';
import { useLikePost, useAddComment, useRatePost } from '../../hooks/usePost';
import * as postApi from '../../utils/post';

export default function UserFeedsPage() {
	const router = useRouter();
	const { userId } = router.query;
	const [user, setUser] = useState(null);
	const [currentUser, setCurrentUser] = useState(null);
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [pagination, setPagination] = useState({
		page: 1,
		limit: 10,
		total: 0,
		pages: 0,
	});

	const { toggleLike } = useLikePost();
	const { addComment, deleteComment } = useAddComment();
	const { ratePost } = useRatePost();

	// Fetch current user
	useEffect(() => {
		async function fetchCurrentUser() {
			try {
				const res = await fetch('http://localhost:3000/api/auth/me', {
					credentials: 'include',
				});
				if (res.ok) {
					const data = await res.json();
					setCurrentUser(data.user || data);
				}
			} catch (err) {
				console.error('Failed to fetch current user:', err);
			}
		}

		fetchCurrentUser();
	}, []);

	// Fetch user info and posts
	const fetchUserData = useCallback(async (page = 1) => {
		if (!userId) return;

		setLoading(true);
		setError(null);

		try {
			// Fetch user info
			const userRes = await fetch(`http://localhost:3000/api/users/${userId}`, {
				credentials: 'include',
			});
			if (userRes.ok) {
				const userData = await userRes.json();
				setUser(userData.user || userData);
			}

			// Fetch user posts
			const postsData = await postApi.getUserPosts(userId, page, pagination.limit);
			setPosts(postsData.posts);
			setPagination(postsData.pagination);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, [userId, pagination.limit]);

	useEffect(() => {
		fetchUserData();
	}, [userId]);

	const handleLike = async (postId, isLiked) => {
		try {
			await toggleLike(postId, isLiked);
			await fetchUserData(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleComment = async (postId, text) => {
		try {
			await addComment(postId, text);
			await fetchUserData(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleDeleteComment = async (postId, commentId) => {
		try {
			await deleteComment(postId, commentId);
			await fetchUserData(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleRate = async (postId, rating) => {
		try {
			await ratePost(postId, rating);
			await fetchUserData(pagination.page);
		} catch (err) {
			alert(err.message);
		}
	};

	const handleDelete = async (postId) => {
		try {
			await postApi.deletePost(postId);
			setPosts(posts.filter(p => p._id !== postId));
		} catch (err) {
			alert(err.message);
		}
	};

	if (!userId) {
		return (
			<div className="min-h-screen bg-gray-100 pt-24 flex items-center justify-center">
				<p className="text-gray-600">Loading...</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-100 pt-24">
			<div className="max-w-2xl mx-auto px-4 py-6">
				{/* Back Button */}
				<div className="mb-6">
				<Link href="/feeds" className="text-sm text-teal-600 hover:text-teal-700 font-medium">
					← Back to Feed

				{/* User Info Section */}
				{user && (
					<div className="bg-white rounded-lg shadow p-6 mb-6">
						<div className="flex items-center gap-4">
							<div className="w-16 h-16 rounded-full bg-blue-200 flex items-center justify-center text-3xl">
								👤
							</div>
							<div>
								<h1 className="text-2xl font-bold text-gray-900">
									{user.name || 'User'}
								</h1>
								<p className="text-gray-500 capitalize">
									{user.role} | {user.company || 'Company'}
								</p>
								{user.bio && (
									<p className="text-gray-600 mt-2">{user.bio}</p>
								)}
							</div>
						</div>
						<div className="mt-4 flex gap-6">
							<div className="text-center">
								<p className="text-2xl font-bold text-gray-900">
									{pagination.total}
								</p>
								<p className="text-gray-600 text-sm">Posts</p>
							</div>
						</div>
					</div>
				)}

				{/* Error Message */}
				{error && (
					<div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
						{error}
					</div>
				)}

				{/* Loading State */}
				{loading && posts.length === 0 && (
					<div className="text-center py-12">
						<p className="text-gray-600">Loading posts...</p>
					</div>
				)}

				{/* Empty State */}
				{!loading && posts.length === 0 && (
					<div className="text-center py-12 bg-white rounded-lg shadow">
						<p className="text-gray-600 text-lg">No posts yet.</p>
					</div>
				)}

				{/* Posts List */}
				<div>
					{posts.map(post => (
						<PostCard
							key={post._id}
							post={post}
							user={currentUser}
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
							onClick={() => fetchUserData(Math.max(1, pagination.page - 1))}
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
										onClick={() => fetchUserData(pageNum)}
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
							onClick={() => fetchUserData(Math.min(pagination.pages, pagination.page + 1))}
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
