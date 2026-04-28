/**
 * Authentication Utilities
 * Helper functions for auth operations and token management
 */

/**
 * Check if user is authenticated by attempting to fetch current user
 */
export async function isAuthenticated() {
	try {
		const response = await fetch("http://localhost:3000/api/auth/me", {
			credentials: "include",
		});
		return response.ok;
	} catch (err) {
		return false;
	}
}

/**
 * Get current user info
 */
export async function getCurrentUser() {
	try {
		const response = await fetch("http://localhost:3000/api/auth/me", {
			credentials: "include",
		});
		if (!response.ok) return null;
		return await response.json();
	} catch (err) {
		console.error("Error fetching current user:", err);
		return null;
	}
}

/**
 * Check if user has specific role
 */
export async function hasRole(requiredRole) {
	try {
		const user = await getCurrentUser();
		if (!user) return false;

		const userRole = user.role || user.user?.role;
		if (typeof requiredRole === "string") {
			return userRole === requiredRole;
		}
		// If requiredRole is an array, check if user role is in the array
		return Array.isArray(requiredRole) && requiredRole.includes(userRole);
	} catch (err) {
		return false;
	}
}

/**
 * Format user role for display
 */
export function formatRole(role) {
	if (!role) return "User";
	return role
		.split("_")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

/**
 * Format user status for display
 */
export function formatStatus(status) {
	const statusMap = {
		active: "✓ Active",
		pending: "⏳ Pending",
		rejected: "✗ Rejected",
		suspended: "⛔ Suspended",
	};
	return statusMap[status] || status;
}

/**
 * Logout user
 */
export async function logout() {
	try {
		await fetch("http://localhost:3000/api/auth/logout", {
			method: "POST",
			credentials: "include",
		});
		// Clear any local storage if used
		if (typeof window !== "undefined") {
			localStorage.removeItem("user");
		}
		return true;
	} catch (err) {
		console.error("Logout error:", err);
		return false;
	}
}

export default {
	isAuthenticated,
	getCurrentUser,
	hasRole,
	formatRole,
	formatStatus,
	logout,
};
