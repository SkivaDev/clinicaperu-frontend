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
 * RoleGuard - Componente de protección por rol
 * 
 * Funcionalidad:
 * 1. Verifica si el usuario está autenticado
 * 2. Verifica si el usuario tiene el rol correcto
 * 3. Redirige al dashboard correcto si el rol no coincide
 * 4. Redirige a login si no está autenticado
 * 
 * Uso:
 * <RoleGuard allowedRole="ADMIN">
 *   <AdminDashboard />
 * </RoleGuard>
 */
export default function RoleGuard({ children, allowedRole }: RoleGuardProps) {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Esperar un momento para que el store se hidrate desde localStorage
    const timer = setTimeout(() => {
      // Si no está autenticado, redirigir a login
      if (!isAuthenticated) {
        console.log("🚫 RoleGuard: Usuario no autenticado, redirigiendo a login");
        router.push("/auth/login");
        return;
      }

      // Si está autenticado pero no tiene usuario en el store, esperar un poco más
      if (!user) {
        console.log("⏳ RoleGuard: Esperando datos de usuario...");
        return;
      }

      // Si el rol no coincide, redirigir al dashboard correcto
      if (user.role !== allowedRole) {
        const correctDashboard = `/${user.role.toLowerCase()}/dashboard`;
        console.log(
          `🚫 RoleGuard: Rol incorrecto. Esperado: ${allowedRole}, Actual: ${user.role}. Redirigiendo a ${correctDashboard}`
        );
        router.push(correctDashboard);
        return;
      }

      // Todo OK, permitir acceso
      console.log(`✅ RoleGuard: Acceso permitido para rol ${allowedRole}`);
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timer);
  }, [isAuthenticated, user, allowedRole, router]);

  // Mostrar loader mientras se verifica
  if (isChecking || !user || user.role !== allowedRole) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-sm text-gray-600">Verificando acceso...</p>
        </div>
      </div>
    );
  }

  // Usuario autenticado con el rol correcto
  return <>{children}</>;
}
