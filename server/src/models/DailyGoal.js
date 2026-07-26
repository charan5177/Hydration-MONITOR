import mongoose from "mongoose";

const dailyGoalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true },
    baseMl: Number,
    activityBonusMl: Number,
    weatherBonusMl: Number,
    finalGoalMl: Number,
    consumedMl: Number,
    hydrationScore: Number,
    riskLevel: { type: String, enum: ["low", "moderate", "high"], default: "low" },
    explanation: [String]
  },
  { timestamps: true }
);

dailyGoalSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model("DailyGoal", dailyGoalSchema);
