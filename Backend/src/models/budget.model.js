import mongoose, { Schema } from "mongoose";

const budgetSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    type: {
      type: String,
      enum: ["overall", "category"],
      required: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  { timestamps: true },
);

// Keep type and categoryId strictly consistent
budgetSchema.pre("validate", function () {
  if (this.type === "overall") {
    this.categoryId = null;
  } else if (this.type === "category" && !this.categoryId) {
    this.invalidate("categoryId", "Category is required for category budgets");
  }
});

// Fast monthly lookup index
budgetSchema.index({ userId: 1, year: 1, month: 1 });

// One overall budget per user per month/year
budgetSchema.index(
  { userId: 1, year: 1, month: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { type: "overall" },
  },
);

// One category budget per category per user per month/year
budgetSchema.index(
  { userId: 1, year: 1, month: 1, categoryId: 1 },
  {
    unique: true,
    partialFilterExpression: { type: "category" },
  },
);

const Budget = mongoose.model("Budget", budgetSchema);

export default Budget;
