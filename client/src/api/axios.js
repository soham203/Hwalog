// ============================================================
// Axios Instance with JWT Interceptors
// ============================================================
// Creates a pre-configured axios instance that:
// 1. Points all requests to the backend API base URL
// 2. Automatically attaches the JWT access token to every request
// 3. If a request fails with 401 (token expired), it automatically
//    tries to refresh the token and retries the original request
// 4. Sends cookies (for the httpOnly refresh token)
// ============================================================

import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true, // Send cookies with every request
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request Interceptor ─────────────────────────────────────
// Before every request, grab the access token from localStorage
// and add it as a Bearer token in the Authorization header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ────────────────────────────────────
// If a response comes back as 401 (unauthorized):
// 1. Try to get a new access token via /auth/refresh
// 2. If refresh succeeds → save new token and retry the original request
// 3. If refresh fails → user needs to log in again
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only try to refresh if it's a 401 AND we haven't already tried
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Here a 401 isn't an expired token: it's a failed refresh or a wrong
      // password, and the page needs to see that error
      if (["/auth/refresh", "/auth/login"].includes(originalRequest.url)) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // If already refreshing, queue this request to retry after
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post("/auth/refresh");
        const newToken = data.accessToken;

        localStorage.setItem("accessToken", newToken);
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        processQueue(null, newToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem("accessToken");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
