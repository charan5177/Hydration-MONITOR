import { Router } from "express";
import { addIntake, recommend, today } from "../controllers/hydration.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);
router.get("/today", today);
router.post("/intake", addIntake);
router.post("/recommend", recommend);

export default router;
