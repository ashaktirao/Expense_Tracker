import { useMemo, useState } from "react";
import { Plus, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DatePicker } from "@/components/customUI/DatePicker.jsx";
import SelectOptions from "@/components/customUI/SelectOptions.jsx";
import ExpenseFormDialog from "@/components/expenses/ExpenseFormDialog.jsx";
import DashboardKpiGrid from "@/components/dashboard/DashboardKpiGrid.jsx";
import SpendingTrendCard from "@/components/dashboard/SpendingTrendCard.jsx";
import PaymentBreakdownCard from "@/components/dashboard/PaymentBreakdownCard.jsx";
import CategoryBreakdownCard from "@/components/dashboard/CategoryBreakdownCard.jsx";
import RecentExpensesCard from "@/components/dashboard/RecentExpensesCard.jsx";
import DashboardBudgetCard from "@/components/budgets/DashboardBudgetCard.jsx";
import { toLocalDateParam } from "@/components/dashboard/formatters.js";
import { useCategories } from "@/hooks/useCategories.js";
import { useDashboard } from "@/hooks/useDashboard.js";

const RANGE_PRESETS = [
  { value: "this_month", label: "This month" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "6m", label: "6 months" },
  { value: "1y", label: "1 year" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom" },
];

const PAYMENT_OPTIONS = [
  { label: "All methods", value: "" },
  { label: "Cash", value: "cash" },
  { label: "UPI", value: "upi" },
  { label: "Card", value: "card" },
  { label: "Net banking", value: "netbanking" },
];

function DashboardSkeleton() {
  return (
    <div className="min-w-0 space-y-6">
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl sm:h-32" />
        ))}
      </div>
      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <Skeleton className="h-[310px] w-full rounded-xl sm:h-[370px] lg:col-span-2" />
        <Skeleton className="h-[310px] w-full rounded-xl sm:h-[370px]" />
      </div>
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Skeleton className="h-[290px] w-full rounded-xl sm:h-[350px]" />
        <Skeleton className="h-[290px] w-full rounded-xl sm:h-[350px]" />
      </div>
    </div>
  );
}

function Dashboard() {
  const { data: categories = [] } = useCategories();

  const [range, setRange] = useState("this_month");
  const [categoryId, setCategoryId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [startDate, setStartDate] = useState(undefined);
  const [endDate, setEndDate] = useState(undefined);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);

  const tz = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    [],
  );

  const customDateInvalid =
    range === "custom" &&
    Boolean(startDate && endDate && startDate > endDate);

  const isQueryReady =
    (range !== "custom" || Boolean(startDate)) && !customDateInvalid;

  const queryParams = useMemo(() => {
    const params = { range, tz };
    if (categoryId) params.categoryId = categoryId;
    if (paymentMethod) params.paymentMethod = paymentMethod;
    if (range === "custom") {
      const startStr = toLocalDateParam(startDate);
      const endStr = toLocalDateParam(endDate);
      if (startStr) params.startDate = startStr;
      if (endStr) params.endDate = endStr;
    }
    return params;
  }, [range, tz, categoryId, paymentMethod, startDate, endDate]);

  const { data, isLoading, isError, isFetching, refetch } = useDashboard(
    queryParams,
    isQueryReady,
  );

  const categoryOptions = useMemo(
    () => [
      { label: "All categories", value: "" },
      ...categories.map((cat) => ({ label: cat.name, value: cat._id })),
    ],
    [categories],
  );

  const hasActiveFilters =
    range !== "this_month" ||
    Boolean(categoryId) ||
    Boolean(paymentMethod) ||
    Boolean(startDate) ||
    Boolean(endDate);

  function resetFilters() {
    setRange("this_month");
    setCategoryId("");
    setPaymentMethod("");
    setStartDate(undefined);
    setEndDate(undefined);
  }

  return (
    <div className="mx-auto w-full min-w-0 space-y-6 px-4 py-6 sm:px-11 lg:px-11">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-poppins text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track spending patterns, category distribution, and recent activity.
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Button
            variant="outline"
            size="icon"
            onClick={() => refetch()}
            disabled={!isQueryReady || isFetching}
            aria-label="Refresh dashboard"
          >
            <RefreshCw className={isFetching ? "animate-spin" : ""} />
          </Button>
          <Button
            onClick={() => setAddExpenseOpen(true)}
            className="flex-1 sm:flex-initial"
          >
            <Plus className="size-4" />
            Add expense
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="min-w-0 space-y-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-sidebar-border dark:bg-sidebar">
        <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Range presets */}
          <div className="flex flex-wrap gap-1.5">
            {RANGE_PRESETS.map((preset) => (
              <Button
                key={preset.value}
                type="button"
                size="sm"
                variant={range === preset.value ? "default" : "outline"}
                onClick={() => setRange(preset.value)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          {/* Dimension filters */}
          <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
            <div className="min-w-0 lg:w-44">
              <SelectOptions
                id="dashboard-category-filter"
                items={categoryOptions}
                value={categoryId}
                onChange={(val) => setCategoryId(val ?? "")}
              />
            </div>
            <div className="min-w-0 lg:w-40">
              <SelectOptions
                id="dashboard-payment-filter"
                items={PAYMENT_OPTIONS}
                value={paymentMethod}
                onChange={(val) => setPaymentMethod(val ?? "")}
              />
            </div>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="justify-start sm:col-span-2 lg:col-span-1"
              >
                <X className="size-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Custom range date pickers */}
        {range === "custom" && (
          <div className="grid min-w-0 gap-3 border-t border-border pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex min-w-0 flex-col space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                From date
              </span>
              <DatePicker date={startDate} onChange={setStartDate} />
            </div>
            <div className="flex min-w-0 flex-col space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                To date (optional)
              </span>
              <DatePicker date={endDate} onChange={setEndDate} />
            </div>
            <div className="flex items-end sm:col-span-2">
              {customDateInvalid ? (
                <p className="text-xs text-destructive" role="alert">
                  From date cannot be after To date.
                </p>
              ) : !startDate ? (
                <p className="text-xs text-muted-foreground">
                  Select a start date to view custom range analytics.
                </p>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* Main content states */}
      {!isQueryReady ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white py-12 text-center dark:border-sidebar-border dark:bg-sidebar">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {customDateInvalid
              ? "Invalid custom date range"
              : "Select a start date"}
          </p>
          <p className="text-xs text-muted-foreground">
            {customDateInvalid
              ? "From date cannot be after To date."
              : "Choose a start date above to load custom range analytics."}
          </p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white py-12 text-center dark:border-sidebar-border dark:bg-sidebar">
          <p className="text-sm text-gray-900 dark:text-gray-100">
            Couldn't load dashboard analytics.
          </p>
          <p className="text-sm text-muted-foreground">
            Check your connection and try again.
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className={isFetching ? "animate-spin" : ""} />
            Retry
          </Button>
        </div>
      ) : isLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="min-w-0 space-y-6">
          <DashboardKpiGrid summary={data?.summary} range={range} />

          <DashboardBudgetCard />

          <div className="grid min-w-0 gap-4 lg:grid-cols-3">
            <SpendingTrendCard
              trend={data?.trend ?? []}
              granularity={data?.meta?.granularity ?? "day"}
              hasSpend={(data?.summary?.totalSpent ?? 0) > 0}
            />
            <PaymentBreakdownCard
              breakdown={data?.paymentMethodBreakdown ?? []}
              totalSpent={data?.summary?.totalSpent ?? 0}
            />
          </div>

          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <CategoryBreakdownCard
              breakdown={data?.categoryBreakdown ?? []}
            />
            <RecentExpensesCard expenses={data?.recentExpenses ?? []} />
          </div>
        </div>
      )}

      <ExpenseFormDialog
        open={addExpenseOpen}
        onOpenChange={setAddExpenseOpen}
        categories={categories}
      />
    </div>
  );
}

export default Dashboard;
