import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  createBudget,
  deleteBudget,
  getBudgetById,
  getBudgetHistory,
  getBudgets,
  getBudgetSummary,
  updateBudget,
} from "../api/budget.api.js";

const BUDGETS_KEY = ["budgets"];
const DASHBOARD_KEY = ["dashboard"];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

function useBudgets(params, enabled = true) {
  return useQuery({
    queryKey: [...BUDGETS_KEY, "list", params],
    queryFn: () => getBudgets(params),
    select: (res) => res.data,
    placeholderData: (previousData) => previousData,
    enabled,
  });
}

function useBudgetSummary(params, enabled = true) {
  return useQuery({
    queryKey: [...BUDGETS_KEY, "summary", params],
    queryFn: () => getBudgetSummary(params),
    select: (res) => res.data,
    placeholderData: (previousData) => previousData,
    enabled,
  });
}

function useBudgetHistory(params, enabled = true) {
  return useQuery({
    queryKey: [...BUDGETS_KEY, "history", params],
    queryFn: () => getBudgetHistory(params),
    select: (res) => res.data,
    placeholderData: (previousData) => previousData,
    enabled,
  });
}

function useBudgetDetail(id, params, enabled = true) {
  return useQuery({
    queryKey: [...BUDGETS_KEY, "detail", id, params],
    queryFn: () => getBudgetById(id, params),
    select: (res) => res.data,
    enabled: Boolean(id) && enabled,
  });
}

function useCreateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBudget,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: BUDGETS_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });
      toast.success(res?.message || "Budget created");
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "Could not create budget")),
  });
}

function useUpdateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateBudget,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: BUDGETS_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });
      toast.success(res?.message || "Budget updated");
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "Could not update budget")),
  });
}

function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBudget,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: BUDGETS_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEY });
      toast.success(res?.message || "Budget deleted");
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "Could not delete budget")),
  });
}

export {
  BUDGETS_KEY,
  useBudgets,
  useBudgetSummary,
  useBudgetHistory,
  useBudgetDetail,
  useCreateBudget,
  useUpdateBudget,
  useDeleteBudget,
};
