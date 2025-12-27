"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Lock, CheckCircle2 } from "lucide-react";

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
 */
export default function RoleGuard({ children, allowedRole }: RoleGuardProps) {
  const { user, isAuthenticated, hasHydrated } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated || !user) {
      if (process.env.NODE_ENV === "development") {
        console.log("🔒 RoleGuard: No autenticado, redirigiendo a login");
      }
      router.push("/auth/login");
      return;
    }

    if (!user.role) {
      if (process.env.NODE_ENV === "development") {
        console.warn(
          "⚠️ RoleGuard: Usuario sin rol definido, redirigiendo a login"
        );
      }
      router.push("/auth/login");
      return;
    }

    if (user.role !== allowedRole) {
      const correctDashboard = `/${user.role.toLowerCase()}/dashboard`;
      if (process.env.NODE_ENV === "development") {
        console.log(
          `🔄 RoleGuard: Rol incorrecto. Esperado: ${allowedRole}, Actual: ${user.role}. Redirigiendo a ${correctDashboard}`
        );
      }
      router.push(correctDashboard);
      return;
    }

    if (process.env.NODE_ENV === "development") {
      console.log(`✅ RoleGuard: Acceso permitido para rol ${allowedRole}`);
    }
    setIsChecking(false);
  }, [hasHydrated, isAuthenticated, user, allowedRole, router]);

  // Animación de pasos de carga
  useEffect(() => {
    if (!hasHydrated || isChecking) {
      const interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % 3);
      }, 800);
      return () => clearInterval(interval);
    }
  }, [hasHydrated, isChecking]);

  if (
    !hasHydrated ||
    isChecking ||
    !user ||
    !user.role ||
    user.role !== allowedRole
  ) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/30">
        {/* Animated background gradients */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-30"
          animate={{
            background: [
              "radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.15), transparent 50%)",
              "radial-gradient(circle at 80% 50%, rgba(139, 92, 246, 0.15), transparent 50%)",
              "radial-gradient(circle at 50% 80%, rgba(59, 130, 246, 0.15), transparent 50%)",
              "radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.15), transparent 50%)",
            ],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />

        {/* Main loading card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md"
        >
          <div className="mx-4 overflow-hidden rounded-3xl border border-slate-200/60 bg-white/90 shadow-2xl shadow-slate-900/10 backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/90 dark:shadow-black/30">
            {/* Header with icon */}
            <div className="relative overflow-hidden border-b border-slate-200/60 bg-gradient-to-br from-slate-50/50 to-transparent px-8 py-8 dark:border-slate-700/50 dark:from-slate-800/30">
              <motion.div
                className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-500/10 to-purple-500/10 blur-2xl"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />

              <div className="relative flex items-center justify-center">
                <motion.div
                  className="relative"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/20 via-purple-500/20 to-blue-500/20 blur-xl" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 dark:shadow-indigo-500/50">
                    <Shield className="h-10 w-10 text-white" strokeWidth={2} />
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Content */}
            <div className="px-8 py-8">
              <div className="mb-8 space-y-2 text-center">
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-xl font-semibold tracking-tight text-slate-800 dark:text-slate-100"
                >
                  Verificando acceso
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-sm text-slate-500 dark:text-slate-400"
                >
                  Validando tu sesión y permisos
                </motion.p>
              </div>

              {/* Loading steps */}
              <div className="space-y-4">
                {[
                  { icon: Shield, label: "Autenticación", step: 0 },
                  { icon: Lock, label: "Verificando permisos", step: 1 },
                  { icon: CheckCircle2, label: "Acceso seguro", step: 2 },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="flex items-center gap-4 rounded-xl border border-slate-200/60 bg-slate-50/50 px-4 py-3 transition-all dark:border-slate-700/50 dark:bg-slate-800/30"
                  >
                    <motion.div
                      animate={{
                        scale: loadingStep === item.step ? [1, 1.2, 1] : 1,
                        rotate: loadingStep === item.step ? [0, 360] : 0,
                      }}
                      transition={{ duration: 0.8 }}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        loadingStep >= item.step
                          ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30"
                          : "bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500"
                      }`}
                    >
                      <item.icon className="h-5 w-5" strokeWidth={2.5} />
                    </motion.div>
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium transition-colors ${
                          loadingStep >= item.step
                            ? "text-slate-800 dark:text-slate-200"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {item.label}
                      </p>
                    </div>
                    {loadingStep > item.step && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 25,
                        }}
                      >
                        <CheckCircle2
                          className="h-5 w-5 text-emerald-500"
                          strokeWidth={2.5}
                        />
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Progress bar */}
              <div className="mt-8">
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Subtle hint text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500"
          >
            Esto solo tomará un momento
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}
