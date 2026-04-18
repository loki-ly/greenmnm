/**
 * Database connection and lightweight seeding helper
 * - Connects to MongoDB using `MONGODB_URI` or default local URI
 * - Seeds a couple of sample products and a demo user if none exist
 *
 * Note: Seeding logic is intentionally simple and safe to run on dev startup.
 */
const mongoose = require("mongoose");

module.exports = async function connectDB() {
  // Resolve URI and connect
  const uri = process.env.MONGODB_URI;
  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  // Avoid logging full URI (may contain credentials). Log a generic success.
  console.log("MongoDB connected");

  // Seed sample products if none exist (safe to run on startup)
  try {
    const productModule = require("../models/productModel");
    const Product = productModule.Model;
    if (Product) {
      const count = await Product.countDocuments();
      if (count === 0) {
        // Create minimal sample products for development convenience
        await Product.create([
          { name: "Sample Product A", price: 9.99 },
          { name: "Sample Product B", price: 19.99 },
        ]);
        console.log("Seeded sample products");
      }
    }
  } catch (err) {
    // Don't fail startup for seeding errors; log and continue
    console.warn("Product seeding skipped:", err && err.message);
  }

  // Seed a demo user if none exist (email: demo@example.com / password: demo123)
  try {
    const userModule = require("../models/userModel");
    const User = userModule.Model;
    if (User) {
      const demoEmail = "demo@example.com";
      const demoUser = await User.findOne({ email: demoEmail });
      const bcrypt = require("bcryptjs");
      if (!demoUser) {
        // Hash and create the demo user's password
        const passwordHash = await bcrypt.hash("demo123", 10);
        await User.create({
          name: "Demo User",
          email: demoEmail,
          passwordHash,
        });
        console.log("Seeded demo user (demo@example.com / demo123)");
      } else if (!demoUser.passwordHash) {
        // If a demo user exists but has no password hash, update it
        const passwordHash = await bcrypt.hash("demo123", 10);
        await User.updateOne({ email: demoEmail }, { $set: { passwordHash } });
        console.log("Updated demo user passwordHash");
      }
    }
  } catch (err) {
    console.warn("User seeding skipped:", err && err.message);
  }
};
