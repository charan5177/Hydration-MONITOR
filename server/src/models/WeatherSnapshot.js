import mongoose from "mongoose";

const weatherSnapshotSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    city: { type: String, required: true },
    countryCode: String,
    temperatureC: Number,
    humidity: Number,
    condition: String,
    heatIntensity: { type: String, enum: ["low", "moderate", "high", "extreme"], default: "moderate" },
    fetchedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("WeatherSnapshot", weatherSnapshotSchema);
