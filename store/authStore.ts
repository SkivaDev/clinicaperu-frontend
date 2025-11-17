import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User } from "@/types/auth";

/**
 * ✅ SEGURIDAD: Sistema de autenticación con cookies HttpOnly
 * 
 * IMPORTANTE: Las cookies HttpOnly NO son accesibles desde JavaScript.
 * Por lo tanto:
 * - El token JWT se maneja EXCLUSIVAMENTE en cookies HttpOnly (backend)
 * - La autenticación se valida mediante llamadas al backend (/users/profile)
 * - localStorage solo guarda datos no sensibles del usuario (nombre, email, rol)
 * - El estado isAuthenticated se basa en la presencia de usuario en localStorage
 * 
 * Flujo de autenticación:
 * 1. Login → Backend establece cookies HttpOnly → Guardar user en store
 * 2. Navegación → RoleGuard verifica user en store → Permite acceso
 * 3. API calls → Cookies se envían automáticamente → Backend valida
 * 4. 401 → Interceptor intenta refresh → Si falla, limpia store y redirige
 */
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setUserProfile: (profileData: Partial<User>) => void;
  setAuth: (user: User) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setHasHydrated: (state: boolean) => {
        set({ _hasHydrated: state });
      },

      setAuth: (user: User) => {
        set({
          user,
          isAuthenticated: true,
        });
      },

      setUserProfile: (profileData: Partial<User>) =>
        set((state) => ({
          user: state.user
            ? ({ ...state.user, ...profileData } as User)
            : (profileData as User),
        })),

      logout: () => {
        // Solo limpiamos el estado local
        // El backend se encarga de invalidar las cookies HttpOnly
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
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        // Marcar como hidratado cuando termine de cargar desde localStorage
        state?.setHasHydrated(true);
      },
    }
  )
);
