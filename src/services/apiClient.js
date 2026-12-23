import axios from "axios";
import { TOKEN_STORAGE_KEY } from "../utils/constants";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://backend-appra-crm-xuew.vercel.app/api";

// Simple callback slot so AuthContext can react to 401s without circular imports
let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Attach JWT Bearer token to every outgoing request when available
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API errors centrally and handle 401 Unauthorized responses
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const payload = error.response?.data;
    const requestUrl = error.config?.url || "";

    const isAuthAttempt =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/forgot-password") ||
      requestUrl.includes("/auth/verify-otp") ||
      requestUrl.includes("/auth/reset-password");

    if (status === 401 && !isAuthAttempt) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      if (typeof unauthorizedHandler === "function") {
        unauthorizedHandler();
      }
    }

    const normalizedError = new Error(
      payload?.message ||
        (error.code === "ERR_NETWORK"
          ? "Unable to reach the server. Please check if the backend is running."
          : "Something went wrong. Please try again.")
    );
    normalizedError.status = status;
    normalizedError.errors = Array.isArray(payload?.errors)
      ? payload.errors
      : [];

    return Promise.reject(normalizedError);
  }
);

export default apiClient;
