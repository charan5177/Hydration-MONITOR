import ActivityLog from "../models/ActivityLog.js";
import HydrationLog from "../models/HydrationLog.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const overview = asyncHandler(async (_req, res) => {
  const [users, hydrationLogs, activityLogs, latestUsers] = await Promise.all([
    User.countDocuments(),
    HydrationLog.countDocuments(),
    ActivityLog.countDocuments(),
    User.find().sort("-createdAt").limit(10).select("name email role streak createdAt")
  ]);
  res.json({ users, hydrationLogs, activityLogs, latestUsers });
});
