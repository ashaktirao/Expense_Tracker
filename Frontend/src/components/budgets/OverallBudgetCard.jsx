import { useState } from "react";
import {
  Eye,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatAmount } from "@/components/dashboard/formatters.js";
import {
  clampProgress,
  formatUtilization,
  getStatusMeta,
} from "./budgetUtils.js";

function OverallBudgetCard({
  overallBudget,
  overview,
  periodLabel,
  onCreateOverall,
  onEdit,
  onDelete,
  onViewDetails,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  if (!overallBudget) {
    return (
      <Card className="border-dashed border-myGreenMD/40 bg-myGreenMD/5 dark:bg-myGreenMD/10">
        <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-myGreenMD/15 text-myGreenMD">
              <Wallet className="size-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-poppins text-base font-semibold text-gray-900 dark:text-white">
                No overall monthly budget set for {periodLabel}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Add an overall spending limit to track your total monthly
                expenses alongside individual category budgets.
              </p>
            </div>
          </div>

          <Button
            onClick={onCreateOverall}
            className="w-full shrink-0 bg-myGreenMD text-white hover:bg-myGreenLG sm:w-auto"
          >
            <Plus className="size-4" />
            Set overall budget
          </Button>
        </CardContent>
      </Card>
    );
  }

  const statusMeta = getStatusMeta(overallBudget.status);
  const progressWidth = clampProgress(overallBudget.utilization);
  const isOver = overallBudget.remaining < 0;
  const unallocated = overview?.unallocatedAmount;
  const categoryTotal = overview?.categoryBudgetTotal ?? 0;

  return (
    <Card className="border-myGreenMD/25 dark:border-myGreenMD/25">
      <CardContent className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-myGreenMD/15 text-myGreenMD">
              <Wallet className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-poppins text-base font-semibold text-gray-900 sm:text-lg dark:text-white">
                  {overallBudget.name || "Overall Monthly Budget"}
                </h2>
                <span
                  className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                >
                  {statusMeta.label}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {periodLabel}
                {overallBudget.description
                  ? ` · ${overallBudget.description}`
                  : " · Tracks all expenses recorded this month"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-start">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewDetails(overallBudget)}
            >
              <Eye className="size-3.5" />
              Details
            </Button>
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Overall budget actions"
                  />
                }
              >
                <MoreVertical className="size-4" />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-40 p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(overallBudget);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-accent"
                >
                  <Pencil className="size-3.5 text-muted-foreground" />
                  Edit budget
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(overallBudget);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                  Delete budget
                </button>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Monthly limit</p>
            <p className="mt-1 font-poppins text-base font-bold text-gray-900 tabular-nums sm:text-lg dark:text-white">
              {formatAmount(overallBudget.amount)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Total spent</p>
            <p className="mt-1 font-poppins text-base font-bold text-gray-900 tabular-nums sm:text-lg dark:text-white">
              {formatAmount(overallBudget.spent)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              {isOver ? "Over budget by" : "Remaining"}
            </p>
            <p
              className={`mt-1 font-poppins text-base font-bold tabular-nums sm:text-lg ${
                isOver ? "text-destructive" : "text-myGreenLG dark:text-myGreenSM"
              }`}
            >
              {formatAmount(overallBudget.remaining)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Utilization</p>
            <p
              className={`mt-1 font-poppins text-base font-bold tabular-nums sm:text-lg ${statusMeta.textClass}`}
            >
              {formatUtilization(overallBudget.utilization)}
            </p>
          </div>
        </div>

        {/* Progress bar (visually capped at 100%, actual % displayed above) */}
        <div className="space-y-2">
          <div
            className="h-3 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(overallBudget.utilization)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Overall monthly budget utilization: ${formatUtilization(
              overallBudget.utilization,
            )}`}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${statusMeta.barClass}`}
              style={{ width: `${progressWidth}%` }}
            />
          </div>

          <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              {overallBudget.expenseCount}{" "}
              {overallBudget.expenseCount === 1 ? "expense" : "expenses"}{" "}
              counted toward this limit
            </span>
            {categoryTotal > 0 && unallocated !== null && (
              <span
                className={
                  unallocated < 0
                    ? "font-medium text-amber-600 dark:text-amber-400"
                    : ""
                }
              >
                {unallocated < 0
                  ? `Category budgets exceed overall limit by ${formatAmount(
                      Math.abs(unallocated),
                    )}`
                  : `${formatAmount(unallocated)} unallocated across categories`}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default OverallBudgetCard;
