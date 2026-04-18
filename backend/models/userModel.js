/**
 * User model
 * - Defines the user schema and exports a small helper surface used by services
 * - Fields:
 *   - `name` and `email` are required
 *   - `passwordHash` stores the bcrypt hash of the user's password
 *   - `role` is an enum used for authorization decisions ('consumer','investor','designer','admin')
 *   - `wallet_balance` and `kyc_verified` are simple account attributes
 */
const mongoose = require("mongoose");
const { Schema } = mongoose;

// Schema definition with helpful defaults for development
const userSchema = new Schema(
  {
    // Full name
    name: { type: String, required: true },
    // Unique email used for login
    email: { type: String, required: true, unique: true },
    // Hashed password (bcrypt)
    passwordHash: { type: String },
    // Role: limits what the user can do; 'admin' must be assigned explicitly
    role: {
      type: String,
      enum: ["consumer", "investor", "designer", "admin"],
      default: "consumer",
    },
    // Monetary balance used by wallet features
    wallet_balance: { type: Number, default: 0 },
    // KYC flag for compliance flows
    kyc_verified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Use existing compiled model when available (prevents OverwriteModelError in hot-reload)
const User = mongoose.models.User || mongoose.model("User", userSchema);

// Export a minimal helper surface for the app to use (services/controllers call these)
module.exports = {
  Model: User,
  findAll: async () => User.find().lean(),
  findById: async (id) => User.findById(id).lean(),
  create: async (data) => User.create(data),
};
