import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

import { API_BASE_URL, API_CONFIG } from "@/config/api";
import { tokenStorage } from "@/utils/tokenStorage";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_CONFIG.timeout,
  headers: API_CONFIG.headers,
});

// Request interceptor: attach auth token
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: centralized error handling
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // Handle 401 - token expired or invalid
    if (error.response?.status === 401) {
      await tokenStorage.removeToken();
      // Only redirect on web; on native, screens check auth state
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
