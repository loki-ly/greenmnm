/**
 * Admin controller
 * Handlers for admin-only operations like user management, role assignment, etc.
 */
const userService = require("../services/userService");
const productService = require("../services/productService");

/**
 * GET /api/admin/users
 * List all users with optional filtering (admin only)
 */
exports.listAllUsers = async (req, res, next) => {
	try {
		const { role, status } = req.query;
		let filter = {};

		if (role) filter.role = role;
		if (status) filter.status = status;

		// For now, just get all users - in production use pagination
		const users = await userService.getAll();
		const filtered = users.filter((u) => {
			if (role && u.role !== role) return false;
			if (status && u.status !== status) return false;
			return true;
		});

		res.json(filtered);
	} catch (err) {
		next(err);
	}
};

/**
 * PATCH /api/admin/users/:id/role
 * Update a user's role (admin only)
 */
exports.updateUserRole = async (req, res, next) => {
	try {
		const { role } = req.body;
		const validRoles = ["consumer", "investor", "designer", "admin"];

		if (!role || !validRoles.includes(role)) {
			return res.status(400).json({
				error: "Invalid role",
				validRoles: validRoles,
			});
		}

		// Prevent self-demotion from admin
		if (req.user.id === req.params.id && role !== "admin") {
			return res.status(403).json({
				error: "Cannot remove admin role from yourself",
			});
		}

		const user = await userService.getById(req.params.id);
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		// Update user role
		const updatedUser = await userService.updateRole(req.params.id, role);
		res.json({
			message: `User role updated to ${role}`,
			user: updatedUser,
		});
	} catch (err) {
		next(err);
	}
};

/**
 * PATCH /api/admin/users/:id/status
 * Update a user's account status (admin only)
 */
exports.updateUserStatus = async (req, res, next) => {
	try {
		const { status, kycVerified } = req.body;
		const validStatuses = ["active", "suspended", "inactive"];

		if (status && !validStatuses.includes(status)) {
			return res.status(400).json({
				error: "Invalid status",
				validStatuses: validStatuses,
			});
		}

		const user = await userService.getById(req.params.id);
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		const updateData = {};
		if (status) updateData.status = status;
		if (kycVerified !== undefined)
			updateData.kycVerified = Boolean(kycVerified);

		const updatedUser = await userService.update(req.params.id, updateData);
		res.json({
			message: "User status updated",
			user: updatedUser,
		});
	} catch (err) {
		next(err);
	}
};

/**
 * DELETE /api/admin/users/:id
 * Delete a user account (admin only)
 */
exports.deleteUser = async (req, res, next) => {
	try {
		// Prevent self-deletion
		if (req.user.id === req.params.id) {
			return res.status(403).json({
				error: "Cannot delete your own account",
			});
		}

		const user = await userService.getById(req.params.id);
		if (!user) {
			return res.status(404).json({ error: "User not found" });
		}

		// Soft or hard delete depending on requirements
		// For now, we'll do a hard delete - could change to soft delete
		await userService.delete(req.params.id);

		res.json({ message: "User deleted successfully" });
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/admin/stats
 * Get basic admin statistics (admin only)
 */
exports.getStats = async (req, res, next) => {
	try {
		const users = await userService.getAll();
		const products = await productService.getAll();

		const stats = {
			totalUsers: users.length,
			usersByRole: {
				consumer: users.filter((u) => u.role === "consumer").length,
				investor: users.filter((u) => u.role === "investor").length,
				designer: users.filter((u) => u.role === "designer").length,
				admin: users.filter((u) => u.role === "admin").length,
			},
			totalProducts: products.length,
			activeProducts: products.filter((p) => p.isActive).length,
		};

		res.json(stats);
	} catch (err) {
		next(err);
	}
};
