/**
 * Role-based authorization middleware
 *
 * Usage:
 *   router.delete('/products/:id', authJwt, authorize('admin'), productController.delete);
 *   router.post('/products', authJwt, authorize(['admin', 'designer']), productController.create);
 *
 * Must be used AFTER authJwt middleware which attaches req.user
 */

module.exports = function authorize(...allowedRoles) {
	return (req, res, next) => {
		// authJwt should have already set req.user
		if (!req.user) {
			return res.status(401).json({ error: "Unauthorized - no user" });
		}

		// Flatten array of roles in case multiple arrays are passed
		const roles = allowedRoles.flat();
		const userRole = req.user.role;

		// Check if user's role is in the allowed list
		if (!roles.includes(userRole)) {
			return res.status(403).json({
				error: "Forbidden - insufficient permissions",
				requiredRoles: roles,
				userRole: userRole,
			});
		}

		// User has required role, proceed
		next();
	};
};
