import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["walking", "running", "cycling", "gym", "sports", "other"], required: true },
    durationMinutes: { type: Number, default: 0, min: 0 },
    steps: { type: Number, default: 0, min: 0 },
    caloriesBurned: { type: Number, default: 0, min: 0 },
    intensity: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    performedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("ActivityLog", activityLogSchema);
