import { useMemo } from "react";
import { Link } from "react-router";
import { AlertTriangle, ArrowRight, Wallet } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatAmount } from "@/components/dashboard/formatters.js";
import { useBudgetSummary } from "@/hooks/useBudgets.js";
import {
  clampProgress,
  formatUtilization,
  getBrowserTimeZone,
  getCurrentMonthYear,
  getStatusMeta,
} from "./budgetUtils.js";

function DashboardBudgetCard() {
  const { month, year } = useMemo(() => getCurrentMonthYear(), []);
  const tz = useMemo(() => getBrowserTimeZone(), []);
  const { data, isLoading, isError } = useBudgetSummary({ month, year, tz });

  if (isError) return null;

  if (isLoading) {
    return <Skeleton className="h-32 w-full rounded-xl" />;
  }

  const overview = data?.overview;
  const warnings = data?.warnings ?? [];
  const hasAnyBudget = Boolean(
    overview?.hasOverallBudget || overview?.hasCategoryBudgets,
  );
  const periodLabel = data?.period?.label || "This month";

  if (!hasAnyBudget) {
    return (
      <Card className="border-dashed border-myGreenMD/35 bg-myGreenMD/5 dark:bg-myGreenMD/10">
        <CardContent className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-myGreenMD/15 text-myGreenMD">
              <Wallet className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                Set a budget for {periodLabel}
              </p>
              <p className="text-xs text-muted-foreground">
                Track spending limits and get early warnings before overspending.
              </p>
            </div>
          </div>

          <Link to="/budgets" className="w-full sm:w-auto">
            <Button
              size="sm"
              className="w-full bg-myGreenMD text-white hover:bg-myGreenLG sm:w-auto"
            >
              Manage budgets
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const statusMeta = getStatusMeta(overview.status);
  const isOver = overview.remaining < 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          <Wallet className="size-4 text-myGreenMD" />
          Monthly budget · {periodLabel}
        </CardTitle>
        <CardDescription>
          {formatAmount(overview.totalSpent)} spent of{" "}
          {formatAmount(overview.totalBudget)} limit
        </CardDescription>
        <CardAction>
          <Link to="/budgets">
            <Button variant="ghost" size="xs" className="gap-1 text-myGreenMD">
              View budgets
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
            <div className="flex items-center gap-2 tabular-nums">
              <span
                className={
                  isOver
                    ? "font-medium text-destructive"
                    : "text-muted-foreground"
                }
              >
                {isOver
                  ? `Over by ${formatAmount(Math.abs(overview.remaining))}`
                  : `${formatAmount(overview.remaining)} left`}
              </span>
              <span className={`font-semibold ${statusMeta.textClass}`}>
                {formatUtilization(overview.utilization)}
              </span>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-all duration-300 ${statusMeta.barClass}`}
              style={{ width: `${clampProgress(overview.utilization)}%` }}
            />
          </div>
        </div>

        {warnings.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <AlertTriangle className="size-3.5 text-amber-500" />
              Watchlist:
            </span>
            {warnings.slice(0, 3).map((item) => {
              const meta = getStatusMeta(item.status);
              return (
                <Link
                  key={item._id}
                  to="/budgets"
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80 ${meta.badgeClass}`}
                >
                  <span className="max-w-[120px] truncate">
                    {item.category?.name || "Category"}
                  </span>
                  <span className="tabular-nums">
                    {formatUtilization(item.utilization)}
                  </span>
                </Link>
              );
            })}
            {warnings.length > 3 && (
              <Link
                to="/budgets"
                className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                +{warnings.length - 3} more
              </Link>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default DashboardBudgetCard;
