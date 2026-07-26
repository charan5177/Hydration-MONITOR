import ActivityLog from "../models/ActivityLog.js";
import DailyGoal from "../models/DailyGoal.js";
import HydrationLog from "../models/HydrationLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const overview = asyncHandler(async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const [hydration, activities, goals] = await Promise.all([
    HydrationLog.aggregate([
      { $match: { user: req.user._id, consumedAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$consumedAt" } }, totalMl: { $sum: "$amountMl" } } },
      { $sort: { _id: 1 } }
    ]),
    ActivityLog.aggregate([
      { $match: { user: req.user._id, performedAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$performedAt" } }, steps: { $sum: "$steps" }, calories: { $sum: "$caloriesBurned" } } },
      { $sort: { _id: 1 } }
    ]),
    DailyGoal.find({ user: req.user._id }).sort("-date").limit(30)
  ]);
  res.json({ hydration, activities, goals });
});
