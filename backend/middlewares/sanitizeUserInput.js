/**
 * Middleware: sanitizeUserInput
 * - Removes sensitive flags that must never be client-controlled
 * - Normalizes common fields (trim, lowercase email)
 * - Sanitizes profile and addresses structure
 */
module.exports = function sanitizeUserInput(req, res, next) {
    if (!req.body || typeof req.body !== 'object') return next();

    // Remove forbidden user-controlled fields at top-level if present
    const forbidden = [
        'isMobileVerified',
        'kycVerified',
        'status',
        'is_mobile_verified',
        'kyc_verified',
    ];
    for (const k of forbidden) {
        if (k in req.body) delete req.body[k];
    }

    // Normalize basic scalar fields
    if (req.body.name) req.body.name = String(req.body.name).trim();
    if (req.body.email)
        req.body.email = String(req.body.email).trim().toLowerCase();
    if (req.body.role)
        req.body.role = String(req.body.role).trim().toLowerCase();

    // Normalize profile sub-object
    if (req.body.profile && typeof req.body.profile === 'object') {
        const p = req.body.profile;
        if (p.phone) p.phone = String(p.phone).trim();
        if (p.dob) p.dob = String(p.dob).trim();
    }

    // Normalize addresses array (keep only reasonable fields)
    if (Array.isArray(req.body.addresses)) {
        req.body.addresses = req.body.addresses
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

    next();
};
