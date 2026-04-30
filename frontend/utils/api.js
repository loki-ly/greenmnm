/**
 * API Client Utilities
 * Helper functions for making API requests
 */

import { API_CONFIG } from "../config/api.config";

/**
 * Generic fetch wrapper with error handling
 */
export async function apiCall(url, options = {}) {
	try {
		const response = await fetch(url, {
			credentials: "include", // Include cookies for JWT auth
			headers: {
				"Content-Type": "application/json",
				...options.headers,
			},
			...options,
		});

		if (!response.ok) {
			const error = await response.json().catch(() => ({
				error: `HTTP ${response.status}`,
			}));
			let errorMessage = error.error || `Request failed with status ${response.status}`;
			
			// Include validation details if available
			if (error.details && Array.isArray(error.details)) {
				errorMessage = `${errorMessage}: ${error.details.join(", ")}`;
			}
			
			const enrichedError = new Error(errorMessage);
			enrichedError.status = response.status;
			enrichedError.payload = error;
			
			// Don't log 401 errors - these are expected for unauthenticated requests
			if (response.status !== 401) {
				console.error("API Error:", enrichedError);
			}
			
			throw enrichedError;
		}

		return await response.json();
	} catch (error) {
		// Only log if it's not already logged above (i.e., not an API error with 401)
		if (!error.status || error.status !== 401) {
			console.error("API Error:", error);
		}
		throw error;
	}
}

/**
 * GET request
 */
export function apiGet(url) {
	return apiCall(url, { method: "GET" });
}

/**
 * POST request
 */
export function apiPost(url, data, options = {}) {
	return apiCall(url, {
		method: "POST",
		body: JSON.stringify(data),
		...options,
	});
}

/**
 * PATCH request
 */
export function apiPatch(url, data, options = {}) {
	return apiCall(url, {
		method: "PATCH",
		body: JSON.stringify(data),
		...options,
	});
}

/**
 * PUT request
 */
export function apiPut(url, data, options = {}) {
	return apiCall(url, {
		method: "PUT",
		body: JSON.stringify(data),
		...options,
	});
}

/**
 * DELETE request
 */
export function apiDelete(url) {
	return apiCall(url, { method: "DELETE" });
}

/**
 * Auth API calls
 */
export const authApi = {
	register: (userData) =>
		apiPost(API_CONFIG.ENDPOINTS.AUTH_REGISTER, userData),
	login: (credentials) =>
		apiPost(API_CONFIG.ENDPOINTS.AUTH_LOGIN, credentials),
	logout: () => apiPost(API_CONFIG.ENDPOINTS.AUTH_LOGOUT, {}),
	me: () => apiGet(API_CONFIG.ENDPOINTS.AUTH_ME),
};

/**
 * User API calls
 */
export const userApi = {
	getAll: () => apiGet(API_CONFIG.ENDPOINTS.USERS_LIST),
	getById: (id) => apiGet(API_CONFIG.ENDPOINTS.USERS_GET(id)),
	updateProfile: (data) =>
		apiPatch(API_CONFIG.ENDPOINTS.USERS_UPDATE_PROFILE, data),
};

/**
 * Product API calls
 */
export const productApi = {
	getAll: () => apiGet(API_CONFIG.ENDPOINTS.PRODUCTS_LIST),
	getById: (id) => apiGet(API_CONFIG.ENDPOINTS.PRODUCTS_GET(id)),
	create: (data) => apiPost(API_CONFIG.ENDPOINTS.PRODUCTS_CREATE, data),
	update: (id, data) =>
		apiPut(API_CONFIG.ENDPOINTS.PRODUCTS_UPDATE(id), data),
	delete: (id) => apiDelete(API_CONFIG.ENDPOINTS.PRODUCTS_DELETE(id)),
};

/**
 * Admin API calls
 */
export const adminApi = {
	listUsers: (params) =>
		apiGet(
			`${API_CONFIG.ENDPOINTS.ADMIN_USERS_LIST}?${new URLSearchParams(params || {}).toString()}`,
		),
	updateUserRole: (id, role) =>
		apiPatch(API_CONFIG.ENDPOINTS.ADMIN_USER_ROLE(id), { role }),
	updateUserStatus: (id, status, kycVerified) =>
		apiPatch(API_CONFIG.ENDPOINTS.ADMIN_USER_STATUS(id), {
			status,
			kycVerified,
		}),
	deleteUser: (id) => apiDelete(API_CONFIG.ENDPOINTS.ADMIN_USER_DELETE(id)),
	getStats: () => apiGet(API_CONFIG.ENDPOINTS.ADMIN_STATS),
};

/**
 * Squad API calls
 */
export const squadApi = {
	create: (payload) => apiPost(API_CONFIG.ENDPOINTS.SQUADS_CREATE, payload),
	mySquads: () => apiGet(API_CONFIG.ENDPOINTS.SQUADS_MY),
	getStatus: (id) => apiGet(API_CONFIG.ENDPOINTS.SQUADS_STATUS(id)),
	join: (id) => apiPost(API_CONFIG.ENDPOINTS.SQUADS_JOIN(id), {}),
	checkout: (id, payload, idempotencyKey) =>
		apiPost(API_CONFIG.ENDPOINTS.SQUADS_CHECKOUT(id), payload, {
			headers: {
				"Idempotency-Key": idempotencyKey,
			},
		}),
};

export default {
	apiCall,
	apiGet,
	apiPost,
	apiPatch,
	apiPut,
	apiDelete,
	authApi,
	userApi,
	productApi,
	adminApi,
	squadApi,
};
