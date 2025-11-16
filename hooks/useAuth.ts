"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { apiClient } from '@/lib/api';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '@/types/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DoctorProfile, ProfileResponse, UserProfile } from '@/types/profile';
import { toast } from 'sonner';

export const useAuth = () => {
  const { user, isAuthenticated, setAuth, setUserProfile, logout, syncWithCookies } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    syncWithCookies();
  }, [syncWithCookies]);


  
  const loginMutation = useMutation({
    mutationFn: async (data: LoginRequest): Promise<AuthResponse> => {
      const response = await apiClient.post('/auth/login', data);
      return response.data;
    },
    onSuccess: (data) => {
      const user = data.data.user;

      // El token ya viene en una cookie HttpOnly desde el backend
      // No necesitamos manejarlo en el frontend
      setAuth(user);
      setIsRedirecting(true);

      const redirectUrl = user.role === 'ADMIN' ? '/admin/dashboard' : user.role === 'DOCTOR' ? '/doctor/dashboard' : '/patient/dashboard';
      
      // Mostrar spinner por 2.5 segundos antes de redirigir
      setTimeout(() => {
        router.push(redirectUrl);
      }, 2500);
    },
    onError: () => {
      toast.error("Error al iniciar sesión, por favor intenta de nuevo");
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
      // Llamar al endpoint de logout para que el backend limpie las cookies HttpOnly
      try {
        await apiClient.post('/auth/logout');
      } catch (error) {
        console.error('Error en logout del backend:', error);
        // Continuar con el logout local aunque falle el backend
      }
    },
    onSuccess: () => {
      // Limpiar TODO consistentemente
      logout(); // Limpiar Zustand (esto ya intenta borrar la cookie, pero no puede si es HttpOnly)
      queryClient.clear(); // Limpia cache de React Query
      console.log("Logout exitoso - Estado limpiado");
      router.push('/auth/login');
    },
    onError: () => {
      // Aunque falle el backend, limpiamos el estado local y redirigimos
      logout();
      queryClient.clear();
      console.log("Logout con error - Estado limpiado de todas formas");
      router.push('/auth/login');
    },
  });

  const checkAuth = () => {
    if (typeof window === 'undefined') return false;
    
    const cookies = document.cookie.split(';');
    const hasToken = cookies.some(cookie => cookie.trim().startsWith('token='));
    
    return hasToken;
  };


  const profileQuery = useQuery({
      queryKey: ['profile'],
      queryFn: async (): Promise<UserProfile | DoctorProfile> => {
        const { data } = await apiClient.get<ProfileResponse>("/users/profile");
        return data.data;
      },
      enabled: isAuthenticated, // Solo ejecutar cuando el usuario esté autenticado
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
    isRedirecting,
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