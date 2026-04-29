/**
 * usePost Hook
 * - Manages post-related state and API calls
 * - Handles feed, likes, comments, ratings
 */
import { useState, useEffect, useCallback } from 'react';
import * as postApi from '../utils/post';
import * as notificationApi from '../utils/notification';

/**
 * useFeed - Manage feed state and pagination
 */
export function useFeed(initialPage = 1) {
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [pagination, setPagination] = useState({
		page: initialPage,
		limit: 10,
		total: 0,
		pages: 0,
	});

	const fetchFeed = useCallback(async (page = initialPage) => {
		setLoading(true);
		setError(null);
		try {
			const data = await postApi.getFeed(page, pagination.limit);
			setPosts(data.posts);
			setPagination(data.pagination);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, [initialPage, pagination.limit]);

	useEffect(() => {
		fetchFeed();
	}, []);

	return {
		posts,
		loading,
		error,
		pagination,
		fetchFeed,
		addPost: (post) => setPosts([post, ...posts]),
		updatePost: (postId, updatedPost) => {
			setPosts(posts.map(p => (p._id === postId ? updatedPost : p)));
		},
		removePost: (postId) => {
			setPosts(posts.filter(p => p._id !== postId));
		},
	};
}

/**
 * useCreatePost - Handle post creation
 */
export function useCreatePost() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const createPost = useCallback(async (formData) => {
		setLoading(true);
		setError(null);
		try {
			const data = await postApi.createPost(formData);
			return data.post;
		} catch (err) {
			setError(err.message);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	return { createPost, loading, error };
}

/**
 * useLikePost - Handle like/unlike
 */
export function useLikePost() {
	const [loading, setLoading] = useState(false);

	const toggleLike = useCallback(async (postId, isLiked) => {
		setLoading(true);
		try {
			if (isLiked) {
				return await postApi.likePost(postId);
			} else {
				return await postApi.unlikePost(postId);
			}
		} finally {
			setLoading(false);
		}
	}, []);

	return { toggleLike, loading };
}

/**
 * useAddComment - Handle comment operations
 */
export function useAddComment() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const addComment = useCallback(async (postId, text) => {
		setLoading(true);
		setError(null);
		try {
			const data = await postApi.addComment(postId, text);
			return data;
		} catch (err) {
			setError(err.message);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const deleteComment = useCallback(async (postId, commentId) => {
		setLoading(true);
		setError(null);
		try {
			await postApi.deleteComment(postId, commentId);
		} catch (err) {
			setError(err.message);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	return { addComment, deleteComment, loading, error };
}

/**
 * useRatePost - Handle rating operations
 */
export function useRatePost() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const ratePost = useCallback(async (postId, rating) => {
		setLoading(true);
		setError(null);
		try {
			const data = await postApi.ratePost(postId, rating);
			return data;
		} catch (err) {
			setError(err.message);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	return { ratePost, loading, error };
}

/**
 * useNotifications - Handle notification state
 */
export function useNotifications(enabled = true) {
	const [notifications, setNotifications] = useState([]);
	const [unreadCount, setUnreadCount] = useState(0);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchNotifications = useCallback(async (page = 1) => {
		setLoading(true);
		setError(null);
		try {
			const data = await notificationApi.getNotifications(page);
			setNotifications(data.notifications);
			setUnreadCount(data.unreadCount);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, []);

	const fetchUnreadCount = useCallback(async () => {
		try {
			const data = await notificationApi.getUnreadCount();
			setUnreadCount(data.unreadCount);
		} catch (err) {
			// Silently handle 401 Unauthorized (user is logged out)
			if (err.status === 401) {
				setUnreadCount(0);
				return;
			}
			console.error('Failed to fetch unread count:', err);
		}
	}, []);

	const markAsRead = useCallback(async (notificationId) => {
		try {
			await notificationApi.markAsRead(notificationId);
			setNotifications(
				notifications.map(n =>
					n._id === notificationId ? { ...n, read: true } : n
				)
			);
			setUnreadCount(Math.max(0, unreadCount - 1));
		} catch (err) {
			console.error('Failed to mark notification as read:', err);
		}
	}, [notifications, unreadCount]);

	useEffect(() => {
		if (!enabled) return;
		
		fetchUnreadCount();
		// Refresh unread count every 30 seconds
		const interval = setInterval(fetchUnreadCount, 30000);
		return () => clearInterval(interval);
	}, [fetchUnreadCount, enabled]);

	return {
		notifications,
		unreadCount,
		loading,
		error,
		fetchNotifications,
		markAsRead,
	};
}
