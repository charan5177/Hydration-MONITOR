import ActivityLog from "../models/ActivityLog.js";
import DailyGoal from "../models/DailyGoal.js";
import HydrationLog from "../models/HydrationLog.js";
import WeatherSnapshot from "../models/WeatherSnapshot.js";
import { calculateHydrationGoal, generateReminder } from "../services/hydration.service.js";
import { fetchWeatherByCity } from "../services/weather.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const dateKey = () => new Date().toISOString().slice(0, 10);

export const addIntake = asyncHandler(async (req, res) => {
  const log = await HydrationLog.create({
    user: req.user._id,
    amountMl: req.body.amountMl,
    source: req.body.source || "manual",
    consumedAt: req.body.consumedAt || new Date()
  });
  res.status(201).json({ log });
});

export const today = asyncHandler(async (req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 1);

  const [logs, activities, latestWeather] = await Promise.all([
    HydrationLog.find({ user: req.user._id, consumedAt: { $gte: start, $lt: end } }).sort("consumedAt"),
    ActivityLog.find({ user: req.user._id, performedAt: { $gte: start, $lt: end } }),
    WeatherSnapshot.findOne({ user: req.user._id }).sort("-fetchedAt")
  ]);

  let weather = latestWeather;
  if (!weather) {
    weather = await WeatherSnapshot.create({ user: req.user._id, ...(await fetchWeatherByCity(req.user.profile.city, req.user.profile.countryCode)) });
  }

  const consumedMl = logs.reduce((sum, log) => sum + log.amountMl, 0);
  const goal = calculateHydrationGoal({ profile: req.user.profile, weather, activities, consumedMl });
  await DailyGoal.findOneAndUpdate({ user: req.user._id, date: dateKey() }, { ...goal, user: req.user._id, date: dateKey() }, { upsert: true });

  res.json({ logs, activities, weather, goal, reminder: generateReminder({ lastDrinkAt: logs.at(-1)?.consumedAt, goal, weather }) });
});

export const recommend = asyncHandler(async (req, res) => {
  const profile = { ...req.user.profile.toObject(), ...req.body.profile };
  const goal = calculateHydrationGoal({
    profile,
    weather: req.body.weather,
    activities: req.body.activities || [],
    consumedMl: req.body.consumedMl || 0
  });
  res.json({ goal });
});
