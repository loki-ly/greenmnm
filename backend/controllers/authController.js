/**
 * Authentication controller
 * - Handles registration, login, logout and retrieving the current user
 * - Uses bcrypt for password hashing and JWT for stateless sessions
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModule = require('../models/userModel');
const User = UserModule.Model;

// Secrets and token lifetime are configurable via environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'replace_this_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Sign a JWT for a user
 * @param {Object} user - Mongoose user document
 * @returns {String} JWT
 */
function signToken(user) {
    // Include role so clients and middlewares can make authorization decisions
    return jwt.sign(
        { id: user._id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        {
            expiresIn: JWT_EXPIRES_IN,
        },
    );
}

/**
 * POST /api/auth/register
 * Register a new user. `role` may be provided but admins cannot self-register.
 */
exports.register = async (req, res, next) => {
    try {
        const {
            name,
            email,
            password,
            role,
            profile: profileIn,
            addresses: addressesIn,
        } = req.body;
        // Normalize email early to ensure uniqueness checks are consistent
        // and to avoid duplicate accounts due to variations in case/whitespace.
        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();
        if (!email || !password || !name)
            return res
                .status(400)
                .json({ error: 'name, email and password required' });

        if (!normalizedEmail)
            return res.status(400).json({ error: 'email is required' });

        const existing = await User.findOne({ email: normalizedEmail });
        if (existing)
            return res.status(409).json({ error: 'User already exists' });

        // Allowed roles for self-registration
        const allowedRoles = ['consumer', 'investor', 'designer'];
        let roleToSave = 'consumer';
        if (role) {
            const r = String(role).toLowerCase();
            if (!allowedRoles.includes(r)) {
                // Disallow admin registration via public endpoint
                return res
                    .status(400)
                    .json({ error: 'Invalid role; cannot register as admin' });
            }
            roleToSave = r;
        }

        // Sanitize profile input
        const profile = {};
        if (profileIn && typeof profileIn === 'object') {
            if (profileIn.phone) profile.phone = String(profileIn.phone).trim();
            if (profileIn.dob) {
                const d = new Date(profileIn.dob);
                if (!Number.isNaN(d.getTime())) profile.dob = d;
            }
        }

        // Sanitize addresses array (accept first address only for now)
        let addresses = [];
        if (Array.isArray(addressesIn)) {
            addresses = addressesIn
                .map((a) => {
                    if (!a || typeof a !== 'object') return null;
                    const addr = {};
                    if (a.street) addr.street = String(a.street).trim();
                    if (a.city) addr.city = String(a.city).trim();
                    if (a.state) addr.state = String(a.state).trim();
                    if (a.zip) addr.zip = String(a.zip).trim();
                    if (a.country) addr.country = String(a.country).trim();
                    return Object.keys(addr).length ? addr : null;
                })
                .filter(Boolean);
        }

        // Hash password and create user
        const passwordHash = await bcrypt.hash(password, 10);
        const userData = {
            name,
            email: normalizedEmail,
            passwordHash,
            role: roleToSave,
        };
        if (Object.keys(profile).length) userData.profile = profile;
        if (addresses.length) userData.addresses = addresses;

        const user = await User.create(userData);

        // Issue cookie token for convenience in browser-based clients
        const token = signToken(user);
        res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

        // Return basic user info (do not return passwordHash)
        res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } catch (err) {
        next(err);
    }
};

/**
 * POST /api/auth/login
 * Authenticate with email + password, set cookie and return user info
 */
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            return res
                .status(400)
                .json({ error: 'email and password required' });

        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();
        if (!normalizedEmail)
            return res.status(400).json({ error: 'email is required' });

        // Retrieve the user including the password hash for authentication.
        // Note: the schema sets `passwordHash.select = false` by default so
        // it won't be returned in normal queries — here we explicitly request it.
        const user = await User.findOne({ email: normalizedEmail }).select(
            '+passwordHash',
        );
        if (!user)
            return res.status(401).json({ error: 'Invalid credentials' });

        // Compare supplied password with stored bcrypt hash
        const ok = await bcrypt.compare(password, user.passwordHash || '');
        if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

        const token = signToken(user);
        res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
        res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } catch (err) {
        next(err);
    }
};

/**
 * POST /api/auth/logout
 * Clears the auth cookie
 */
exports.logout = async (req, res, next) => {
    try {
        res.clearCookie('token');
        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
};

/**
 * GET /api/auth/me
 * Returns the current authenticated user (req.user is set by authJwt middleware)
 */
exports.me = async (req, res, next) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const user = await User.findById(req.user.id).lean();
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } catch (err) {
        next(err);
    }
};
