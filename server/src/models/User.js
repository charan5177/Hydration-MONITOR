import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    age: { type: Number, min: 1, max: 120, default: 21 },
    gender: { type: String, enum: ["male", "female", "other"], default: "other" },
    heightCm: { type: Number, min: 50, max: 260, default: 170 },
    weightKg: { type: Number, min: 15, max: 300, default: 70 },
    lifestyle: { type: String, enum: ["sedentary", "moderate", "active", "athlete"], default: "moderate" },
    city: { type: String, default: "Hyderabad" },
    countryCode: { type: String, default: "IN" }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isEmailVerified: { type: Boolean, default: false },
    profile: { type: profileSchema, default: () => ({}) },
    streak: { type: Number, default: 0 },
    badges: [{ type: String }]
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("User", userSchema);
