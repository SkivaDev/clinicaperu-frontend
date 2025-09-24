import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  syncWithCookies: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ 
        user, 
        token, 
        isAuthenticated: true 
      }),
      logout: () => {
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false 
        });
      },
      updateUser: (userData) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },
      syncWithCookies: () => {
        if (typeof window === 'undefined') return;
        
        const cookies = document.cookie.split(';');
        const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
        const hasToken = !!tokenCookie;
        
        const currentState = get();
        
        // Si hay token en cookies pero no en Zustand, o viceversa
        if (hasToken !== currentState.isAuthenticated) {
          if (!hasToken && currentState.isAuthenticated) {
            // Token en Zustand pero no en cookies → limpiar Zustand
            set({ user: null, token: null, isAuthenticated: false });
          }
        }
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);