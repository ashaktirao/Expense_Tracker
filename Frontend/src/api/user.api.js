import { api, authApi } from "./axios.js";

const getUser = async () => {
  const res = await api.get("/users/current-user");
  return res.data;
};

const registerUser = async (formData) => {
  const res = await authApi.post("/users/register", formData);
  return res.data;
};

const verifyUser = async (formData) => {
  const res = await authApi.post("/users/verify-email", formData);
  return res.data;
};

const resendOtp = async (formData) => {
  const res = await authApi.post("/users/resend-otp", formData);
  return res.data;
};

const loginUser = async (formData) => {
  const res = await authApi.post("/users/login", formData);
  return res.data;
};

const logoutUser = async () => {
  const res = await api.post("/users/logout");
  return res.data;
};

// Settings — update profile (supports multipart for avatar)
const updateUser = async (formData) => {
  const res = await api.patch("/users/updateUser", formData);
  return res.data;
};

// Settings — change password
const changePassword = async (payload) => {
  const res = await api.patch("/users/change-password", payload);
  return res.data;
};

// Settings — delete account
const deleteUser = async () => {
  const res = await api.delete("/users/delete-account");
  return res.data;
};

// Support — send support query to admin email (public)
const submitSupportQuery = async (payload) => {
  const res = await authApi.post("/users/support", payload);
  return res.data;
};

export {
  registerUser,
  loginUser,
  getUser,
  verifyUser,
  logoutUser,
  resendOtp,
  updateUser,
  changePassword,
  deleteUser,
  submitSupportQuery,
};
