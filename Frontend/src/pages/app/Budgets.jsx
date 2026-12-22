import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import SelectOptions from "@/components/customUI/SelectOptions.jsx";
import { useCategories } from "@/hooks/useCategories.js";
import { useBudgetHistory, useBudgetSummary } from "@/hooks/useBudgets.js";
import BudgetOverviewGrid from "@/components/budgets/BudgetOverviewGrid.jsx";
import OverallBudgetCard from "@/components/budgets/OverallBudgetCard.jsx";
import CategoryBudgetList from "@/components/budgets/CategoryBudgetList.jsx";
import BudgetHistorySection from "@/components/budgets/BudgetHistorySection.jsx";
import BudgetFormDialog from "@/components/budgets/BudgetFormDialog.jsx";
import DeleteBudgetDialog from "@/components/budgets/DeleteBudgetDialog.jsx";
import BudgetDetailsSheet from "@/components/budgets/BudgetDetailsSheet.jsx";
import BudgetEmptyState from "@/components/budgets/BudgetEmptyState.jsx";
import {
  MONTH_OPTIONS,
  getBrowserTimeZone,
  getCurrentMonthYear,
  getMonthLabel,
  getYearOptions,
  shiftMonthYear,
} from "@/components/budgets/budgetUtils.js";

function BudgetsSkeleton() {
  return (
    <div className="min-w-0 space-y-6">
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl sm:h-32" />
        ))}
      </div>
      <Skeleton className="h-44 w-full rounded-xl" />
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function Budgets() {
  const initialPeriod = useMemo(() => getCurrentMonthYear(), []);
  const tz = useMemo(() => getBrowserTimeZone(), []);

  const [month, setMonth] = useState(initialPeriod.month);
  const [year, setYear] = useState(initialPeriod.year);
  const [historyMonths, setHistoryMonths] = useState(6);

  const [formOpen, setFormOpen] = useState(false);
  const [formDefaultType, setFormDefaultType] = useState("overall");
  const [editingBudget, setEditingBudget] = useState(null);
  const [deletingBudget, setDeletingBudget] = useState(null);
  const [detailsBudgetId, setDetailsBudgetId] = useState(null);

  const { data: categories = [] } = useCategories();

  const summaryParams = useMemo(() => ({ month, year, tz }), [month, year, tz]);
  const historyParams = useMemo(
    () => ({ months: historyMonths, endMonth: month, endYear: year, tz }),
    [historyMonths, month, year, tz],
  );

  const summaryQuery = useBudgetSummary(summaryParams);
  const historyQuery = useBudgetHistory(historyParams);

  const summary = summaryQuery.data;
  const overview = summary?.overview;
  const overallBudget = summary?.overallBudget ?? null;
  const categoryBudgets = summary?.categoryBudgets ?? [];
  const periodLabel = summary?.period?.label || getMonthLabel(month, year);

  const isCurrentPeriod =
    month === initialPeriod.month && year === initialPeriod.year;

  const hasAnyBudgets = Boolean(
    overview?.hasOverallBudget || overview?.hasCategoryBudgets,
  );

  const existingCategoryIds = useMemo(
    () => categoryBudgets.map((b) => b.categoryId).filter(Boolean),
    [categoryBudgets],
  );

  const monthItems = useMemo(
    () => MONTH_OPTIONS.map((m) => ({ label: m.short, value: String(m.value) })),
    [],
  );
  const yearItems = useMemo(() => getYearOptions(year), [year]);

  function openCreateDialog(type = "overall") {
    setEditingBudget(null);
    setFormDefaultType(type);
    setFormOpen(true);
  }

  function openEditDialog(budget) {
    setEditingBudget(budget);
    setFormDefaultType(budget.type);
    setFormOpen(true);
  }

  function handleShiftMonth(delta) {
    const next = shiftMonthYear(month, year, delta);
    setMonth(next.month);
    setYear(next.year);
  }

  function handleJumpToToday() {
    setMonth(initialPeriod.month);
    setYear(initialPeriod.year);
  }

  function handleSelectPeriod(nextMonth, nextYear) {
    setMonth(nextMonth);
    setYear(nextYear);
  }

  function handleRefresh() {
    summaryQuery.refetch();
    historyQuery.refetch();
  }

  const isFetching = summaryQuery.isFetching || historyQuery.isFetching;

  return (
    <div className="mx-auto w-full min-w-0 space-y-6 px-4 py-6 sm:px-8 lg:px-11">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-poppins text-2xl font-bold text-gray-900 dark:text-white">
            Budgets
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Plan your spending, track your limits, and stay in control of your
            finances.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Period navigator */}
          <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 dark:border-sidebar-border dark:bg-sidebar">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => handleShiftMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </Button>

            <div className="w-[74px]">
              <SelectOptions
                id="budget-month-filter"
                items={monthItems}
                value={String(month)}
                onChange={(val) => val && setMonth(Number(val))}
                className="h-8 border-0 bg-transparent px-2 text-xs font-medium shadow-none"
              />
            </div>

            <div className="w-[76px]">
              <SelectOptions
                id="budget-year-filter"
                items={yearItems}
                value={String(year)}
                onChange={(val) => val && setYear(Number(val))}
                className="h-8 border-0 bg-transparent px-2 text-xs font-medium shadow-none"
              />
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => handleShiftMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>

          {!isCurrentPeriod && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleJumpToToday}
            >
              This month
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={isFetching}
            aria-label="Refresh budgets"
          >
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>

          <Button
            type="button"
            onClick={() =>
              openCreateDialog(overview?.hasOverallBudget ? "category" : "overall")
            }
            className="flex-1 bg-myGreenMD text-white hover:bg-myGreenLG sm:flex-initial"
          >
            <Plus className="size-4" />
            Create budget
          </Button>
        </div>
      </div>

      {/* Main content */}
      {summaryQuery.isError ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white py-12 text-center dark:border-sidebar-border dark:bg-sidebar">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            Couldn&apos;t load your budgets.
          </p>
          <p className="text-xs text-muted-foreground">
            Check your connection and try again.
          </p>
          <Button variant="outline" size="sm" onClick={() => summaryQuery.refetch()}>
            <RefreshCw className={summaryQuery.isFetching ? "animate-spin" : ""} />
            Retry
          </Button>
        </div>
      ) : summaryQuery.isLoading ? (
        <BudgetsSkeleton />
      ) : (
        <div className="min-w-0 space-y-6">
          {/* 4 KPI Overview Cards */}
          <BudgetOverviewGrid
            overview={overview}
            previousMonth={summary?.previousMonth}
          />

          {/* Main budget workspace or full empty state */}
          {!hasAnyBudgets ? (
            <BudgetEmptyState
              periodLabel={periodLabel}
              onCreateOverall={() => openCreateDialog("overall")}
              onCreateCategory={() => openCreateDialog("category")}
            />
          ) : (
            <>
              <OverallBudgetCard
                overallBudget={overallBudget}
                overview={overview}
                periodLabel={periodLabel}
                onCreateOverall={() => openCreateDialog("overall")}
                onEdit={openEditDialog}
                onDelete={setDeletingBudget}
                onViewDetails={(b) => setDetailsBudgetId(b._id)}
              />

              <CategoryBudgetList
                budgets={categoryBudgets}
                periodLabel={periodLabel}
                onCreateCategoryBudget={() => openCreateDialog("category")}
                onEdit={openEditDialog}
                onDelete={setDeletingBudget}
                onViewDetails={(b) => setDetailsBudgetId(b._id)}
              />
            </>
          )}

          {/* Budget History Chart & Table */}
          <BudgetHistorySection
            history={historyQuery.data?.history ?? []}
            monthsWindow={historyMonths}
            onChangeWindow={setHistoryMonths}
            activeMonth={month}
            activeYear={year}
            onSelectPeriod={handleSelectPeriod}
            isLoading={historyQuery.isLoading}
            isError={historyQuery.isError}
            onRetry={() => historyQuery.refetch()}
          />
        </div>
      )}

      {/* Create / Edit Budget Dialog */}
      <BudgetFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        budget={editingBudget}
        defaultType={formDefaultType}
        defaultMonth={month}
        defaultYear={year}
        categories={categories}
        existingOverall={Boolean(overallBudget)}
        existingCategoryIds={existingCategoryIds}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteBudgetDialog
        open={Boolean(deletingBudget)}
        onOpenChange={(open) => {
          if (!open) setDeletingBudget(null);
        }}
        budget={deletingBudget}
        onDeleted={() => {
          if (detailsBudgetId === deletingBudget?._id) {
            setDetailsBudgetId(null);
          }
        }}
      />

      {/* Budget Details Slide-Over Sheet */}
      <BudgetDetailsSheet
        open={Boolean(detailsBudgetId)}
        onOpenChange={(open) => {
          if (!open) setDetailsBudgetId(null);
        }}
        budgetId={detailsBudgetId}
        onEdit={openEditDialog}
        onDelete={setDeletingBudget}
      />
    </div>
  );
}

export default Budgets;
