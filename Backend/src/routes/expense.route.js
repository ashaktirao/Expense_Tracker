import { Router } from "express";
import {
  addExpense,
  getAllExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  deleteBulkExpenses,
  reassignCategory,
} from "../controllers/expense.controller.js";
import verifyAccessToken, {
  requireVerified,
} from "../middlewares/auth.middleware.js";
import {
  validateReqBody,
  validateReqQuery,
} from "../middlewares/validation.middleware.js";
import {
  addExpenseBodySchema,
  updateExpenseBodySchema,
  deleteBulkExpensesBodySchema,
  reassignCategoryBodySchema,
  getAllExpensesQuerySchema,
} from "../validations/expense.validation.js";

const router = Router();

router
  .route("/")
  .post(
    verifyAccessToken,
    requireVerified,
    validateReqBody(addExpenseBodySchema),
    addExpense,
  )
  .get(
    verifyAccessToken,
    requireVerified,
    validateReqQuery(getAllExpensesQuerySchema),
    getAllExpenses,
  );

router
  .route("/bulk")
  .delete(
    verifyAccessToken,
    requireVerified,
    validateReqBody(deleteBulkExpensesBodySchema),
    deleteBulkExpenses,
  );
router
  .route("/reassign-category")
  .patch(
    verifyAccessToken,
    requireVerified,
    validateReqBody(reassignCategoryBodySchema),
    reassignCategory,
  );

router
  .route("/:id")
  .get(verifyAccessToken, requireVerified, getExpense)
  .patch(
    verifyAccessToken,
    requireVerified,
    validateReqBody(updateExpenseBodySchema),
    updateExpense,
  )
  .delete(verifyAccessToken, requireVerified, deleteExpense);

export default router;
