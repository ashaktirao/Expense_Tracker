import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import redis from "./configs/redis.config.js";
import errorHandler from "./middlewares/error.middleware.js";

const app = express();

// Trust the first reverse proxy (Render, Koyeb, Railway, Fly, Nginx) for secure cookies & client IP
app.set("trust proxy", 1);

// Support one or more comma-separated frontend origins and strip trailing slashes
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// Cross-origin resource sharing: allow configured frontend origins with cookies
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (health checks, curl, server-to-server)
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  }),
);

// Lightweight request logging (skips noisy /health probes)
app.use((req, res, next) => {
  if (req.path === "/health") return next();
  const start = Date.now();
  res.on("finish", () => {
    const durationMs = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`);
  });
  next();
});

// Limiting the json file size of request body
app.use(express.json({ limit: "16kb" }));

// Encoding the api url
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// Static directory for temporary upload staging
app.use(express.static("public"));

// For accessing the cookies of client browser
app.use(cookieParser());

// Health check endpoint for Docker and cloud load balancers
app.get("/health", (_, res) => {
  const mongoStates = ["disconnected", "connected", "connecting", "disconnecting"];
  const mongoState = mongoStates[mongoose.connection.readyState] || "unknown";
  const redisState = redis ? redis.status : "disabled";
  const isHealthy = mongoose.connection.readyState === 1;

  return res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "degraded",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    services: {
      mongodb: mongoState,
      redis: redisState,
    },
  });
});

// routes import
import userRouter from "./routes/user.route.js";
import categoryRouter from "./routes/category.route.js";
import expenseRouter from "./routes/expense.route.js";
import dashboardRouter from "./routes/dashboard.route.js";
import budgetRouter from "./routes/budget.route.js";

// routes declaration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/expenses", expenseRouter);
app.use("/api/v1/dashboard", dashboardRouter);
app.use("/api/v1/budgets", budgetRouter);

app.get("/", (_, res) => res.send("server running"));

app.use(errorHandler);

export default app;
