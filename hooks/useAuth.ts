"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { apiClient } from '@/lib/api';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '@/types/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { DoctorProfile, ProfileResponse, UserProfile } from '@/types/profile';
import { toast } from 'sonner';

export const useAuth = () => {
  const { user, token, isAuthenticated, setAuth, setUserProfile, logout, syncWithCookies } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    syncWithCookies();
  }, [syncWithCookies]);


  
  const loginMutation = useMutation({
    mutationFn: async (data: LoginRequest): Promise<AuthResponse> => {
      const response = await apiClient.post('/auth/login', data);
      return response.data;
    },
    onSuccess: (data) => {
      const token = data.data.access_token;
      const user = data.data.user;

      setAuth(user, token);
      // Para tu middleware
      document.cookie = `token=${token}; path=/; max-age=${24 * 60 * 60}; secure; samesite=strict`;

      const redirectUrl = user.role === 'ADMIN' ? '/admin/dashboard' : user.role === 'DOCTOR' ? '/doctor/dashboard' : '/patient/dashboard';
         
        
      setTimeout(() => router.push(redirectUrl), 3000);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const response = await apiClient.post('/auth/register', data);
      return response.data;
    },
    onSuccess: () => {
      router.push("/auth/login");
      toast.success("Cuenta creada correctamente, por favor ingresa con tus credenciales");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Llamar al endpoint de logout si existe
      // try {
      //   await apiClient.post('/auth/logout');
      // } catch (error) {
      //   console.log('Error en logout del backend:', error);
      // }
      return Promise.resolve();
    },
    onSuccess: () => {
      // Limpiar TODO consistentemente
      logout(); // Limpiar Zustand
      document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;'; // Limpiar cookie
      queryClient.clear(); // Limpia cache de React Query
      router.push('/auth/login');
    },
  });

  const checkAuth = () => {
    if (typeof window === 'undefined') return false;
    
    const cookies = document.cookie.split(';');
    const hasToken = cookies.some(cookie => cookie.trim().startsWith('token='));
    
    // Sincronizar Zustand con cookies
    if (hasToken !== isAuthenticated) {
      syncWithCookies();
    }
    
    return hasToken;
  };


  const profileQuery = useQuery({
      queryKey: ['profile'],
      queryFn: async (): Promise<UserProfile | DoctorProfile> => {
        const { data } = await apiClient.get<ProfileResponse>("/users/profile");
        console.log("SE ESTA HACIENDO CONSULTAS S3 tener cuidado!!! profileQuery.data", data.data);
        return data.data;
      },
      enabled: isAuthenticated || !!token, // Solo ejecutar cuando el usuario esté autenticado
      staleTime: 2 * 60 * 1000, // 2 minutos (la URL prefirmada expira en 5 min)
      retry: 2,
    });

  // Sincronizar perfil con el store cuando los datos cambien
  useEffect(() => {
    if (profileQuery.data) {
      setUserProfile(profileQuery.data);
    }
  }, [profileQuery.data, setUserProfile]);

  return {
    user,
    isAuthenticated: checkAuth(),
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout: logoutMutation.mutate,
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