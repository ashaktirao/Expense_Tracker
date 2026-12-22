import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteBudget } from "@/hooks/useBudgets.js";
import { getMonthLabel } from "./budgetUtils.js";

function DeleteBudgetDialog({ open, onOpenChange, budget, onDeleted }) {
  const mutation = useDeleteBudget();

  const label =
    budget?.type === "overall"
      ? budget?.name || "Overall Monthly Budget"
      : budget?.category?.name || budget?.name || "Category budget";

  const periodText = budget ? getMonthLabel(budget.month, budget.year) : "";

  const handleConfirm = () => {
    if (!budget) return;
    mutation.mutate(budget._id, {
      onSuccess: () => {
        onOpenChange(false);
        onDeleted?.();
      },
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete &ldquo;{label}&rdquo;?</AlertDialogTitle>
          <AlertDialogDescription>
            This will remove the budget for{" "}
            <span className="font-medium text-foreground">{periodText}</span>.
            Your recorded expenses will not be deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={mutation.isPending}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            Delete budget
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteBudgetDialog;
