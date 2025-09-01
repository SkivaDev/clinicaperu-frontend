import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { apiClient } from '@/lib/api';
import type { LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth';
import { useRouter } from 'next/navigation';

export const useAuth = () => {
  const { user, token, isAuthenticated, setAuth, logout } = useAuthStore();
  const router = useRouter();

  const loginMutation = useMutation({
    mutationFn: async (data: LoginRequest): Promise<AuthResponse> => {
      const response = await apiClient.post('/auth/login', data);
      return response.data;
    },
    onSuccess: (data) => {
      const token = data.data.access_token;
      const user = data.data.user;

      setAuth(user, token);
      localStorage.setItem('token', token);
      // Para tu middleware
      document.cookie = `token=${token}; path=/; max-age=${24 * 60 * 60}; secure; samesite=strict`;

      const redirectUrl = user.role === 'ADMIN' ? '/admin/dashboard' : '/patient/dashboard';
      setTimeout(() => router.push(redirectUrl), 2000);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const response = await apiClient.post('/auth/register', data);
      return response.data;
    },
    onSuccess: () => {
      setTimeout(() => router.push("/auth/login"), 2000);
    },
  });

  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await apiClient.get('/auth/profile');
      return response.data;
    },
    enabled: isAuthenticated && !!token,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    user,
    isAuthenticated,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    isLoginLoading: loginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    profile: profileQuery.data,
  };
};


//🔹 RESUMEN 🔹

// custom hook de React llamado useAuth, que combina:

// React Query (useMutation, useQuery) para manejar llamadas a la API.
// Zustand (useAuthStore) para guardar el estado de autenticación.
// apiClient (probablemente Axios configurado) para hacer peticiones HTTP.

// 🔹 ¿Qué hace useAuth?

// Centraliza toda la lógica de autenticación (login, register, perfil) y la expone en un hook reutilizable.
// De esta forma, en cualquier componente puedes hacer:

// const { login, register, user, isAuthenticated, logout, profile } = useAuth();
// y tener todo lo necesario para manejar la sesión.