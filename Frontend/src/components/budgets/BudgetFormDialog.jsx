import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, Wallet } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import SelectOptions from "@/components/customUI/SelectOptions.jsx";
import { budgetFormSchema } from "@/validations/budget.validation.js";
import {
  useCreateBudget,
  useUpdateBudget,
} from "@/hooks/useBudgets.js";
import {
  MONTH_OPTIONS,
  getYearOptions,
} from "./budgetUtils.js";

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs text-destructive" role="alert">
      {message}
    </p>
  );
}

function buildInitialState({
  budget,
  defaultType,
  defaultMonth,
  defaultYear,
}) {
  if (budget) {
    return {
      name: budget.name || "",
      type: budget.type,
      categoryId: budget.categoryId || "",
      amount: String(budget.amount ?? ""),
      month: String(budget.month),
      year: String(budget.year),
      description: budget.description || "",
    };
  }
  return {
    name: "",
    type: defaultType || "overall",
    categoryId: "",
    amount: "",
    month: String(defaultMonth),
    year: String(defaultYear),
    description: "",
  };
}

function BudgetFormDialog({
  open,
  onOpenChange,
  budget = null,
  defaultType = "overall",
  defaultMonth,
  defaultYear,
  categories = [],
  existingOverall = false,
  existingCategoryIds = [],
}) {
  const isEditMode = Boolean(budget);
  const [form, setForm] = useState(() =>
    buildInitialState({ budget, defaultType, defaultMonth, defaultYear }),
  );
  const [errors, setErrors] = useState({});

  const createMutation = useCreateBudget();
  const updateMutation = useUpdateBudget();
  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (open) {
      setForm(
        buildInitialState({ budget, defaultType, defaultMonth, defaultYear }),
      );
      setErrors({});
    }
  }, [open, budget, defaultType, defaultMonth, defaultYear]);

  const monthNum = Number(form.month);
  const yearNum = Number(form.year);
  const isSameAsActivePeriod =
    monthNum === Number(defaultMonth) && yearNum === Number(defaultYear);

  const monthItems = useMemo(
    () =>
      MONTH_OPTIONS.map((m) => ({
        label: m.label,
        value: String(m.value),
      })),
    [],
  );

  const yearItems = useMemo(
    () => getYearOptions(Number(defaultYear) || new Date().getFullYear()),
    [defaultYear],
  );

  const categoryItems = useMemo(
    () =>
      categories.map((cat) => {
        const isTaken =
          isSameAsActivePeriod &&
          existingCategoryIds.includes(cat._id) &&
          cat._id !== budget?.categoryId;
        return {
          label: isTaken ? `${cat.name} (budget exists)` : cat.name,
          value: cat._id,
        };
      }),
    [categories, existingCategoryIds, isSameAsActivePeriod, budget?.categoryId],
  );

  const overallAlreadyExistsWarning =
    !isEditMode &&
    form.type === "overall" &&
    isSameAsActivePeriod &&
    existingOverall;

  const selectedCategoryTaken =
    form.type === "category" &&
    Boolean(form.categoryId) &&
    isSameAsActivePeriod &&
    existingCategoryIds.includes(form.categoryId) &&
    form.categoryId !== budget?.categoryId;

  function setField(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "type" && value === "overall" ? { categoryId: "" } : {}),
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const result = budgetFormSchema.safeParse(form);
    if (!result.success) {
      const nextErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] || "form";
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    if (overallAlreadyExistsWarning) {
      setErrors({
        type: "An overall budget already exists for this month. Choose Category budget or pick another month.",
      });
      return;
    }

    if (selectedCategoryTaken) {
      setErrors({
        categoryId:
          "A budget for this category already exists in the selected month.",
      });
      return;
    }

    const basePayload = {
      name: result.data.name || "",
      amount: Number(result.data.amount),
      month: result.data.month,
      year: result.data.year,
      description: result.data.description || "",
    };

    const options = {
      onSuccess: () => {
        onOpenChange(false);
      },
    };

    if (isEditMode) {
      const updatePayload =
        budget.type === "category"
          ? { ...basePayload, categoryId: result.data.categoryId }
          : basePayload;
      updateMutation.mutate({ id: budget._id, payload: updatePayload }, options);
    } else {
      createMutation.mutate(
        {
          ...basePayload,
          type: result.data.type,
          categoryId:
            result.data.type === "category" ? result.data.categoryId : null,
        },
        options,
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <DialogHeader>
            <DialogTitle className="font-poppins">
              {isEditMode ? "Edit budget" : "Create budget"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Adjust your spending limit, period, or notes."
                : "Set a monthly overall cap or a limit for a specific category."}
            </DialogDescription>
          </DialogHeader>

          {/* Budget type toggle */}
          <div className="space-y-1.5">
            <Label>Budget type</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isEditMode}
                onClick={() => setField("type", "overall")}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  form.type === "overall"
                    ? "border-myGreenMD bg-myGreenMD/10 text-myGreenLG dark:border-myGreenSM dark:bg-myGreenMD/15 dark:text-myGreenSM"
                    : "border-border bg-transparent text-muted-foreground hover:bg-muted/60"
                } ${isEditMode ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
              >
                <Wallet className="size-4" />
                Overall monthly
              </button>
              <button
                type="button"
                disabled={isEditMode}
                onClick={() => setField("type", "category")}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  form.type === "category"
                    ? "border-myGreenMD bg-myGreenMD/10 text-myGreenLG dark:border-myGreenSM dark:bg-myGreenMD/15 dark:text-myGreenSM"
                    : "border-border bg-transparent text-muted-foreground hover:bg-muted/60"
                } ${isEditMode ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
              >
                <LayoutGrid className="size-4" />
                Category
              </button>
            </div>
            {overallAlreadyExistsWarning && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                An overall budget already exists for this month. Switch to a
                category budget or choose a different month.
              </p>
            )}
            <FieldError message={errors.type} />
          </div>

          {/* Category selector for category budgets */}
          {form.type === "category" && (
            <div className="space-y-1.5">
              <Label htmlFor="budget-category">Category</Label>
              <SelectOptions
                id="budget-category"
                items={categoryItems}
                value={form.categoryId}
                placeholder="Select a category"
                onChange={(val) => setField("categoryId", val ?? "")}
                className="h-10 w-full"
              />
              {selectedCategoryTaken && !errors.categoryId && (
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  This category already has a budget for the selected month.
                </p>
              )}
              <FieldError message={errors.categoryId} />
            </div>
          )}

          {/* Amount + Name */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="budget-amount">Monthly limit (₹)</Label>
              <Input
                id="budget-amount"
                type="number"
                min="0.01"
                step="any"
                inputMode="decimal"
                placeholder="e.g. 15000"
                value={form.amount}
                onChange={(e) => setField("amount", e.target.value)}
                aria-invalid={Boolean(errors.amount)}
                className="h-10"
              />
              <FieldError message={errors.amount} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="budget-name">
                Budget name{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Input
                id="budget-name"
                type="text"
                maxLength={80}
                placeholder={
                  form.type === "overall"
                    ? "e.g. Monthly Living Cap"
                    : "e.g. Groceries & Dining"
                }
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                className="h-10"
              />
              <FieldError message={errors.name} />
            </div>
          </div>

          {/* Month & Year */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="budget-month">Month</Label>
              <SelectOptions
                id="budget-month"
                items={monthItems}
                value={form.month}
                placeholder="Month"
                onChange={(val) => setField("month", val ?? form.month)}
                className="h-10 w-full"
              />
              <FieldError message={errors.month} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="budget-year">Year</Label>
              <SelectOptions
                id="budget-year"
                items={yearItems}
                value={form.year}
                placeholder="Year"
                onChange={(val) => setField("year", val ?? form.year)}
                className="h-10 w-full"
              />
              <FieldError message={errors.year} />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="budget-description">
              Notes{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <textarea
              id="budget-description"
              rows={3}
              maxLength={500}
              placeholder="Add any goal or reminder for this budget..."
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              aria-invalid={Boolean(errors.description)}
              className="w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
            />
            <FieldError message={errors.description} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-myGreenMD text-white hover:bg-myGreenLG"
            >
              {isPending && <Spinner data-icon="inline-start" />}
              {isEditMode ? "Save changes" : "Create budget"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default BudgetFormDialog;
