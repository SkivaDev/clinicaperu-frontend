"use client";
import React, { useState } from "react";
import { Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/useAuth";
import { RegisterFormData, registerSchema } from "@/lib/validations/auth";
import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";
import Link from "next/link";

const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register: registerUser, isRegisterLoading, registerError } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      gender: "MALE" as const,
      profileImage: null,
      phone: "",
    },
  });

  // Observar el valor del password para el indicador de fortaleza
  const watchedPassword = watch("password", "");

  const onSubmit: SubmitHandler<RegisterFormData> = (
    data: RegisterFormData
  ) => {
    const { confirmPassword, ...payload } = data;
    if (payload.dayOfBirth) {
      payload.dayOfBirth = new Date(payload.dayOfBirth).toISOString();
    }

    registerUser(payload);
  };

  if (isRegisterLoading) {
    return (
      <div className="flex items-center justify-center bg-background min-h-[400px]">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="w-full max-w-[600px] mx-auto py-[32px] flex flex-col gap-4 rounded-4xl text-foreground">
        <h1 className="text-5xl font-bold">Crear cuenta</h1>
        <p className="text-md font-medium text-wrap text-secondary-foreground mb-8">
          Regístrate en el sistema médico para acceder a todos nuestros servicios.
        </p>

        {/* Error de registro */}
        {registerError && (
          <div className="flex items-center gap-2 text-error text-sm bg-error/10 p-3 rounded-md border border-error/20">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{(registerError as Error).message || "Error al registrar. Intenta nuevamente."}</span>
          </div>
        )}

        {/* Nombres y Apellidos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="firstName" className="font-semibold text-sm text-secondary-foreground">
              Nombres
            </label>
            <input
              {...register("firstName")}
              id="firstName"
              placeholder="Nombres"
              aria-invalid={errors.firstName ? "true" : "false"}
              aria-describedby={errors.firstName ? "firstName-error" : undefined}
              className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                errors.firstName ? "border-error focus:border-error" : ""
              }`}
            />
            {errors.firstName && (
              <span id="firstName-error" className="text-error text-sm" role="alert">
                {errors.firstName.message}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="lastName" className="font-semibold text-sm text-secondary-foreground">
              Apellidos
            </label>
            <input
              {...register("lastName")}
              id="lastName"
              placeholder="Apellidos"
              aria-invalid={errors.lastName ? "true" : "false"}
              aria-describedby={errors.lastName ? "lastName-error" : undefined}
              className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                errors.lastName ? "border-error focus:border-error" : ""
              }`}
            />
            {errors.lastName && (
              <span id="lastName-error" className="text-error text-sm" role="alert">
                {errors.lastName.message}
              </span>
            )}
          </div>
        </div>
        {/* DNI y Fecha Nacimiento */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="dni" className="font-semibold text-sm text-secondary-foreground">
              Número de documento
            </label>
            <div className="flex items-center">
              <div className="rounded-l-md border w-[100px] bg-input-background border-input-border md:p-2 md:px-4 lg:p-[12px] lg:px-6 font-semibold text-input-text flex-shrink-0">
                DNI
              </div>
              <input
                {...register("dni")}
                id="dni"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                placeholder="Nro de documento"
                aria-invalid={errors.dni ? "true" : "false"}
                aria-describedby={errors.dni ? "dni-error" : undefined}
                className={`rounded-r-md w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 border bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                  errors.dni ? "border-error focus:border-error" : ""
                }`}
              />
            </div>
            {errors.dni && (
              <span id="dni-error" className="text-error text-sm" role="alert">
                {errors.dni.message}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="dayOfBirth" className="font-semibold text-sm text-secondary-foreground">
              Fecha de Nacimiento
            </label>
            <input
              type="date"
              {...register("dayOfBirth")}
              id="dayOfBirth"
              aria-invalid={errors.dayOfBirth ? "true" : "false"}
              aria-describedby={errors.dayOfBirth ? "dayOfBirth-error" : undefined}
              className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                errors.dayOfBirth ? "border-error focus:border-error" : ""
              }`}
            />
            {errors.dayOfBirth && (
              <span id="dayOfBirth-error" className="text-error text-sm" role="alert">
                {errors.dayOfBirth.message}
              </span>
            )}
          </div>
        </div>

        {/* Teléfono y Género */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="phone" className="font-semibold text-sm text-secondary-foreground">
              Teléfono (opcional)
            </label>
            <input
              {...register("phone")}
              id="phone"
              type="tel"
              placeholder="Teléfono (opcional)"
              aria-invalid={errors.phone ? "true" : "false"}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                errors.phone ? "border-error focus:border-error" : ""
              }`}
            />
            {errors.phone && (
              <span id="phone-error" className="text-error text-sm" role="alert">
                {errors.phone.message}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="gender" className="font-semibold text-sm text-secondary-foreground">
              Género
            </label>
            <select
              {...register("gender")}
              id="gender"
              aria-invalid={errors.gender ? "true" : "false"}
              aria-describedby={errors.gender ? "gender-error" : undefined}
              className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                errors.gender ? "border-error focus:border-error" : ""
              }`}
            >
              <option value="MALE">Masculino</option>
              <option value="FEMALE">Femenino</option>
            </select>
            {errors.gender && (
              <span id="gender-error" className="text-error text-sm" role="alert">
                {errors.gender.message}
              </span>
            )}
          </div>
        </div>

        {/* Email */}
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="email" className="font-semibold text-sm text-secondary-foreground">
            Correo electrónico <span className="text-error">*</span>
          </label>
          <input
            {...register("email")}
            id="email"
            type="email"
            placeholder="Correo electrónico"
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
              errors.email ? "border-error focus:border-error" : ""
            }`}
          />
          {errors.email && (
            <span id="email-error" className="text-error text-sm" role="alert">
              {errors.email.message}
            </span>
          )}
        </div>

        {/* Contraseña y confirmar contraseña */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="password" className="font-semibold text-sm text-secondary-foreground">
              Contraseña
            </label>
            <div className="relative">
              <input
                {...register("password")}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                aria-invalid={errors.password ? "true" : "false"}
                aria-describedby={errors.password ? "password-error" : undefined}
                className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 pr-10 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                  errors.password ? "border-error focus:border-error" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <span id="password-error" className="text-error text-sm" role="alert">
                {errors.password.message}
              </span>
            )}
            <PasswordStrengthIndicator password={watchedPassword} />
          </div>
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="confirmPassword" className="font-semibold text-sm text-secondary-foreground">
              Confirmar contraseña
            </label>
            <div className="relative">
              <input
                {...register("confirmPassword")}
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirmar contraseña"
                aria-invalid={errors.confirmPassword ? "true" : "false"}
                aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                className={`rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 pr-10 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200 ${
                  errors.confirmPassword ? "border-error focus:border-error" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Ocultar confirmación de contraseña" : "Mostrar confirmación de contraseña"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span id="confirmPassword-error" className="text-error text-sm" role="alert">
                {errors.confirmPassword.message}
              </span>
            )}
          </div>
        </div>

        {/* Link a login */}
        <div className="w-full text-center text-sm">
          <span className="text-secondary-foreground">¿Ya tienes una cuenta? </span>
          <Link 
            href="/auth/login" 
            className="font-semibold text-primary hover:underline transition-colors"
          >
            Inicia sesión
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid || isRegisterLoading}
          className="w-full mx-auto md:p-2 md:px-4 lg:p-[12px] lg:px-6 font-semibold bg-primary text-white rounded-md cursor-pointer hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRegisterLoading ? (
            <Loader2 className="w-5 h-5 animate-spin mx-auto" />
          ) : (
            "Crear cuenta"
          )}
        </button>
      </div>
    </form>
  );
};

export default RegisterForm;
