import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config();

const name = process.env.SEED_ADMIN_NAME || "Project Admin";
const email = process.env.SEED_ADMIN_EMAIL || "admin@smarthydration.local";
const password = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is required to seed admin");
}

await mongoose.connect(process.env.MONGODB_URI);

const existing = await User.findOne({ email });
if (existing) {
  existing.role = "admin";
  await existing.save();
  console.log(`Admin role confirmed for ${email}`);
} else {
  await User.create({
    name,
    email,
    password,
    role: "admin",
    isEmailVerified: true,
    profile: {
      age: 25,
      gender: "other",
      heightCm: 170,
      weightKg: 70,
      lifestyle: "active",
      city: "Hyderabad",
      countryCode: "IN"
    }
  });
  console.log(`Admin user created: ${email}`);
}

await mongoose.disconnect();
