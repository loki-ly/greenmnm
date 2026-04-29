/**
 * PostCard Component
 * - Displays a single post with picture, caption, likes, comments, ratings
 */
import { useState } from 'react';
import Link from 'next/link';
import { getPostImageUrl } from '../utils/post';

export default function PostCard({ post, user, onLike, onComment, onRate, onDelete }) {
	const [showComments, setShowComments] = useState(false);
	const [showRatings, setShowRatings] = useState(false);
	const [newComment, setNewComment] = useState('');
	const [loading, setLoading] = useState(false);

	const isAuthor = user && user.id === post.authorId;
	const userLiked = post.likes && post.likes.includes(user?.id);
	const userRating = post.ratings?.find(r => r.userId === user?.id);
	const canRate = user && ['investor', 'designer'].includes(user.role);

	const handleLike = async () => {
		setLoading(true);
		try {
			await onLike(post._id, !userLiked);
		} finally {
			setLoading(false);
		}
	};

	const handleAddComment = async () => {
		if (!newComment.trim()) return;
		setLoading(true);
		try {
			await onComment(post._id, newComment);
			setNewComment('');
		} finally {
			setLoading(false);
		}
	};

	const handleRate = async (rating) => {
		setLoading(true);
		try {
			await onRate(post._id, rating);
		} finally {
			setLoading(false);
		}
	};

	const handleDelete = async () => {
		if (window.confirm('Are you sure you want to delete this post?')) {
			setLoading(true);
			try {
				await onDelete(post._id);
			} finally {
				setLoading(false);
			}
		}
	};

	return (
		<div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
			{/* Post Header */}
			<div className="p-4 border-b border-gray-200 flex items-center justify-between">
				<div className="flex items-center gap-3">
					<div>
						<Link href={`/feeds/${post.authorId}`} className="font-semibold text-gray-900 hover:text-blue-600">
							{post.authorName}
						</Link>
						<p className="text-sm text-gray-500 capitalize">{post.authorRole}</p>
					</div>
				</div>
				<div className="text-xs text-gray-400">
					{new Date(post.createdAt).toLocaleDateString()}
				</div>
			</div>

			{/* Post Picture */}
			{post.pictureUrl && (
				<div className="w-full max-h-96 overflow-hidden bg-gray-200">
					<img
						src={getPostImageUrl(post.pictureUrl)}
						alt="Post"
						className="w-full h-full object-cover"
					/>
				</div>
			)}

			{/* Post Caption */}
			<div className="p-4">
				<p className="text-gray-900 whitespace-pre-wrap break-words">
					{post.caption}
				</p>
			</div>

			{/* Engagement Section */}
			<div className="px-4 py-2 border-t border-gray-200">
				<div className="flex items-center justify-between text-sm text-gray-600">
					<span>❤️ {post.likeCount || 0} Likes</span>
					<span>💬 {post.commentCount || 0} Comments</span>
					{post.ratingCount > 0 && (
						<span>⭐ {post.averageRating?.toFixed(1)} ({post.ratingCount})</span>
					)}
				</div>
			</div>

			{/* Action Buttons */}
			<div className="px-4 py-3 border-t border-gray-200 flex gap-2 flex-wrap">
				<button
					onClick={handleLike}
					disabled={loading}
					className={`flex-1 py-2 rounded text-center transition-colors ${
						userLiked
							? 'bg-red-100 text-red-600 hover:bg-red-200'
							: 'bg-gray-100 text-gray-600 hover:bg-gray-200'
					} disabled:opacity-50`}
				>
					{userLiked ? '❤️ Liked' : '🤍 Like'}
				</button>

				<button
					onClick={() => setShowComments(!showComments)}
					className="flex-1 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded text-center transition-colors"
				>
					💬 Comment
				</button>

				{canRate && (
					<button
						onClick={() => setShowRatings(!showRatings)}
						className={`flex-1 py-2 rounded text-center transition-colors ${
							userRating
								? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
								: 'bg-gray-100 text-gray-600 hover:bg-gray-200'
						}`}
					>
						⭐ Rate
					</button>
				)}

				{isAuthor && (
					<button
						onClick={handleDelete}
						disabled={loading}
						className="flex-1 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded text-center transition-colors disabled:opacity-50"
					>
						🗑️ Delete
					</button>
				)}
			</div>

			{/* Comments Section */}
			{showComments && (
				<div className="px-4 py-3 border-t border-gray-200">
					{/* Existing Comments */}
					{post.comments && post.comments.length > 0 && (
						<div className="mb-4 space-y-3 max-h-64 overflow-y-auto">
							{post.comments.map(comment => (
								<div key={comment._id} className="bg-gray-50 p-3 rounded">
									<div className="flex justify-between items-start">
										<div>
											<p className="font-semibold text-sm text-gray-900">
												{comment.userName}
											</p>
											<p className="text-xs text-gray-500 capitalize">
												{comment.userRole}
											</p>
										</div>
										<p className="text-xs text-gray-400">
											{new Date(comment.createdAt).toLocaleDateString()}
										</p>
									</div>
									<p className="text-sm text-gray-700 mt-2">{comment.text}</p>
								</div>
							))}
						</div>
					)}

					{/* Add Comment */}
					{user && (
						<div className="border-t border-gray-200 pt-3">
							<textarea
								value={newComment}
								onChange={e => setNewComment(e.target.value.slice(0, 500))}
								placeholder="Write a comment..."
								className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
								rows="2"
							/>
							<div className="flex justify-between items-center mt-2">
								<span className="text-xs text-gray-500">
									{newComment.length}/500
								</span>
								<button
									onClick={handleAddComment}
									disabled={loading || !newComment.trim()}
									className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 text-sm"
								>
									Post
								</button>
							</div>
						</div>
					)}
				</div>
			)}

			{/* Ratings Section */}
			{showRatings && canRate && (
				<div className="px-4 py-3 border-t border-gray-200">
					<p className="text-sm font-semibold mb-3">Rate this post</p>
					<div className="flex gap-2 mb-3">
						{[1, 2, 3, 4, 5].map(rating => (
							<button
								key={rating}
								onClick={() => handleRate(rating)}
								className={`text-2xl transition-transform hover:scale-110 ${
									userRating && userRating.rating >= rating
										? 'opacity-100'
										: 'opacity-50'
								}`}
							>
								{userRating && userRating.rating >= rating ? '★' : '☆'}
							</button>
						))}
					</div>
					{userRating && (
						<p className="text-sm text-gray-600">
							Your rating: {userRating.rating}/5
						</p>
					)}
				</div>
			)}
		</div>
	);
}
