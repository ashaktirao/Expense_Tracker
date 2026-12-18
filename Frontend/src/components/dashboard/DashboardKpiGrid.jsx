import {
  ArrowDownRight,
  ArrowUpRight,
  IndianRupee,
  Layers,
  ReceiptText,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatAmount } from "./formatters.js";

function DeltaIndicator({ deltaPercent, range }) {
  if (range === "all") {
    return (
      <span className="text-xs text-muted-foreground">All-time total</span>
    );
  }

  if (deltaPercent === null || deltaPercent === undefined) {
    return (
      <span className="text-xs text-muted-foreground">
        No prior period data
      </span>
    );
  }

  if (deltaPercent === 0) {
    return (
      <span className="text-xs text-muted-foreground">
        Same as prior period
      </span>
    );
  }

  const increased = deltaPercent > 0;
  const Icon = increased ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-medium ${
        increased ? "text-destructive" : "text-myGreenMD"
      }`}
    >
      <Icon className="size-3.5" />
      {Math.abs(deltaPercent)}% vs prior period
    </span>
  );
}

function KpiCard({ title, value, icon: Icon, footer }) {
  return (
    <Card className="gap-2.5 py-4">
      <CardContent className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {title}
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/5 text-muted-foreground">
            <Icon className="size-4" />
          </span>
        </div>
        <div className="font-poppins text-xl font-bold tracking-tight text-gray-900 tabular-nums sm:text-2xl dark:text-white">
          {value}
        </div>
        <div className="min-w-0 truncate">{footer}</div>
      </CardContent>
    </Card>
  );
}

function DashboardKpiGrid({ summary, range }) {
  const topCategory = summary?.topCategory;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        title="Total spent"
        value={formatAmount(summary?.totalSpent ?? 0)}
        icon={IndianRupee}
        footer={
          <DeltaIndicator deltaPercent={summary?.deltaPercent} range={range} />
        }
      />

      <KpiCard
        title="Transactions"
        value={String(summary?.expenseCount ?? 0)}
        icon={ReceiptText}
        footer={
          <span className="text-xs text-muted-foreground">
            Avg {formatAmount(summary?.averageExpense ?? 0)} per expense
          </span>
        }
      />

      <KpiCard
        title="Highest expense"
        value={formatAmount(summary?.maxExpense ?? 0)}
        icon={TrendingUp}
        footer={
          <span className="text-xs text-muted-foreground">
            {summary?.expenseCount > 0
              ? `Lowest ${formatAmount(summary?.minExpense ?? 0)}`
              : "No expenses in range"}
          </span>
        }
      />

      <KpiCard
        title="Top category"
        value={
          <span className="block truncate">
            {topCategory?.name || "No data"}
          </span>
        }
        icon={Layers}
        footer={
          <span className="text-xs text-muted-foreground">
            {topCategory
              ? `${formatAmount(topCategory.total)} (${topCategory.sharePercent}%)`
              : "Add expenses to see breakdown"}
          </span>
        }
      />
    </div>
  );
}

export default DashboardKpiGrid;
