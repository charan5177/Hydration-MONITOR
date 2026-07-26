import WeatherSnapshot from "../models/WeatherSnapshot.js";
import { fetchWeatherByCity } from "../services/weather.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const currentWeather = asyncHandler(async (req, res) => {
  const weather = await fetchWeatherByCity(req.query.city || req.user.profile.city, req.query.countryCode || req.user.profile.countryCode);
  const snapshot = await WeatherSnapshot.create({ user: req.user._id, ...weather });
  res.json({ weather: snapshot });
});
