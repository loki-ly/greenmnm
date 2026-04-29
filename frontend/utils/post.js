/**
 * Post API Client Utility
 * - HTTP client functions for all post-related API calls
 */
const API_URL = 'http://localhost:3000/api';
const API_BASE = 'http://localhost:3000';

/**
 * Get the full image URL for a post picture
 * Handles both relative paths and absolute URLs
 */
export function getPostImageUrl(pictureUrl) {
	if (!pictureUrl) return null;
	// If it's already an absolute URL (starts with http), return as-is
	if (pictureUrl.startsWith('http')) return pictureUrl;
	// If it's a relative path, prepend the API base URL
	return `${API_BASE}${pictureUrl}`;
}

/**
 * Create a new post
 */
export async function createPost(formData) {
	const response = await fetch(`${API_URL}/posts`, {
		method: 'POST',
		credentials: 'include',
		body: formData,
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to create post');
	}

	return response.json();
}

/**
 * Get paginated feed
 */
export async function getFeed(page = 1, limit = 10) {
	const response = await fetch(
		`${API_URL}/posts/feed?page=${page}&limit=${limit}`,
		{
			credentials: 'include',
		}
	);

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to fetch feed');
	}

	return response.json();
}

/**
 * Get user's posts
 */
export async function getUserPosts(userId, page = 1, limit = 10) {
	const response = await fetch(
		`${API_URL}/posts/user/${userId}?page=${page}&limit=${limit}`,
		{
			credentials: 'include',
		}
	);

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to fetch user posts');
	}

	return response.json();
}

/**
 * Get single post
 */
export async function getPost(postId) {
	const response = await fetch(`${API_URL}/posts/${postId}`, {
		credentials: 'include',
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to fetch post');
	}

	return response.json();
}

/**
 * Update post
 */
export async function updatePost(postId, caption) {
	const response = await fetch(`${API_URL}/posts/${postId}`, {
		method: 'PUT',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ caption }),
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to update post');
	}

	return response.json();
}

/**
 * Delete post
 */
export async function deletePost(postId) {
	const response = await fetch(`${API_URL}/posts/${postId}`, {
		method: 'DELETE',
		credentials: 'include',
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to delete post');
	}

	return response.status === 204 ? { success: true } : response.json();
}

/**
 * Like a post
 */
export async function likePost(postId) {
	const response = await fetch(`${API_URL}/posts/${postId}/like`, {
		method: 'POST',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({}),
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to like post');
	}

	return response.json();
}

/**
 * Unlike a post
 */
export async function unlikePost(postId) {
	const response = await fetch(`${API_URL}/posts/${postId}/like`, {
		method: 'DELETE',
		credentials: 'include',
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to unlike post');
	}

	return response.json();
}

/**
 * Add comment to post
 */
export async function addComment(postId, text) {
	const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
		method: 'POST',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ text }),
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to add comment');
	}

	return response.json();
}

/**
 * Delete comment from post
 */
export async function deleteComment(postId, commentId) {
	const response = await fetch(`${API_URL}/posts/${postId}/comments/${commentId}`, {
		method: 'DELETE',
		credentials: 'include',
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to delete comment');
	}

	return response.status === 204 ? { success: true } : response.json();
}

/**
 * Rate a post
 */
export async function ratePost(postId, rating) {
	const response = await fetch(`${API_URL}/posts/${postId}/rate`, {
		method: 'POST',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ rating }),
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to rate post');
	}

	return response.json();
}

/**
 * Get post ratings
 */
export async function getRatings(postId) {
	const response = await fetch(`${API_URL}/posts/${postId}/ratings`, {
		credentials: 'include',
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to fetch ratings');
	}

	return response.json();
}
