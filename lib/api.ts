import axios from "axios";
import { useAuthStore } from "@/store/authStore";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

/**
 * ✅ Helper para limpiar estado de autenticación y redirigir
 * Limpia Zustand antes de redirigir para evitar inconsistencias
 */
const clearAuthAndRedirect = () => {
  useAuthStore.getState().logout();
  window.location.href = "/auth/login";
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    Accept: "application/json; charset=utf-8",
  },
  withCredentials: true, // Envía cookies automáticamente
  // Configuración adicional para UTF-8
  responseType: "json",
  responseEncoding: "utf8",
});

// Request interceptor para usar cookies
apiClient.interceptors.request.use((config) => {
  return config;
});

// Response interceptor para manejar errores
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      const isAuthPage =
        currentPath.startsWith("/auth/login") ||
        currentPath.startsWith("/auth/register");

      const originalRequest = error.config as typeof error.config & {
        _retry?: boolean;
      };
      const isRefreshRequest = originalRequest?.url?.includes("/auth/refresh");
      const alreadyRetried = originalRequest?._retry;

      if (!isAuthPage && error.response?.status === 401) {
        // Evitar bucles: no intentar refresh sobre el propio endpoint /auth/refresh
        // y solo intentar una vez por request
        if (!isRefreshRequest && !alreadyRetried) {
          try {
            originalRequest._retry = true;
            // Intentar refrescar token
            await apiClient.post("/auth/refresh");
            // Reintentar request original
            return apiClient.request(originalRequest);
          } catch {
            // ✅ Si falla el refresh, limpiar estado y redirigir
            clearAuthAndRedirect();
          }
        } else {
          // ✅ Si ya se intentó o es /auth/refresh, limpiar estado y redirigir
          clearAuthAndRedirect();
        }
      }
    }

    return Promise.reject(error);
  }
);
