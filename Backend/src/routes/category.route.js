import { Router } from "express";
import verifyAccessToken, {
  requireVerified,
} from "../middlewares/auth.middleware.js";
import {
  getAllCategories,
  getCategory,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";
import { uploadCategoryIcon } from "../middlewares/multer.middleware.js";
import {validateReqBody} from "../middlewares/validation.middleware.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validations/category.validation.js";

const router = Router();

router
  .route("/")
  .get(verifyAccessToken, requireVerified, getAllCategories)
  .post(
    verifyAccessToken,
    requireVerified,
    uploadCategoryIcon.single("icon"),
    validateReqBody(createCategorySchema),
    addCategory,
  );

router
  .route("/:id")
  .get(verifyAccessToken, requireVerified, getCategory)
  .patch(
    verifyAccessToken,
    requireVerified,
    validateReqBody(updateCategorySchema),
    updateCategory,
  )
  .delete(verifyAccessToken, requireVerified, deleteCategory);

export default router;
