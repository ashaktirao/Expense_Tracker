import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

function BudgetEmptyState({ periodLabel, onCreateOverall, onCreateCategory }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center sm:py-16 dark:border-sidebar-border dark:bg-sidebar">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-myGreenMD/10 text-myGreenMD">
        <Wallet className="size-7" />
      </div>

      <h2 className="font-poppins text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
        Take control of your spending.
      </h2>
      <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
        Create your first budget for {periodLabel} to start tracking your
        monthly expenses and building better financial habits.
      </p>

      <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <Button
          onClick={onCreateOverall}
          className="w-full bg-myGreenMD text-white hover:bg-myGreenLG sm:w-auto"
        >
          <Plus className="size-4" />
          Create overall budget
        </Button>
        <Button
          variant="outline"
          onClick={onCreateCategory}
          className="w-full sm:w-auto"
        >
          <Plus className="size-4" />
          Add category budget
        </Button>
      </div>
    </div>
  );
}

export default BudgetEmptyState;
