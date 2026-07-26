import { Router } from "express";
import { currentWeather } from "../controllers/weather.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/current", protect, currentWeather);

export default router;
