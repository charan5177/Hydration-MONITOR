import { Router } from "express";
import { createActivity, listActivities } from "../controllers/activity.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);
router.get("/", listActivities);
router.post("/", createActivity);

export default router;
