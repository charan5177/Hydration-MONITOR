import ActivityLog from "../models/ActivityLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createActivity = asyncHandler(async (req, res) => {
  const activity = await ActivityLog.create({ user: req.user._id, ...req.body });
  res.status(201).json({ activity });
});

export const listActivities = asyncHandler(async (req, res) => {
  const activities = await ActivityLog.find({ user: req.user._id }).sort("-performedAt").limit(100);
  res.json({ activities });
});
