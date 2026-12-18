import { Cell, Label, Pie, PieChart } from "recharts";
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

const METHOD_COLORS = {
  upi: "var(--chart-1)",
  card: "var(--chart-2)",
  cash: "var(--chart-3)",
  netbanking: "var(--chart-4)",
};

const chartConfig = {
  total: { label: "Spent" },
  upi: { label: "UPI", color: "var(--chart-1)" },
  card: { label: "Card", color: "var(--chart-2)" },
  cash: { label: "Cash", color: "var(--chart-3)" },
  netbanking: { label: "Net Banking", color: "var(--chart-4)" },
};

function PaymentBreakdownCard({ breakdown = [], totalSpent = 0 }) {
  const chartData = breakdown.map((item) => ({
    ...item,
    fill: METHOD_COLORS[item.method] || "var(--chart-5)",
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Payment methods
        </CardTitle>
        <CardDescription>Share of spending by payment mode</CardDescription>
      </CardHeader>

      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 text-center sm:h-[280px]">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              No payment data
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Payment distribution appears once expenses exist.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <ChartContainer
              config={chartConfig}
              className="mx-auto h-[180px] max-w-[210px] sm:h-[195px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, _name, item) => (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {item?.payload?.label} ({item?.payload?.sharePercent}
                            %)
                          </span>
                          <span className="font-mono font-semibold text-foreground tabular-nums">
                            {formatAmount(value)}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Pie
                  data={chartData}
                  dataKey="total"
                  nameKey="label"
                  innerRadius={54}
                  outerRadius={80}
                  paddingAngle={2}
                  strokeWidth={2}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.method} fill={entry.fill} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy - 4}
                              className="fill-foreground font-poppins text-base font-bold"
                            >
                              {formatCompactAmount(totalSpent)}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy + 14}
                              className="fill-muted-foreground text-[11px]"
                            >
                              Total
                            </tspan>
                          </text>
                        );
                      }
                      return null;
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className="space-y-2">
              {chartData.map((item) => (
                <div
                  key={item.method}
                  className="flex min-w-0 items-center justify-between gap-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-[3px]"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="truncate font-medium text-gray-900 dark:text-gray-100">
                      {item.label}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      ({item.count})
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 tabular-nums">
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {formatAmount(item.total)}
                    </span>
                    <span className="w-10 text-right text-muted-foreground">
                      {item.sharePercent}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default PaymentBreakdownCard;
