import { api } from "./axios.js";

const getDashboardAnalytics = async (params) => {
  const response = await api.get("/dashboard", { params });
  return response.data;
};

export { getDashboardAnalytics };
