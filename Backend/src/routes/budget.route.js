import { Router } from "express";
import verifyAccessToken, {
  requireVerified,
} from "../middlewares/auth.middleware.js";
import {
  validateReqBody,
  validateReqQuery,
} from "../middlewares/validation.middleware.js";
import {
  createBudgetBodySchema,
  updateBudgetBodySchema,
  getBudgetsQuerySchema,
  getBudgetHistoryQuerySchema,
  getBudgetByIdQuerySchema,
} from "../validations/budget.validation.js";
import {
  createBudget,
  getBudgets,
  getBudgetSummary,
  getBudgetHistory,
  getBudgetById,
  updateBudget,
  deleteBudget,
} from "../controllers/budget.controller.js";

const router = Router();

router.use(verifyAccessToken, requireVerified);

// Keep static routes ahead of /:id
router
  .route("/summary")
  .get(validateReqQuery(getBudgetsQuerySchema), getBudgetSummary);

router
  .route("/history")
  .get(validateReqQuery(getBudgetHistoryQuerySchema), getBudgetHistory);

router
  .route("/")
  .post(validateReqBody(createBudgetBodySchema), createBudget)
  .get(validateReqQuery(getBudgetsQuerySchema), getBudgets);

router
  .route("/:id")
  .get(validateReqQuery(getBudgetByIdQuerySchema), getBudgetById)
  .patch(validateReqBody(updateBudgetBodySchema), updateBudget)
  .delete(deleteBudget);

export default router;
