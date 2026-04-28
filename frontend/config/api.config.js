/**
 * API Configuration
 * Centralized API base URL and endpoints
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000";

export const API_CONFIG = {
	BASE_URL: API_BASE,
	ENDPOINTS: {
		// Auth
		AUTH_REGISTER: `${API_BASE}/api/auth/register`,
		AUTH_LOGIN: `${API_BASE}/api/auth/login`,
		AUTH_LOGOUT: `${API_BASE}/api/auth/logout`,
		AUTH_ME: `${API_BASE}/api/auth/me`,

		// Users
		USERS_LIST: `${API_BASE}/api/users`,
		USERS_GET: (id) => `${API_BASE}/api/users/${id}`,
		USERS_UPDATE_PROFILE: `${API_BASE}/api/users/me/profile`,

		// Products
		PRODUCTS_LIST: `${API_BASE}/api/products`,
		PRODUCTS_GET: (id) => `${API_BASE}/api/products/${id}`,
		PRODUCTS_CREATE: `${API_BASE}/api/products`,
		PRODUCTS_UPDATE: (id) => `${API_BASE}/api/products/${id}`,
		PRODUCTS_DELETE: (id) => `${API_BASE}/api/products/${id}`,

		// Admin
		ADMIN_USERS_LIST: `${API_BASE}/api/admin/users`,
		ADMIN_USER_ROLE: (id) => `${API_BASE}/api/admin/users/${id}/role`,
		ADMIN_USER_STATUS: (id) => `${API_BASE}/api/admin/users/${id}/status`,
		ADMIN_USER_DELETE: (id) => `${API_BASE}/api/admin/users/${id}`,
		ADMIN_STATS: `${API_BASE}/api/admin/stats`,

		// Uploads
		UPLOADS_PRESIGN: `${API_BASE}/api/uploads/presign`,

		// Squads
		SQUADS_CREATE: `${API_BASE}/api/squads`,
		SQUADS_MY: `${API_BASE}/api/squads/my`,
		SQUADS_STATUS: (id) => `${API_BASE}/api/squads/${id}/status`,
		SQUADS_JOIN: (id) => `${API_BASE}/api/squads/${id}/join`,
		SQUADS_CHECKOUT: (id) => `${API_BASE}/api/squads/${id}/checkout`,
	},
};

export default API_CONFIG;
