import * as z from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const optionalCategoryId = z.preprocess(
  (val) => (val === "" ? null : val),
  z
    .string()
    .regex(objectIdRegex, "Invalid category ID")
    .nullable()
    .optional(),
);

const createBudgetBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .max(80, "Budget name must be at most 80 characters")
      .optional()
      .default(""),
    type: z.enum(["overall", "category"], {
      message: "Budget type must be either overall or category",
    }),
    categoryId: optionalCategoryId,
    amount: z.coerce
      .number({ message: "Budget amount must be a valid number" })
      .finite("Budget amount must be a valid number")
      .min(0.01, "Budget amount must be greater than 0")
      .max(1000000000, "Budget amount is too large"),
    month: z.coerce
      .number({ message: "Month must be a valid number" })
      .int("Month must be a whole number")
      .min(1, "Month must be between 1 and 12")
      .max(12, "Month must be between 1 and 12"),
    year: z.coerce
      .number({ message: "Year must be a valid number" })
      .int("Year must be a whole number")
      .min(2000, "Year must be 2000 or later")
      .max(2100, "Year must be 2100 or earlier"),
    description: z
      .string()
      .trim()
      .max(500, "Description must be at most 500 characters")
      .optional()
      .default(""),
  })
  .superRefine((data, ctx) => {
    if (data.type === "category" && !data.categoryId) {
      ctx.addIssue({
        code: "custom",
        message: "Please select a category for a category budget",
        path: ["categoryId"],
      });
    }
    if (data.type === "overall" && data.categoryId) {
      ctx.addIssue({
        code: "custom",
        message: "Overall budgets cannot be assigned to a specific category",
        path: ["categoryId"],
      });
    }
  });

const updateBudgetBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .max(80, "Budget name must be at most 80 characters")
      .optional(),
    categoryId: optionalCategoryId,
    amount: z.coerce
      .number({ message: "Budget amount must be a valid number" })
      .finite("Budget amount must be a valid number")
      .min(0.01, "Budget amount must be greater than 0")
      .max(1000000000, "Budget amount is too large")
      .optional(),
    month: z.coerce
      .number({ message: "Month must be a valid number" })
      .int("Month must be a whole number")
      .min(1, "Month must be between 1 and 12")
      .max(12, "Month must be between 1 and 12")
      .optional(),
    year: z.coerce
      .number({ message: "Year must be a valid number" })
      .int("Year must be a whole number")
      .min(2000, "Year must be 2000 or later")
      .max(2100, "Year must be 2100 or earlier")
      .optional(),
    description: z
      .string()
      .trim()
      .max(500, "Description must be at most 500 characters")
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided for update",
  );

const getBudgetsQuerySchema = z.object({
  month: z.coerce
    .number()
    .int("Month must be a whole number")
    .min(1, "Month must be between 1 and 12")
    .max(12, "Month must be between 1 and 12")
    .optional(),
  year: z.coerce
    .number()
    .int("Year must be a whole number")
    .min(2000, "Year must be 2000 or later")
    .max(2100, "Year must be 2100 or earlier")
    .optional(),
  tz: z.string().max(64).optional(),
});

const getBudgetHistoryQuerySchema = z.object({
  months: z.coerce
    .number()
    .int("Months must be a whole number")
    .min(1, "Must request at least 1 month")
    .max(24, "Cannot request more than 24 months")
    .optional(),
  endMonth: z.coerce.number().int().min(1).max(12).optional(),
  endYear: z.coerce.number().int().min(2000).max(2100).optional(),
  tz: z.string().max(64).optional(),
});

const getBudgetByIdQuerySchema = z.object({
  tz: z.string().max(64).optional(),
});

export {
  createBudgetBodySchema,
  updateBudgetBodySchema,
  getBudgetsQuerySchema,
  getBudgetHistoryQuerySchema,
  getBudgetByIdQuerySchema,
};
