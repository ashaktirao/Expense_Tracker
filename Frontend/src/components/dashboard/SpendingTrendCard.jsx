import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, TrendingUp } from "lucide-react";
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
import { formatAmount, formatCompactAmount } from "./formatters.js";

const chartConfig = {
  total: {
    label: "Spent",
    color: "var(--chart-1)",
  },
};

function SpendingTrendCard({ trend = [], granularity = "day", hasSpend }) {
  const [chartType, setChartType] = useState("area");

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Spending trend
        </CardTitle>
        <CardDescription>
          {granularity === "month"
            ? "Monthly expense totals across the selected period"
            : "Daily expense totals across the selected period"}
        </CardDescription>
        <CardAction>
          <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5">
            <Button
              type="button"
              variant={chartType === "area" ? "default" : "ghost"}
              size="xs"
              onClick={() => setChartType("area")}
              aria-label="Area chart view"
            >
              <TrendingUp className="size-3.5" />
              Area
            </Button>
            <Button
              type="button"
              variant={chartType === "bar" ? "default" : "ghost"}
              size="xs"
              onClick={() => setChartType("bar")}
              aria-label="Bar chart view"
            >
              <BarChart3 className="size-3.5" />
              Bars
            </Button>
          </div>
        </CardAction>
      </CardHeader>

      <CardContent>
        {!hasSpend || trend.length === 0 ? (
          <div className="flex h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 text-center sm:h-[280px]">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              No spending activity
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Expenses recorded in this timeframe will appear here.
            </p>
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[220px] w-full sm:h-[280px]"
          >
            {chartType === "area" ? (
              <AreaChart
                data={trend}
                margin={{ top: 8, right: 6, left: -8, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-total)"
                      stopOpacity={0.28}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-total)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={28}
                  interval="preserveStartEnd"
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(value) => formatCompactAmount(value)}
                />
                <ChartTooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  content={
                    <ChartTooltipContent
                      indicator="line"
                      formatter={(value, _name, item) => (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {item?.payload?.count ?? 0}{" "}
                            {item?.payload?.count === 1
                              ? "expense"
                              : "expenses"}
                          </span>
                          <span className="font-mono font-semibold text-foreground tabular-nums">
                            {formatAmount(value)}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="var(--color-total)"
                  strokeWidth={2}
                  fill="url(#trendFill)"
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            ) : (
              <BarChart
                data={trend}
                margin={{ top: 8, right: 6, left: -8, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={28}
                  interval="preserveStartEnd"
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(value) => formatCompactAmount(value)}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, _name, item) => (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {item?.payload?.count ?? 0}{" "}
                            {item?.payload?.count === 1
                              ? "expense"
                              : "expenses"}
                          </span>
                          <span className="font-mono font-semibold text-foreground tabular-nums">
                            {formatAmount(value)}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="total"
                  fill="var(--color-total)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            )}
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default SpendingTrendCard;
