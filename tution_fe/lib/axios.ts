import axios from "axios";
import { clearAuthSession, getStoredAuthSession, persistAuthSession } from "@/lib/auth";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const refreshClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise: Promise<unknown> | null = null;

function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.split("=")[1] ?? "") : null;
}

api.interceptors.request.use((config) => {
  const xsrfToken = getCookie("XSRF-TOKEN");

  if (xsrfToken) {
    config.headers = config.headers ?? {};
    config.headers["x-xsrf-token"] = xsrfToken;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      const session = getStoredAuthSession();
      if (!session.role || !session.status) {
        clearAuthSession();
        return Promise.reject(error);
      }

      try {
        refreshPromise ??= refreshClient.post("/auth/refresh", {}).finally(() => {
          refreshPromise = null;
        });

        await refreshPromise;

        persistAuthSession({
          role: session.role,
          status: session.status,
          remember: true,
        });

        originalRequest.headers = originalRequest.headers ?? {};
        return api(originalRequest);
      } catch (refreshError) {
        clearAuthSession();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
