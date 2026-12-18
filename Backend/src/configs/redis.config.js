import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const redis = new Redis(redisUrl, {
  maxRetriesPerRequest: 1,
  enableReadyCheck: true,
  retryStrategy(times) {``
    // Cap reconnect delay at 5s so brief restarts recover without flooding logs
    return Math.min(times * 250, 5000);
  },
});

redis.on("connect", () => {
  console.log("Redis client connecting...");
});

redis.on("ready", () => {
  console.log("Redis client ready");
});

redis.on("error", (error) => {
  // Keep application alive and fall back to MongoDB when Redis is unavailable
  console.warn("Redis connection error (falling back to MongoDB):", error.message);
});

export default redis;
