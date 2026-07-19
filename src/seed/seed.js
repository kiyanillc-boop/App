// Run with: npm run seed
// Populates the database with the 15 starter products (from the original design),
// creates the admin account from .env, and adds one sample coupon.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const connectDB = require("../config/db");
const Product = require("../models/Product");
const User = require("../models/User");
const Coupon = require("../models/Coupon");
const Settings = require("../models/Settings");

async function seed() {
  await connectDB();

  // --- Products ---
  const productsPath = path.join(__dirname, "products.json");
  const products = JSON.parse(fs.readFileSync(productsPath, "utf8"));

  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products.`);

  // --- Admin user ---
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existing = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existing) {
      const passwordHash = await User.hashPassword(adminPassword);
      await User.create({ name: "Admin", email: adminEmail, passwordHash, role: "admin" });
      console.log(`Created admin account: ${adminEmail}`);
    } else {
      console.log(`Admin account already exists: ${adminEmail}`);
    }
  } else {
    console.log("No ADMIN_EMAIL/ADMIN_PASSWORD set in .env - skipping admin creation.");
  }

  // --- Sample coupon ---
  const existingCoupon = await Coupon.findOne({ code: "WELCOME10" });
  if (!existingCoupon) {
    await Coupon.create({ code: "WELCOME10", type: "percent", value: 10, active: true, minSubtotal: 0 });
    console.log("Created sample coupon: WELCOME10 (10% off)");
  }

  // --- Settings (matches original DEFAULT_SETTINGS) ---
  const settings = await Settings.getSingleton();
  settings.shippingFee = 2000;
  settings.freeShippingThreshold = 55000;
  settings.contactEmail = "hello@stylebyhumi.com";
  settings.contactAddress = "Shop 14, Dolmen Mall, Block 4, Clifton, Karachi, Sindh 75600, Pakistan";
  await settings.save();
  console.log("Settings initialized.");

  console.log("Seeding complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
