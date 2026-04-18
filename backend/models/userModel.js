/**
 * User model
 * - Defines the user schema and exports a small helper surface used by services
 * - Fields:
 *   - `name` and `email` are required
 *   - `passwordHash` stores the bcrypt hash of the user's password
 *   - `role` is an enum used for authorization decisions ('consumer','investor','designer','admin')
 *   - `wallet_balance` and `kyc_verified` are simple account attributes
 */
const mongoose = require('mongoose');
const { Schema } = mongoose;

// Sub-schemas
const AddressSchema = new Schema(
    {
        street: { type: String },
        city: { type: String },
        state: { type: String },
        zip: { type: String },
        country: { type: String },
    },
    { _id: false },
);

const ProfileSchema = new Schema(
    {
        phone: { type: String },
        dob: { type: Date },
    },
    { _id: false },
);

// Main user schema (timestamps managed by Mongoose)
const UserSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        // Store the password hash but keep it excluded from query results by
        // default (`select: false`). Explicit queries can request it when
        // needed (e.g. during authentication) using `.select('+passwordHash')`.
        passwordHash: { type: String, required: true, select: false },
        role: {
            type: String,
            enum: ['consumer', 'investor', 'designer', 'admin'],
            required: true,
        },
        isMobileVerified: { type: Boolean, default: false },
        kycVerified: { type: Boolean, default: false },
        status: {
            type: String,
            enum: ['pending', 'active', 'rejected'],
            default: 'pending',
        },
        profile: { type: ProfileSchema, default: {} },
        addresses: { type: [AddressSchema], default: [] },
    },
    { timestamps: true },
);

// Indexes
UserSchema.index({ email: 1 }, { unique: true });

// Use existing compiled model when available
const User = mongoose.models.User || mongoose.model('User', UserSchema);

module.exports = {
    Model: User,
    findAll: async () => User.find().lean(),
    findById: async (id) => User.findById(id).lean(),
    create: async (data) => User.create(data),
    updateById: async (id, data) => {
        // Update user and return the fresh document. We explicitly exclude
        // `passwordHash` from the returned object to avoid accidental leaks.
        const updated = await User.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true },
        )
            .select('-passwordHash')
            .lean();
        return updated;
    },
};
