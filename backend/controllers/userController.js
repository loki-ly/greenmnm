/**
 * User controller - small HTTP handlers that delegate to `userService`
 */
const userService = require("../services/userService");

/**
 * GET /api/users
 * Returns a list of users (lean objects)
 */
exports.listUsers = async (req, res, next) => {
	try {
		const users = await userService.getAll();
		res.json(users);
	} catch (err) {
		next(err);
	}
};

/**
 * GET /api/users/:id
 * Return a single user by id or 404 if not found
 */
exports.getUser = async (req, res, next) => {
	try {
		const user = await userService.getById(req.params.id);
		if (!user) return res.status(404).json({ error: "User not found" });
		res.json(user);
	} catch (err) {
		next(err);
	}
};
