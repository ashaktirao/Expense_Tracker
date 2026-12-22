import { useState } from "react";
import {
  AlertCircle,
  Eye,
  MoreVertical,
  Pencil,
  Tag,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

function BudgetCategoryIcon({ category }) {
  if (category?.isDeleted) {
    return <AlertCircle className="size-4 text-muted-foreground" aria-hidden />;
  }
  const icon = category?.icon;
  if (icon?.startsWith("http")) {
    return (
      <img src={icon} alt="" className="size-5 object-contain" aria-hidden />
    );
  }
  if (icon) {
    return (
      <span className="text-base leading-none" aria-hidden>
        {icon}
      </span>
    );
  }
  return <Tag className="size-4 text-primary" aria-hidden />;
}

function CategoryBudgetCard({ budget, onEdit, onDelete, onViewDetails }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const statusMeta = getStatusMeta(budget.status);
  const progressWidth = clampProgress(budget.utilization);
  const isOver = budget.remaining < 0;
  const categoryName = budget.category?.name || "Deleted category";

  return (
    <div className="group flex min-w-0 flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-myGreenMD/40 dark:border-sidebar-border dark:bg-sidebar dark:hover:border-myGreenMD/40">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onViewDetails(budget)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <BudgetCategoryIcon category={budget.category} />
          </div>
          <div className="min-w-0">
            <h3
              className="truncate text-sm font-semibold text-gray-900 group-hover:text-myGreenMD dark:text-gray-100 dark:group-hover:text-myGreenSM"
              title={categoryName}
            >
              {categoryName}
            </h3>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {budget.name ||
                `${budget.expenseCount} ${
                  budget.expenseCount === 1 ? "expense" : "expenses"
                }`}
            </p>
          </div>
        </button>

        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="shrink-0"
                aria-label={`Actions for ${categoryName} budget`}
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
                onViewDetails(budget);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              <Eye className="size-3.5 text-muted-foreground" />
              View details
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit(budget);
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
                onDelete(budget);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <Trash2 className="size-3.5" />
              Delete budget
            </button>
          </PopoverContent>
        </Popover>
      </div>

      {/* Status + utilization */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
        >
          {statusMeta.label}
        </span>
        <span
          className={`font-poppins text-sm font-bold tabular-nums ${statusMeta.textClass}`}
        >
          {formatUtilization(budget.utilization)}
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={Math.round(budget.utilization)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${categoryName} budget utilization: ${formatUtilization(
          budget.utilization,
        )}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${statusMeta.barClass}`}
          style={{ width: `${progressWidth}%` }}
        />
      </div>

      {/* Key numbers */}
      <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
        <div className="min-w-0">
          <p className="text-muted-foreground">Budget</p>
          <p className="mt-0.5 truncate font-semibold text-gray-900 tabular-nums dark:text-gray-100">
            {formatAmount(budget.amount)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground">Spent</p>
          <p className="mt-0.5 truncate font-semibold text-gray-900 tabular-nums dark:text-gray-100">
            {formatAmount(budget.spent)}
          </p>
        </div>
        <div className="min-w-0 text-right">
          <p className="text-muted-foreground">
            {isOver ? "Over by" : "Remaining"}
          </p>
          <p
            className={`mt-0.5 truncate font-semibold tabular-nums ${
              isOver ? "text-destructive" : "text-myGreenLG dark:text-myGreenSM"
            }`}
          >
            {formatAmount(budget.remaining)}
          </p>
        </div>
      </div>
    </div>
  );
}

export { BudgetCategoryIcon };
export default CategoryBudgetCard;
