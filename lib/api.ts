import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Accept": "application/json; charset=utf-8",
  },
  withCredentials: true, // Envía cookies automáticamente
  // Configuración adicional para UTF-8
  responseType: 'json',
  responseEncoding: 'utf8',
});

// Request interceptor para usar cookies
apiClient.interceptors.request.use((config) => {
  return config;
});

// Response interceptor para manejar errores
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
    
    // Solo manejar errores en el cliente y si no está ya en una página de auth
    const isAuthPage = currentPath.startsWith('/auth/login') || currentPath.startsWith('/auth/register');
    
    if (typeof window !== "undefined" && !isAuthPage) {
      
      if (error.response?.status === 401) {
        console.log("🔐 Sesión expirada o no autorizada");
        
        // Limpiar todo
        localStorage.removeItem('auth-storage');
        document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;";
        
        // Redirigir solo si no está ya en una página de auth
        setTimeout(() => {
          window.location.href = "/auth/login";
        }, 100);
      }
    }
    
    return Promise.reject(error);
  }
);
