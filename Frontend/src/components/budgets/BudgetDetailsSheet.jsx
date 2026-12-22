import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { Pencil, Trash2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatAmount,
  formatCompactAmount,
  formatShortDate,
} from "@/components/dashboard/formatters.js";
import { useBudgetDetail } from "@/hooks/useBudgets.js";
import { useExpenses } from "@/hooks/useExpenses.js";
import { BudgetCategoryIcon } from "./CategoryBudgetCard.jsx";
import {
  clampProgress,
  formatUtilization,
  getBrowserTimeZone,
  getStatusMeta,
} from "./budgetUtils.js";

const detailChartConfig = {
  cumulative: {
    label: "Cumulative spent",
    color: "var(--chart-1)",
  },
};

function BudgetDetailsSheet({
  open,
  onOpenChange,
  budgetId,
  onEdit,
  onDelete,
}) {
  const tz = getBrowserTimeZone();
  const detailQuery = useBudgetDetail(budgetId, { tz }, open && Boolean(budgetId));
  const detail = detailQuery.data;
  const budget = detail?.budget;
  const period = detail?.period;

  // Reuse existing expenses API for contributing transactions.
  // Skip fetching when the budget month is in the future because
  // getAllExpensesQuerySchema rejects future startDate values.
  const canFetchExpenses =
    open &&
    Boolean(budget) &&
    Boolean(period) &&
    !period.isFutureMonth;

  const expenseParams = canFetchExpenses
    ? {
        startDate: period.startDate,
        endDate: period.endDate,
        ...(budget.type === "category" && budget.categoryId
          ? { category: budget.categoryId }
          : {}),
        sortBy: "date",
        sortOrder: "desc",
        limit: 25,
      }
    : undefined;

  const expensesQuery = useExpenses(expenseParams, canFetchExpenses);
  const contributingExpenses = canFetchExpenses
    ? expensesQuery.data?.data?.expenses || []
    : [];

  const statusMeta = getStatusMeta(budget?.status);
  const isOver = (budget?.remaining ?? 0) < 0;
  const hasTrendSpend = (budget?.spent ?? 0) > 0;

  const title = budget
    ? budget.type === "overall"
      ? budget.name || "Overall Monthly Budget"
      : budget.category?.name || budget.name || "Category budget"
    : "Budget details";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto p-0 sm:max-w-lg"
      >
        <SheetHeader className="border-b border-border px-5 py-4">
          <div className="flex items-start gap-3 pr-8">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-myGreenMD/15 text-myGreenMD">
              {budget?.type === "category" ? (
                <BudgetCategoryIcon category={budget.category} />
              ) : (
                <Wallet className="size-5" />
              )}
            </div>
            <div className="min-w-0">
              <SheetTitle className="truncate font-poppins text-base font-bold">
                {title}
              </SheetTitle>
              <SheetDescription className="text-xs">
                {period?.label || "Loading period..."}
                {budget?.type === "overall"
                  ? " · Overall monthly budget"
                  : " · Category budget"}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="space-y-6 p-5">
          {detailQuery.isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-36 w-full rounded-xl" />
            </div>
          ) : detailQuery.isError || !budget ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Couldn&apos;t load budget details
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => detailQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : (
            <>
              {/* Status + key figures */}
              <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                  <span
                    className={`font-poppins text-base font-bold tabular-nums ${statusMeta.textClass}`}
                  >
                    {formatUtilization(budget.utilization)}
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${statusMeta.barClass}`}
                    style={{ width: `${clampProgress(budget.utilization)}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Budget</p>
                    <p className="mt-0.5 font-semibold text-gray-900 tabular-nums dark:text-white">
                      {formatAmount(budget.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Spent</p>
                    <p className="mt-0.5 font-semibold text-gray-900 tabular-nums dark:text-white">
                      {formatAmount(budget.spent)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-muted-foreground">
                      {isOver ? "Over by" : "Remaining"}
                    </p>
                    <p
                      className={`mt-0.5 font-semibold tabular-nums ${
                        isOver
                          ? "text-destructive"
                          : "text-myGreenLG dark:text-myGreenSM"
                      }`}
                    >
                      {formatAmount(budget.remaining)}
                    </p>
                  </div>
                </div>

                {budget.description && (
                  <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                    {budget.description}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    onOpenChange(false);
                    onEdit(budget);
                  }}
                >
                  <Pencil className="size-3.5" />
                  Edit budget
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => {
                    onOpenChange(false);
                    onDelete(budget);
                  }}
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              </div>

              {/* Cumulative spending trend */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Cumulative spending trend
                </h3>
                {!hasTrendSpend ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                    No expenses recorded for this budget yet.
                  </div>
                ) : (
                  <ChartContainer
                    config={detailChartConfig}
                    className="h-[190px] w-full"
                  >
                    <AreaChart
                      data={detail.dailyTrend}
                      margin={{ top: 8, right: 6, left: -10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="budgetDetailFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="var(--color-cumulative)"
                            stopOpacity={0.28}
                          />
                          <stop
                            offset="95%"
                            stopColor="var(--color-cumulative)"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        minTickGap={24}
                        tick={{ fontSize: 10 }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={46}
                        tick={{ fontSize: 10 }}
                        tickFormatter={(val) => formatCompactAmount(val)}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value) => (
                              <div className="flex flex-1 items-center justify-between gap-4">
                                <span className="text-muted-foreground">
                                  Cumulative
                                </span>
                                <span className="font-mono font-semibold text-foreground tabular-nums">
                                  {formatAmount(value)}
                                </span>
                              </div>
                            )}
                          />
                        }
                      />
                      <ReferenceLine
                        y={budget.amount}
                        stroke="var(--destructive)"
                        strokeDasharray="4 4"
                      />
                      <Area
                        type="monotone"
                        dataKey="cumulative"
                        stroke="var(--color-cumulative)"
                        strokeWidth={2}
                        fill="url(#budgetDetailFill)"
                      />
                    </AreaChart>
                  </ChartContainer>
                )}
              </div>

              {/* Contributing expenses */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Contributing expenses
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {detail.expenseStats?.expenseCount ?? 0} total
                  </span>
                </div>

                {period?.isFutureMonth ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                    This budget is for a future month. Expenses added during{" "}
                    {period.label} will appear here automatically.
                  </div>
                ) : expensesQuery.isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                  </div>
                ) : contributingExpenses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                    No matching expenses in {period?.label}.
                  </div>
                ) : (
                  <div className="divide-y divide-border rounded-xl border border-border">
                    {contributingExpenses.map((expense) => (
                      <div
                        key={expense._id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                            {expense.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {formatShortDate(expense.date)}
                            {expense.categoryId?.name
                              ? ` · ${expense.categoryId.name}`
                              : ""}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-gray-900 tabular-nums dark:text-gray-100">
                          {formatAmount(expense.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default BudgetDetailsSheet;
