"use client";
import React, { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore';

// 🆕 NUEVO: Componente para sincronizar cookie al inicio
function CookieSync() {
    const { token, isAuthenticated } = useAuthStore();
  
    useEffect(() => {
      // Sincronizar localStorage con cookie al cargar la app
      if (typeof window !== 'undefined' && isAuthenticated && token) {
        // Verificar si la cookie existe, si no, crearla
        const hasTokenCookie = document.cookie.includes('token=');
        if (!hasTokenCookie) {
          document.cookie = `token=${token}; path=/; max-age=${24 * 60 * 60}; secure; samesite=strict`;
        }
      }
    }, [token, isAuthenticated]);
  
    return null; // No renderiza nada
  }

export default CookieSync