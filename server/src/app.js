import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDatabaseConnected } from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import hydrationRoutes from "./routes/hydration.routes.js";
import activityRoutes from "./routes/activity.routes.js";
import weatherRoutes from "./routes/weather.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { errorHandler, notFound } from "./middleware/error.middleware.js";

const app = express();
const __dirname = dirname(fileURLToPath(import.meta.url));
const clientDist = join(__dirname, "../..", "client", "dist");

app.use(helmet());
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173,http://127.0.0.1:5002")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    let hostname = "";
    try {
      hostname = origin ? new URL(origin).hostname : "";
    } catch {
      hostname = "";
    }

    if (!origin || allowedOrigins.includes(origin) || /\.vercel\.app$/.test(hostname)) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "smart-hydration-api",
    database: isDatabaseConnected() ? "connected" : "disconnected"
  });
});

app.use("/api", (_req, res, next) => {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      message: "Database is not connected. Start MongoDB locally or configure MongoDB Atlas on deployment."
    });
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/hydration", hydrationRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin", adminRoutes);

if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/.*/, (_req, res) => {
    res.sendFile(join(clientDist, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
