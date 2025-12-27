"use client";
import React, { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginFormData, loginSchema } from "@/lib/validations";
import { Loader2, AlertCircle, ArrowRight, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "next-themes";
import Link from "next/link";
import { Cardio } from "ldrs/react";
import "ldrs/react/Cardio.css";

const LoginForm = () => {
  const { login, isLoginLoading, loginError, isRedirecting } = useAuth();
  const { theme } = useTheme();
  const [hasTypedDni, setHasTypedDni] = useState(false);
  const [hasTypedPassword, setHasTypedPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Evitar problemas de hidratación
  useEffect(() => {
    setMounted(true);
  }, []);

  // Colores según el tema - usar CSS variables para mejor compatibilidad
  // ldrs acepta cualquier string de color CSS válido
  const primaryColor = "var(--primary)";

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setError,
    clearErrors,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  // Cuando hay un error de login, marcar los campos como error
  useEffect(() => {
    if (loginError) {
      setError("dni", {
        type: "server",
        message: "",
      });
      setError("password", {
        type: "server",
        message: "",
      });
      setHasTypedDni(false);
      setHasTypedPassword(false);
    }
  }, [loginError, setError]);

  // Handlers para limpiar errores cuando el usuario empieza a escribir
  const dniRegister = register("dni");
  const passwordRegister = register("password");

  const handleDniChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dniRegister.onChange(e);
    if (loginError && e.target.value) {
      clearErrors("dni");
      setHasTypedDni(true);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    passwordRegister.onChange(e);
    if (loginError && e.target.value) {
      clearErrors("password");
      setHasTypedPassword(true);
    }
  };

  // SPINNER mientras verifica credenciales
  // if (isLoginLoading) {
  //   return (
  //     <div className="flex items-center justify-center bg-background min-h-[400px]">
  //       <Loader2 className="w-12 h-12 text-primary animate-spin" />
  //     </div>
  //   );
  // }

  // SPINNER con Cardio después de login exitoso, antes de redirigir
  // if (isRedirecting) {
  // if (isLoginLoading) {
  //   return (
  //     <div className="flex flex-col items-center justify-center bg-background min-h-[400px] gap-6">
  //       <Cardio size="80" stroke="4" speed="1.5" color={primaryColor} />
  //       <div className="text-center">
  //         <p className="text-lg font-semibold text-foreground">
  //           Verificando...
  //         </p>
  //         {/* <p className="text-sm text-secondary-foreground mt-2">Preparando tu dashboard</p> */}
  //       </div>
  //     </div>
  //   );
  // }

  const onSubmit: SubmitHandler<LoginFormData> = (data: LoginFormData) => {
    login(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="w-full max-w-[600px] mx-auto py-[32px] flex flex-col gap-4 rounded-4xl text-foreground">
        <h1 className="text-5xl font-bold">Iniciar sesión</h1>
        <p className="text-md font-medium text-wrap text-secondary-foreground mb-8">
          Puedes reservar tus citas médicas el mismo día y puedes pagarla tan
          sólo con un click.
        </p>

        {/* Error de login */}
        {loginError && (
          <div className="flex items-center gap-2 text-error text-sm bg-error/10 p-3 rounded-md border border-error/20">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>
              Por favor, verifica tu DNI y contraseña, y vuelve a intentarlo.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-2 w-full">
          <label
            htmlFor="dni"
            className="font-semibold text-sm text-secondary-foreground"
          >
            Número de documento
          </label>
          <div className="flex items-center">
            <div className="rounded-l-md border w-[100px] bg-input-background border-input-border md:p-2 md:px-4 lg:p-[12px] lg:px-6 font-semibold text-input-text flex-shrink-0">
              DNI
            </div>
            <input
              {...dniRegister}
              id="dni"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={8}
              placeholder="Nro de documento"
              aria-invalid={errors.dni ? "true" : "false"}
              aria-describedby={errors.dni ? "dni-error" : undefined}
              onChange={handleDniChange}
              className={`rounded-r-md w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 border bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                errors.dni ? "border-error focus:border-error" : ""
              }`}
            />
          </div>
          {errors.dni && (
            <span id="dni-error" className="text-error text-sm" role="alert">
              {errors.dni.message || "Este campo es requerido"}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label
            htmlFor="password"
            className="font-semibold text-sm text-secondary-foreground"
          >
            Contraseña
          </label>
          <input
            {...passwordRegister}
            id="password"
            type="password"
            placeholder="Contraseña"
            aria-invalid={errors.password ? "true" : "false"}
            aria-describedby={errors.password ? "password-error" : undefined}
            onChange={handlePasswordChange}
            className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
              errors.password ? "border-error focus:border-error" : ""
            }`}
          />
          {errors.password && (
            <span
              id="password-error"
              className="text-error text-sm"
              role="alert"
            >
              {errors.password.message || "Este campo es requerido"}
            </span>
          )}
        </div>

        <div className="w-full text-center flex gap-2 items-center justify-center">
          <Link
            href="/auth/forgot-password"
            className="text-sm font-semibold cursor-pointer underline text-primary hover:text-primary/80 transition-colors"
          >
            ¿Olvidaste tu DNI o contraseña?
          </Link>
          <ExternalLink size={16} className="w-4 h-4 text-primary" />
        </div>

        {/* Registrarse */}
        <div className="w-full text-center flex gap-2 items-center justify-center">
          <p className="text-sm font-semibold text-secondary-foreground">
            ¿No tienes una cuenta?
          </p>
          <Link
            href="/auth/register"
            className="text-sm font-semibold cursor-pointer text-primary underline hover:text-primary/80 transition-colors"
          >
            Crea uno ahora
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoginLoading}
          className="w-full mx-auto md:p-2 md:px-4 lg:p-[12px] lg:px-6 font-semibold bg-primary text-white rounded-md cursor-pointer hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Ingresar
        </button>
      </div>
    </form>
  );
};

export default LoginForm;
