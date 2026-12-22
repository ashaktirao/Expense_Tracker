import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { formatAmount, formatCompactAmount } from "@/components/dashboard/formatters.js";
import { formatUtilization, getStatusMeta } from "./budgetUtils.js";

const historyChartConfig = {
  totalBudget: {
    label: "Budget",
    color: "var(--chart-3)",
  },
  totalSpent: {
    label: "Spent",
    color: "var(--chart-1)",
  },
};

function BudgetHistorySection({
  history = [],
  monthsWindow,
  onChangeWindow,
  activeMonth,
  activeYear,
  onSelectPeriod,
  isLoading,
  isError,
  onRetry,
}) {
  const hasAnyData = history.some(
    (entry) => entry.totalBudget > 0 || entry.totalSpent > 0,
  );

  // Show newest first in the table/cards while chart stays chronological
  const tableRows = [...history].reverse();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-poppins text-base font-semibold text-gray-900 dark:text-white">
          Budget history
        </CardTitle>
        <CardDescription>
          Compare monthly spending against your allocated budgets over time.
        </CardDescription>
        <CardAction>
          <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5">
            {[6, 12].map((count) => (
              <Button
                key={count}
                type="button"
                size="xs"
                variant={monthsWindow === count ? "default" : "ghost"}
                onClick={() => onChangeWindow(count)}
              >
                {count}M
              </Button>
            ))}
          </div>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-6">
        {isError ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-10 text-center">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Couldn&apos;t load budget history.
            </p>
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-[240px] w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        ) : !hasAnyData ? (
          <div className="flex h-[200px] flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 text-center">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              No historical data yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Once you record expenses or set budgets across months, your
              comparison chart will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Recharts comparison bar chart */}
            <ChartContainer
              config={historyChartConfig}
              className="h-[240px] w-full sm:h-[280px]"
            >
              <BarChart
                data={history}
                margin={{ top: 8, right: 6, left: -8, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="shortLabel"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={50}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(value) => formatCompactAmount(value)}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {name === "totalBudget" ? "Budget" : "Spent"}
                          </span>
                          <span className="font-mono font-semibold text-foreground tabular-nums">
                            {formatAmount(value)}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Bar
                  dataKey="totalBudget"
                  name="Budget"
                  fill="var(--color-totalBudget)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="totalSpent"
                  name="Spent"
                  fill="var(--color-totalSpent)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ChartContainer>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Month</th>
                    <th className="px-4 py-2.5 font-medium">Total budget</th>
                    <th className="px-4 py-2.5 font-medium">Total spent</th>
                    <th className="px-4 py-2.5 font-medium">Remaining</th>
                    <th className="px-4 py-2.5 font-medium">Utilization</th>
                    <th className="px-4 py-2.5 font-medium">Exceeded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {tableRows.map((row) => {
                    const isActive =
                      row.month === activeMonth && row.year === activeYear;
                    const statusMeta = getStatusMeta(row.status);
                    const isNeg = row.remaining !== null && row.remaining < 0;

                    return (
                      <tr
                        key={row.key}
                        onClick={() => onSelectPeriod(row.month, row.year)}
                        className={`cursor-pointer transition-colors hover:bg-muted/40 ${
                          isActive ? "bg-myGreenMD/5 dark:bg-myGreenMD/10" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                          <div className="flex items-center gap-2">
                            <span>{row.label}</span>
                            {isActive && (
                              <span className="rounded-full bg-myGreenMD/15 px-2 py-0.5 text-[10px] font-semibold text-myGreenLG dark:text-myGreenSM">
                                Viewing
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-foreground">
                          {row.hasBudget ? formatAmount(row.totalBudget) : "—"}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-foreground">
                          {formatAmount(row.totalSpent)}
                        </td>
                        <td
                          className={`px-4 py-3 font-medium tabular-nums ${
                            isNeg
                              ? "text-destructive"
                              : row.remaining !== null
                                ? "text-myGreenLG dark:text-myGreenSM"
                                : "text-muted-foreground"
                          }`}
                        >
                          {row.remaining !== null
                            ? formatAmount(row.remaining)
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          {row.hasBudget ? (
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums ${statusMeta.badgeClass}`}
                            >
                              {formatUtilization(row.utilization)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {row.exceededCount > 0 ? (
                            <span className="inline-flex items-center gap-1 font-medium text-destructive">
                              <AlertTriangle className="size-3.5" />
                              {row.exceededCount}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">0</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards */}
            <div className="space-y-2.5 md:hidden">
              {tableRows.map((row) => {
                const isActive =
                  row.month === activeMonth && row.year === activeYear;
                const statusMeta = getStatusMeta(row.status);
                const isNeg = row.remaining !== null && row.remaining < 0;

                return (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => onSelectPeriod(row.month, row.year)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                      isActive
                        ? "border-myGreenMD/40 bg-myGreenMD/5 dark:bg-myGreenMD/10"
                        : "border-border bg-background hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {row.label}
                      </span>
                      {row.hasBudget ? (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium tabular-nums ${statusMeta.badgeClass}`}
                        >
                          {formatUtilization(row.utilization)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">
                          No budget
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-muted-foreground">Budget</p>
                        <p className="mt-0.5 font-medium tabular-nums">
                          {row.hasBudget ? formatAmount(row.totalBudget) : "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Spent</p>
                        <p className="mt-0.5 font-medium tabular-nums">
                          {formatAmount(row.totalSpent)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-muted-foreground">Remaining</p>
                        <p
                          className={`mt-0.5 font-medium tabular-nums ${
                            isNeg
                              ? "text-destructive"
                              : row.remaining !== null
                                ? "text-myGreenLG dark:text-myGreenSM"
                                : "text-muted-foreground"
                          }`}
                        >
                          {row.remaining !== null
                            ? formatAmount(row.remaining)
                            : "—"}
                        </p>
                      </div>
                    </div>

                    {row.exceededCount > 0 && (
                      <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-destructive">
                        <AlertTriangle className="size-3" />
                        {row.exceededCount} category{" "}
                        {row.exceededCount === 1 ? "budget" : "budgets"} exceeded
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default BudgetHistorySection;
