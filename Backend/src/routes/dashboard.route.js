import { Router } from "express";
import verifyAccessToken, {
  requireVerified,
} from "../middlewares/auth.middleware.js";
import { validateReqQuery } from "../middlewares/validation.middleware.js";
import { dashboardQuerySchema } from "../validations/dashboard.validation.js";
import { getDashboardAnalytics } from "../controllers/dashboard.controller.js";

const router = Router();

router
  .route("/")
  .get(
    verifyAccessToken,
    requireVerified,
    validateReqQuery(dashboardQuerySchema),
    getDashboardAnalytics,
  );

export default router;
