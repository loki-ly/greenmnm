/**
 * User controller - small HTTP handlers that delegate to `userService`
 */
const userService = require('../services/userService');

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
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        next(err);
    }
};

/**
 * PATCH /api/users/me/profile
 * Update current user's profile (protected)
 */
exports.updateProfile = async (req, res, next) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

        // Build an `allowed` object with only the fields users are permitted
        // to modify. Sensitive flags (kycVerified, status, etc.) are stripped
        // earlier by `sanitizeUserInput` middleware and are never trusted
        // directly from client input.
        const allowed = {};
        const { name, profile, addresses, investorProfile, designerProfile } =
            req.body;
        if (name) allowed.name = String(name).trim();
        if (profile && typeof profile === 'object') allowed.profile = profile;
        if (Array.isArray(addresses)) allowed.addresses = addresses;
        if (investorProfile && typeof investorProfile === 'object')
            allowed.investorProfile = investorProfile;
        if (designerProfile && typeof designerProfile === 'object')
            allowed.designerProfile = designerProfile;

        const updated = await userService.updateById(req.user.id, allowed);
        if (!updated) return res.status(404).json({ error: 'User not found' });
        res.json({
            id: updated._id,
            name: updated.name,
            email: updated.email,
            role: updated.role,
            profile: updated.profile,
            addresses: updated.addresses,
            investorProfile: updated.investorProfile,
            designerProfile: updated.designerProfile,
        });
    } catch (err) {
        next(err);
    }
};
