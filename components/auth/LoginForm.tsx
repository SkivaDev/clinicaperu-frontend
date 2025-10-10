"use client";
import React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginFormData, loginSchema } from "@/lib/validations";
import { CheckCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const LoginForm = () => {
  const { login, isLoginLoading, loginError, isAuthenticated } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  //SPINNER SOLO MIENTRAS VERIFICA
  if (isLoginLoading) {
    return (
      <div className="flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  // SI ESTÁ AUTENTICADO PERO AÚN NO REDIRIGE
  if (isAuthenticated) {
    return (
      <div className="flex items-center justify-center bg-background">
        <div className="text-center">
          <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
          <p>Redirigiendo...</p>
        </div>
      </div>
    );
  }

  const onSubmit: SubmitHandler<LoginFormData> = (data: LoginFormData) => {
    console.log("Login data:", data);
    login(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="w-full max-w-[600px] mx-auto py-[32px] flex flex-col gap-4 rounded-4xl text-foreground">
        <h1 className="text-5xl font-bold">Iniciar sesión</h1>
        <p className="text-md font-medium text-wrap text-secondary-foreground mb-8">
          Puedes reservar tus citas médicas el mismo día y puedes pagarla tan
          sólo con un click.
        </p>
        <div className="flex flex-col gap-2 w-full">
          <p className="font-semibold text-sm text-secondary-foreground">
            Número de documento
          </p>
          <div className="flex items-center">
            <div className="rounded-l-md border w-[100px] bg-input-background border-input-border md:p-2 md:px-4 lg:p-[12px] lg:px-6 font-semibold text-input-text">
              DNI
            </div>
            <input
              {...register("dni", { required: true })}
              type="number"
              placeholder="Nro de documento"
              className="rounded-r-md w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 border bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
            />
          </div>
          {errors.dni && <span className="text-error">This field is required</span>}
        </div>
        <div className="flex flex-col gap-2 w-full">
          <p className="font-semibold text-sm text-secondary-foreground">
            Contraseña
          </p>
          <input
            {...register("password", { required: true })}
            type="password"
            placeholder="Contraseña"
            className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
            />
        </div>
        {errors.password && <span className="text-error">This field is required</span>}
        <div className="w-full text-center">
          <a href="" className="text-sm font-semibold cursor-pointer underline">
            ¿Olvidaste tu contraseña?
          </a>
        </div>
        <button
          type="submit"
          className="w-full mx-auto md:p-2 md:px-4 lg:p-[12px] lg:px-6 font-semibold bg-primary text-white rounded-md cursor-pointer hover:bg-primary/80 transition-colors"
        >
          Ingresar
        </button>
      </div>
    </form>
  );
};

export default LoginForm;
