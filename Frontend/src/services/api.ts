import axios from "axios";
import { Platform } from "react-native";
import { resolveApiBaseUrl, API_CONFIG } from "@/config/api";

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: API_CONFIG.timeout,
  headers: API_CONFIG.headers,
});

// Helper to format any API error into a clean user-facing message
export const formatApiError = (error: any, defaultMsg: string = "An error occurred"): string => {
  if (!error) return defaultMsg;

  // 1. Network / connectivity error (server unreachable)
  if (!error.response) {
    const currentUrl = resolveApiBaseUrl();
    if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
      return `Request timed out. The server at ${currentUrl} took too long to respond.`;
    }
    return `Cannot connect to AVERRA server at ${currentUrl}. Please ensure your mobile device and computer are on the same Wi-Fi network and the backend server is running.`;
  }

  // 2. Structured express-validator field error array
  const errors = error.response.data?.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    const first = errors[0];
    return first.message || first.msg || defaultMsg;
  }

  // 3. Backend message string
  if (error.response.data?.message) {
    return error.response.data.message;
  }

  // 4. HTTP status fallbacks
  switch (error.response.status) {
    case 400:
      return "Invalid request. Please check your inputs.";
    case 401:
      return "Invalid credentials or session expired. Please sign in again.";
    case 403:
      return "Access denied. Your account does not have permission or is suspended.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "An account with these details already exists.";
    case 500:
      return "Internal server error. Please try again shortly.";
    default:
      return defaultMsg;
  }
};

// Request interceptor - attach access token & ensure latest baseURL
api.interceptors.request.use(
  async (config) => {
    config.baseURL = resolveApiBaseUrl();
    const { tokenStorage } = await import("@/utils/tokenStorage");
    const token = await tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh on 401
let isRefreshing = false;
let refreshSubscribers: ((token: string | null) => void)[] = [];

const onTokenRefreshed = (token: string | null) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

const dispatchAuthExpired = () => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:expired"));
  }
};

const addRefreshSubscriber = (callback: (token: string | null) => void) => {
  refreshSubscribers.push(callback);
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { tokenStorage } = await import("@/utils/tokenStorage");
    const originalRequest = error.config;

    // Do not attempt refresh on auth endpoints (login, register, refresh itself)
    const isAuthRoute =
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/register") ||
      originalRequest?.url?.includes("/auth/refresh");

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;
        const refreshToken = await tokenStorage.getRefreshToken();

        if (refreshToken) {
          try {
            const currentBase = resolveApiBaseUrl();
            const response = await axios.post(
              `${currentBase}/auth/refresh`,
              { refreshToken },
              { headers: { "Content-Type": "application/json" } }
            );

            const { accessToken, refreshToken: newRefreshToken } = response.data.data;
            await tokenStorage.setToken(accessToken);
            await tokenStorage.setRefreshToken(newRefreshToken);
            isRefreshing = false;
            onTokenRefreshed(accessToken);
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
          } catch (refreshError) {
            isRefreshing = false;
            await tokenStorage.clearTokens();
            dispatchAuthExpired();
            return Promise.reject(refreshError);
          }
        } else {
          isRefreshing = false;
          await tokenStorage.clearTokens();
          dispatchAuthExpired();
          return Promise.reject(error);
        }
      }

      return new Promise((resolve) => {
        addRefreshSubscriber((token) => {
          if (token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          } else {
            resolve(Promise.reject(error));
          }
        });
      });
    }

    return Promise.reject(error);
  }
);

export default api;
