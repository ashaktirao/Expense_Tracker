import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Gauge,
  IndianRupee,
  PiggyBank,
  Wallet,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatAmount } from "@/components/dashboard/formatters.js";
import {
  clampProgress,
  formatUtilization,
  getStatusMeta,
} from "./budgetUtils.js";

function OverviewCard({ title, value, icon: Icon, valueClassName = "", footer }) {
  return (
    <Card className="gap-2.5 py-4">
      <CardContent className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {title}
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-myGreenMD/10 text-myGreenMD">
            <Icon className="size-4" />
          </span>
        </div>
        <div
          className={`font-poppins text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${
            valueClassName || "text-gray-900 dark:text-white"
          }`}
        >
          {value}
        </div>
        <div className="min-w-0 truncate">{footer}</div>
      </CardContent>
    </Card>
  );
}

function BudgetOverviewGrid({ overview, previousMonth }) {
  const totalBudget = overview?.totalBudget ?? 0;
  const totalSpent = overview?.totalSpent ?? 0;
  const allMonthSpent = overview?.allMonthSpent ?? 0;
  const remaining = overview?.remaining ?? 0;
  const utilization = overview?.utilization ?? 0;
  const exceededCount = overview?.exceededCount ?? 0;
  const statusMeta = getStatusMeta(overview?.status);
  const isNegative = remaining < 0;

  const delta = previousMonth?.deltaPercent;
  const spendIncreased = delta > 0;
  const DeltaIcon = spendIncreased ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      <OverviewCard
        title="Total budget"
        value={formatAmount(totalBudget)}
        icon={Wallet}
        footer={
          <span className="text-xs text-muted-foreground">
            {overview?.hasOverallBudget
              ? overview.categoryBudgetCount > 0
                ? `Overall cap · ${formatAmount(overview.categoryBudgetTotal)} in categories`
                : "Overall monthly limit"
              : `${overview?.categoryBudgetCount ?? 0} category ${
                  overview?.categoryBudgetCount === 1 ? "budget" : "budgets"
                }`}
          </span>
        }
      />

      <OverviewCard
        title="Total spent"
        value={formatAmount(overview?.hasOverallBudget ? totalSpent : allMonthSpent)}
        icon={IndianRupee}
        footer={
          delta === null || delta === undefined ? (
            <span className="text-xs text-muted-foreground">
              {overview?.unbudgetedSpent > 0 && !overview?.hasOverallBudget
                ? `${formatAmount(overview.unbudgetedSpent)} outside budgets`
                : `${overview?.expenseCount ?? 0} ${
                    overview?.expenseCount === 1 ? "expense" : "expenses"
                  } this month`}
            </span>
          ) : delta === 0 ? (
            <span className="text-xs text-muted-foreground">
              Same as {previousMonth?.shortLabel || "last month"}
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-0.5 text-xs font-medium ${
                spendIncreased ? "text-destructive" : "text-myGreenMD"
              }`}
            >
              <DeltaIcon className="size-3.5" />
              {Math.abs(delta)}% vs {previousMonth?.shortLabel || "last month"}
            </span>
          )
        }
      />

      <OverviewCard
        title="Remaining budget"
        value={formatAmount(remaining)}
        icon={isNegative ? AlertTriangle : PiggyBank}
        valueClassName={
          isNegative
            ? "text-destructive"
            : "text-gray-900 dark:text-white"
        }
        footer={
          <span
            className={`text-xs ${
              isNegative ? "font-medium text-destructive" : "text-muted-foreground"
            }`}
          >
            {isNegative
              ? `Exceeded by ${formatAmount(Math.abs(remaining))}`
              : totalBudget > 0
                ? "Available to spend"
                : "Set a budget to track"}
          </span>
        }
      />

      <OverviewCard
        title="Budget utilization"
        value={formatUtilization(utilization)}
        icon={Gauge}
        valueClassName={
          totalBudget > 0
            ? statusMeta.textClass
            : "text-gray-900 dark:text-white"
        }
        footer={
          <div className="space-y-1.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all duration-300 ${statusMeta.barClass}`}
                style={{ width: `${clampProgress(utilization)}%` }}
              />
            </div>
            <span className="block truncate text-xs text-muted-foreground">
              {exceededCount > 0
                ? `${exceededCount} category ${
                    exceededCount === 1 ? "budget" : "budgets"
                  } exceeded`
                : totalBudget > 0
                  ? statusMeta.label
                  : "No budget configured"}
            </span>
          </div>
        }
      />
    </div>
  );
}

export default BudgetOverviewGrid;
