"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

type UserRole = "ADMIN" | "DOCTOR" | "PATIENT";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRole: UserRole;
}

/**
 * RoleGuard - Componente de protección por rol con hidratación correcta
 * 
 * IMPORTANTE: Espera a que Zustand se hidrate desde localStorage antes
 * de tomar decisiones de navegación. Esto evita redirects prematuros.
 * 
 * Funcionalidad:
 * 1. Espera hidratación de Zustand desde localStorage
 * 2. Verifica autenticación (presencia de usuario en store)
 * 3. Verifica rol del usuario
 * 4. Redirige si es necesario, de lo contrario permite acceso
 * 
 * Flujo de seguridad:
 * - Client-side: Este componente (verificación de rol)
 * - Server-side: Backend con @Roles() y guards de NestJS
 * - API calls: Interceptor de axios maneja 401
 */
export default function RoleGuard({ children, allowedRole }: RoleGuardProps) {
  const { user, isAuthenticated, hasHydrated } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // NO tomar decisiones hasta que Zustand se haya hidratado
    if (!hasHydrated) {
      return;
    }

    // Ahora que ya tenemos el estado real desde localStorage...

    // Si no hay usuario, redirigir a login
    if (!isAuthenticated || !user) {
      console.log(" RoleGuard: No autenticado, redirigiendo a login");
      router.push("/auth/login");
      return;
    }

    // Si el usuario no tiene rol definido, redirigir a login para evitar errores
    if (!user.role) {
      console.warn(" RoleGuard: Usuario sin rol definido, redirigiendo a login");
      router.push("/auth/login");
      return;
    }

    // Si el usuario tiene un rol diferente al permitido, redirigir a su dashboard
    if (user.role !== allowedRole) {
      const correctDashboard = `/${user.role.toLowerCase()}/dashboard`;
      console.log(
        ` RoleGuard: Rol incorrecto. Esperado: ${allowedRole}, Actual: ${user.role}. Redirigiendo a ${correctDashboard}`
      );
      router.push(correctDashboard);
      return;
    }

    // Usuario autenticado con el rol correcto
    console.log(` RoleGuard: Acceso permitido para rol ${allowedRole}`);
    setIsChecking(false);
  }, [hasHydrated, isAuthenticated, user, allowedRole, router]);

  // Mostrar loader mientras se hidrata o verifica
  if (!hasHydrated || isChecking || !user || !user.role || user.role !== allowedRole) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 dark:text-blue-400" />
          <p className="text-sm text-gray-600 dark:text-gray-400">Verificando acceso...</p>
        </div>
      </div>
    );
  }

  // Usuario autenticado con el rol correcto
  return <>{children}</>;
}
