import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./configs/mongoDB.config.js";
import "./configs/cloudinary.config.js";
import redis from "./configs/redis.config.js";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 4000;
const HOST = "0.0.0.0";

// Validate critical startup env vars so misconfigured deployments fail fast with clear logs
const requiredEnvVars = [
  "MONGODB_URI",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);
if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}`,
  );
  process.exit(1);
}

if (!process.env.CLIENT_URL) {
  console.warn("CLIENT_URL is not set — browser CORS requests will be rejected");
}

let server;

connectDB()
  .then(() => {
    server = app.listen(PORT, HOST, () => {
      console.log(
        `Server listening on http://${HOST}:${PORT} (NODE_ENV=${process.env.NODE_ENV || "development"})`,
      );
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message || error);
    process.exit(1);
  });

// Graceful shutdown so Docker/cloud hosts can stop the container cleanly
const shutdown = async (signal) => {
  console.log(`${signal} received — shutting down gracefully...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (redis) {
      await redis.quit().catch(() => {});
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    console.log("Shutdown complete");
    process.exit(0);
  } catch (error) {
    console.error("Error during shutdown:", error.message || error);
    process.exit(1);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
