import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { profile: { ...req.user.profile.toObject(), ...req.body.profile }, name: req.body.name || req.user.name } },
    { new: true }
  ).select("-password");
  res.json({ user });
});
