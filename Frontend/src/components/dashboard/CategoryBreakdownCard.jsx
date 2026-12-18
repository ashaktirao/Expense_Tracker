import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import {
  Card,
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

const BAR_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-2)",
];

const chartConfig = {
  total: {
    label: "Spent",
    color: "var(--chart-1)",
  },
};

function CategoryBreakdownCard({ breakdown = [] }) {
  // Keep top 5 categories distinct and roll remaining ones into "Other"
  const chartData = (() => {
    if (breakdown.length <= 6) return breakdown;
    const top = breakdown.slice(0, 5);
    const rest = breakdown.slice(5);
    const otherTotal = rest.reduce((sum, item) => sum + item.total, 0);
    const otherCount = rest.reduce((sum, item) => sum + item.count, 0);
    const otherShare =
      Math.round(rest.reduce((sum, item) => sum + item.sharePercent, 0) * 10) /
      10;
    return [
      ...top,
      {
        categoryId: "other",
        name: "Other",
        total: Math.round(otherTotal * 100) / 100,
        count: otherCount,
        sharePercent: otherShare,
      },
    ];
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Spending by category
        </CardTitle>
        <CardDescription>
          Highest-spending categories in the selected period
        </CardDescription>
      </CardHeader>

      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 text-center sm:h-[260px]">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              No category breakdown
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Category totals will show once expenses are recorded.
            </p>
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[230px] w-full sm:h-[260px]"
          >
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                tickFormatter={(value) => formatCompactAmount(value)}
              />
              <YAxis
                type="category"
                dataKey="name"
                tickLine={false}
                axisLine={false}
                width={78}
                tick={{ fontSize: 11 }}
                tickFormatter={(name) =>
                  name.length > 10 ? `${name.slice(0, 9)}…` : name
                }
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value, _name, item) => (
                      <div className="flex flex-1 items-center justify-between gap-4">
                        <span className="text-muted-foreground">
                          {item?.payload?.name} ({item?.payload?.sharePercent}%)
                        </span>
                        <span className="font-mono font-semibold text-foreground tabular-nums">
                          {formatAmount(value)}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={28}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={entry.categoryId ?? entry.name}
                    fill={BAR_COLORS[idx % BAR_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

export default CategoryBreakdownCard;
