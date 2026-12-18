import { useQuery } from "@tanstack/react-query";
import { getDashboardAnalytics } from "../api/dashboard.api.js";

const DASHBOARD_KEY = ["dashboard"];

function useDashboard(params, enabled = true) {
  return useQuery({
    queryKey: [...DASHBOARD_KEY, params],
    queryFn: () => getDashboardAnalytics(params),
    select: (res) => res.data,
    placeholderData: (previousData) => previousData,
    enabled,
  });
}

export { useDashboard, DASHBOARD_KEY };
