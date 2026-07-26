import mongoose from "mongoose";

const hydrationLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amountMl: { type: Number, required: true, min: 1, max: 5000 },
    source: { type: String, enum: ["quick_add", "manual", "reminder"], default: "manual" },
    consumedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("HydrationLog", hydrationLogSchema);
