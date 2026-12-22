import { api } from "./axios.js";

const getBudgets = async (params) => {
  const response = await api.get("/budgets", { params });
  return response.data;
};

const getBudgetSummary = async (params) => {
  const response = await api.get("/budgets/summary", { params });
  return response.data;
};

const getBudgetHistory = async (params) => {
  const response = await api.get("/budgets/history", { params });
  return response.data;
};

const getBudgetById = async (id, params) => {
  const response = await api.get(`/budgets/${id}`, { params });
  return response.data;
};

const createBudget = async (payload) => {
  const response = await api.post("/budgets", payload);
  return response.data;
};

const updateBudget = async ({ id, payload }) => {
  const response = await api.patch(`/budgets/${id}`, payload);
  return response.data;
};

const deleteBudget = async (id) => {
  const response = await api.delete(`/budgets/${id}`);
  return response.data;
};

export {
  getBudgets,
  getBudgetSummary,
  getBudgetHistory,
  getBudgetById,
  createBudget,
  updateBudget,
  deleteBudget,
};
