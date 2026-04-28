/**
 * Notification API Client Utility
 * - HTTP client functions for notification endpoints
 */
const API_URL = 'http://localhost:3000/api';

/**
 * Get user notifications
 */
export async function getNotifications(page = 1, limit = 20, read = null) {
	let url = `${API_URL}/notifications?page=${page}&limit=${limit}`;
	if (read !== null) {
		url += `&read=${read}`;
	}

	const response = await fetch(url, {
		credentials: 'include',
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to fetch notifications');
	}

	return response.json();
}

/**
 * Mark notification as read
 */
export async function markAsRead(notificationId) {
	const response = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
		method: 'PUT',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
	});

	if (!response.ok) {
		const data = await response.json();
		throw new Error(data.error || 'Failed to mark notification as read');
	}

	return response.json();
}

/**
 * Get unread notification count
 */
export async function getUnreadCount() {
	const response = await fetch(`${API_URL}/notifications/unread/count`, {
		credentials: 'include',
	});

	if (!response.ok) {
		const data = await response.json();
		// Include status code in error message for better error handling
		const error = new Error(data.error || 'Failed to fetch unread count');
		error.status = response.status;
		throw error;
	}

	return response.json();
}
