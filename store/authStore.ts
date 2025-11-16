import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types/auth";

/**
 * ✅ SEGURIDAD: El token JWT NO se guarda en localStorage
 * - El token se maneja exclusivamente mediante cookies HttpOnly desde el backend
 * - Solo guardamos información no sensible del usuario (nombre, email, rol)
 * - Esto previene ataques XSS que podrían robar el token
 */
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUserProfile: (profileData: Partial<User>) => void;
  setAuth: (user: User) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  syncWithCookies: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      setAuth: (user: User) =>
        set({
          user,
          isAuthenticated: true,
        }),
      setUserProfile: (profileData: Partial<User>) =>
        set((state) => ({
          user: state.user
            ? ({ ...state.user, ...profileData } as User)
            : (profileData as User),
        })),
      logout: () => {
        // Limpiar cookie del token (el backend también debería invalidarla)
        if (typeof window !== "undefined") {
          document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;";
        }
        set({
          user: null,
          isAuthenticated: false,
        });
      },
      updateUser: (userData: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },
      syncWithCookies: () => {
        if (typeof window === "undefined") return;

        const cookies = document.cookie.split(";");
        const tokenCookie = cookies.find((cookie) =>
          cookie.trim().startsWith("token=")
        );
        const hasToken = !!tokenCookie;

        const currentState = get();

        // Si no hay token en cookies pero sí en Zustand → limpiar Zustand
        if (!hasToken && currentState.isAuthenticated) {
          set({ user: null, isAuthenticated: false });
        }

        // Si hay token en cookies pero Zustand aún no lo refleja → marcar autenticado
        if (hasToken && !currentState.isAuthenticated) {
          set({ isAuthenticated: true });
        }
      },
    }),
    {
      name: "auth-storage", // Solo guarda user e isAuthenticated (NO el token)
    }
  )
);
