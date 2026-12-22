import * as z from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const budgetFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .max(80, "Budget name must be at most 80 characters")
      .optional()
      .default(""),
    type: z.enum(["overall", "category"], {
      message: "Please choose a budget type",
    }),
    categoryId: z.string().optional().default(""),
    amount: z.coerce
      .number({ message: "Enter a valid budget amount" })
      .finite("Enter a valid budget amount")
      .min(0.01, "Budget amount must be greater than ₹0")
      .max(1000000000, "Budget amount is too large"),
    month: z.coerce
      .number({ message: "Select a valid month" })
      .int("Month must be a whole number")
      .min(1, "Month must be between 1 and 12")
      .max(12, "Month must be between 1 and 12"),
    year: z.coerce
      .number({ message: "Select a valid year" })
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
    if (data.type === "category") {
      if (!data.categoryId) {
        ctx.addIssue({
          code: "custom",
          message: "Please select a category",
          path: ["categoryId"],
        });
      } else if (!objectIdRegex.test(data.categoryId)) {
        ctx.addIssue({
          code: "custom",
          message: "Invalid category selected",
          path: ["categoryId"],
        });
      }
    }
  });

export { budgetFormSchema };
