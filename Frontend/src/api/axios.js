import axios from "axios";
import { router } from "../main";

// Vite injects VITE_* variables at BUILD time (not runtime).
// Example production value: https://your-backend.onrender.com/api/v1
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api/v1"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const authApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await authApi.post("/users/refresh-tokens");
        return api(originalRequest);
      } catch {
        router.navigate("/");
      }
    }

    return Promise.reject(error);
  },
);

export { api, authApi };
