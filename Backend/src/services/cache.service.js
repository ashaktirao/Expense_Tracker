import crypto from "node:crypto";
import redis from "../configs/redis.config.js";

const TTL = {
  AUTH_USER: 60 * 10, // 10 minutes
  CATEGORIES: 60 * 30, // 30 minutes
  DASHBOARD: 60 * 5, // 5 minutes
  DASHBOARD_VERSION: 60 * 60 * 24 * 7, // 7 days
  BUDGETS: 60 * 5, // 5 minutes
  BUDGET_VERSION: 60 * 60 * 24 * 7, // 7 days
};

const isRedisReady = () => Boolean(redis && redis.status === "ready");

const authUserKey = (userId) => `auth:user:${String(userId)}`;
const categoriesKey = (userId) => `categories:user:${String(userId)}`;
const dashboardVersionKey = (userId) => `dashboard:ver:${String(userId)}`;
const budgetVersionKey = (userId) => `budgets:ver:${String(userId)}`;

const hashParams = (params) => {
  const canonical = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
        acc[key] = params[key];
      }
      return acc;
    }, {});

  return crypto
    .createHash("sha256")
    .update(JSON.stringify(canonical))
    .digest("hex")
    .slice(0, 16);
};

const getJson = async (key) => {
  if (!isRedisReady()) return null;
  try {
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn(`Redis GET failed for ${key}:`, error.message);
    return null;
  }
};

const setJson = async (key, value, ttlSeconds) => {
  if (!isRedisReady()) return false;
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
    return true;
  } catch (error) {
    console.warn(`Redis SET failed for ${key}:`, error.message);
    return false;
  }
};

const delKeys = async (...keys) => {
  if (!isRedisReady() || keys.length === 0) return false;
  try {
    await redis.del(...keys);
    return true;
  } catch (error) {
    console.warn("Redis DEL failed:", error.message);
    return false;
  }
};

// ---------------------------------------------------------------------------
// Auth user cache
// ---------------------------------------------------------------------------

const getCachedAuthUser = (userId) => getJson(authUserKey(userId));

const setCachedAuthUser = (userId, user) =>
  setJson(authUserKey(userId), user, TTL.AUTH_USER);

const invalidateAuthUser = (userId) => delKeys(authUserKey(userId));

// ---------------------------------------------------------------------------
// Categories cache
// ---------------------------------------------------------------------------

const getCachedCategories = (userId) => getJson(categoriesKey(userId));

const setCachedCategories = (userId, categories) =>
  setJson(categoriesKey(userId), categories, TTL.CATEGORIES);

const invalidateUserCategories = (userId) => delKeys(categoriesKey(userId));

// ---------------------------------------------------------------------------
// Dashboard analytics cache (versioned per user for O(1) invalidation)
// ---------------------------------------------------------------------------

const getDashboardVersion = async (userId) => {
  if (!isRedisReady()) return "0";
  try {
    const ver = await redis.get(dashboardVersionKey(userId));
    return ver || "0";
  } catch (error) {
    console.warn("Redis dashboard version read failed:", error.message);
    return "0";
  }
};

const getDashboardCache = async (userId, queryParams) => {
  if (!isRedisReady()) return null;
  const ver = await getDashboardVersion(userId);
  const key = `dashboard:v${ver}:${String(userId)}:${hashParams(queryParams)}`;
  return getJson(key);
};

const setDashboardCache = async (userId, queryParams, data) => {
  if (!isRedisReady()) return false;
  const ver = await getDashboardVersion(userId);
  const key = `dashboard:v${ver}:${String(userId)}:${hashParams(queryParams)}`;
  return setJson(key, data, TTL.DASHBOARD);
};

const invalidateUserDashboard = async (userId) => {
  if (!isRedisReady()) return false;
  const verKey = dashboardVersionKey(userId);
  try {
    await redis.multi().incr(verKey).expire(verKey, TTL.DASHBOARD_VERSION).exec();
    return true;
  } catch (error) {
    console.warn("Redis dashboard invalidation failed:", error.message);
    return false;
  }
};

// ---------------------------------------------------------------------------
// Budget analytics cache (versioned per user for O(1) invalidation)
// ---------------------------------------------------------------------------

const getBudgetVersion = async (userId) => {
  if (!isRedisReady()) return "0";
  try {
    const ver = await redis.get(budgetVersionKey(userId));
    return ver || "0";
  } catch (error) {
    console.warn("Redis budget version read failed:", error.message);
    return "0";
  }
};

const getBudgetCache = async (userId, namespace, queryParams = {}) => {
  if (!isRedisReady()) return null;
  const ver = await getBudgetVersion(userId);
  const key = `budgets:v${ver}:${namespace}:${String(userId)}:${hashParams(queryParams)}`;
  return getJson(key);
};

const setBudgetCache = async (userId, namespace, queryParams = {}, data) => {
  if (!isRedisReady()) return false;
  const ver = await getBudgetVersion(userId);
  const key = `budgets:v${ver}:${namespace}:${String(userId)}:${hashParams(queryParams)}`;
  return setJson(key, data, TTL.BUDGETS);
};

const invalidateUserBudgets = async (userId) => {
  if (!isRedisReady()) return false;
  const verKey = budgetVersionKey(userId);
  try {
    await redis.multi().incr(verKey).expire(verKey, TTL.BUDGET_VERSION).exec();
    return true;
  } catch (error) {
    console.warn("Redis budget invalidation failed:", error.message);
    return false;
  }
};

const invalidateAllUserCache = (userId) =>
  delKeys(
    authUserKey(userId),
    categoriesKey(userId),
    dashboardVersionKey(userId),
    budgetVersionKey(userId),
  );

export {
  getCachedAuthUser,
  setCachedAuthUser,
  invalidateAuthUser,
  getCachedCategories,
  setCachedCategories,
  invalidateUserCategories,
  getDashboardCache,
  setDashboardCache,
  invalidateUserDashboard,
  getBudgetCache,
  setBudgetCache,
  invalidateUserBudgets,
  invalidateAllUserCache,
};
