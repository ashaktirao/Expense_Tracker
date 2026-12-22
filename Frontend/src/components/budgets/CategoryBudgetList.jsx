import { useMemo, useState } from "react";
import { LayoutGrid, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryBudgetCard from "./CategoryBudgetCard.jsx";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "over_budget", label: "Over budget" },
  { value: "warning", label: "Approaching" },
  { value: "on_track", label: "On track" },
];

function CategoryBudgetList({
  budgets = [],
  periodLabel,
  onCreateCategoryBudget,
  onEdit,
  onDelete,
  onViewDetails,
}) {
  const [filter, setFilter] = useState("all");

  const counts = useMemo(
    () => ({
      all: budgets.length,
      over_budget: budgets.filter((b) => b.status === "over_budget").length,
      warning: budgets.filter(
        (b) => b.status === "approaching" || b.status === "near_limit",
      ).length,
      on_track: budgets.filter((b) => b.status === "on_track").length,
    }),
    [budgets],
  );

  const filteredBudgets = useMemo(() => {
    if (filter === "over_budget") {
      return budgets.filter((b) => b.status === "over_budget");
    }
    if (filter === "warning") {
      return budgets.filter(
        (b) => b.status === "approaching" || b.status === "near_limit",
      );
    }
    if (filter === "on_track") {
      return budgets.filter((b) => b.status === "on_track");
    }
    return budgets;
  }, [budgets, filter]);

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-poppins text-lg font-semibold text-gray-900 dark:text-white">
            Category budgets
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Track spending limits for individual categories in {periodLabel}.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onCreateCategoryBudget}
          className="w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Add category budget
        </Button>
      </div>

      {budgets.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-10 text-center dark:border-sidebar-border dark:bg-sidebar">
          <div className="flex size-11 items-center justify-center rounded-full bg-myGreenMD/10 text-myGreenMD">
            <LayoutGrid className="size-5" />
          </div>
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              No category budgets yet
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Break down your monthly spending by assigning limits to specific
              categories like Food, Travel, or Shopping.
            </p>
          </div>
          <Button
            size="sm"
            onClick={onCreateCategoryBudget}
            className="mt-1 bg-myGreenMD text-white hover:bg-myGreenLG"
          >
            <Plus className="size-4" />
            Add category budget
          </Button>
        </div>
      ) : (
        <>
          {/* Filter chips */}
          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map((item) => (
              <Button
                key={item.value}
                type="button"
                size="xs"
                variant={filter === item.value ? "default" : "outline"}
                onClick={() => setFilter(item.value)}
                className="gap-1.5"
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 text-[10px] tabular-nums ${
                    filter === item.value
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {counts[item.value]}
                </span>
              </Button>
            ))}
          </div>

          {filteredBudgets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-white px-4 py-8 text-center dark:bg-sidebar">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                No category budgets match this filter
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Switch back to All to see every category budget.
              </p>
              <Button
                variant="outline"
                size="xs"
                className="mt-3"
                onClick={() => setFilter("all")}
              >
                Show all
              </Button>
            </div>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredBudgets.map((budget) => (
                <CategoryBudgetCard
                  key={budget._id}
                  budget={budget}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onViewDetails={onViewDetails}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default CategoryBudgetList;
