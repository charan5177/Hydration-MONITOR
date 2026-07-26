import { Router } from "express";
import { overview } from "../controllers/admin.controller.js";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/overview", protect, requireAdmin, overview);

export default router;
