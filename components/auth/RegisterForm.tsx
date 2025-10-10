"use client";
import React, { useState } from "react";
import { Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/useAuth";
import { RegisterFormData, registerSchema } from "@/lib/validations/auth";


const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register: registerUser, isRegisterLoading, registerError } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange", // validación en tiempo real
    defaultValues: { 
      gender: "MALE" as const,
      profileImage: null,
      phone: "",
      email: ""
    },
  });


  const onSubmit: SubmitHandler<RegisterFormData> = (
    data: RegisterFormData
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { confirmPassword, ...payload } = data; // quitamos confirmPassword
    if (payload.dayOfBirth) {
      payload.dayOfBirth = new Date(payload.dayOfBirth).toISOString();
    }
    
    // Ensure email is not undefined for the API
    const registerData = {
      ...payload,
      email: payload.email || ""
    };
    
    console.log(registerData);
    registerUser(registerData);
  };

  if (isRegisterLoading) {
    return (
      <div className="flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="w-full max-w-[600px] mx-auto py-[32px] flex flex-col gap-4 rounded-4xl text-foreground">
        <h1 className="text-5xl font-bold">Crear cuenta</h1>
        <p className="text-md font-medium text-wrap text-secondary-foreground mb-8">
          Regístrate en el sistema médico para acceder a todos nuestros servicios.
        </p>

        {/* Nombres y Apellidos */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Nombres
            </p>
            <input
              {...register("firstName")}
              placeholder="Nombres"
              className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
            />
            {errors.firstName && <span className="text-error">{errors.firstName.message}</span>}
          </div>
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Apellidos
            </p>
            <input
              {...register("lastName")}
              placeholder="Apellidos"
              className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
            />
            {errors.lastName && <span className="text-error">{errors.lastName.message}</span>}
          </div>
        </div>
        {/* DNI y Fecha Nacimiento */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Número de documento
            </p>
            <div className="flex items-center">
              <div className="rounded-l-md border w-[100px] bg-input-background border-input-border md:p-2 md:px-4 lg:p-[12px] lg:px-6 font-semibold text-input-text">
                DNI
              </div>
              <input
                {...register("dni")}
                type="number"
                placeholder="Nro de documento"
                className="rounded-r-md w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 border bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
              />
            </div>
            {errors.dni && <span className="text-error">{errors.dni.message}</span>}
          </div>
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Fecha de Nacimiento
            </p>
            <input
              type="date"
              {...register("dayOfBirth")}
              className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
            />
            {errors.dayOfBirth && <span className="text-error">{errors.dayOfBirth.message}</span>}
          </div>
        </div>

        {/* Teléfono y Género */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Teléfono (opcional)
            </p>
            <input
              {...register("phone")}
              placeholder="Teléfono (opcional)"
              className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
            />
            {errors.phone && <span className="text-error">{errors.phone.message}</span>}
          </div>
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Género
            </p>
            <select
              {...register("gender")}
              className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
            >
              <option value="MALE">Masculino</option>
              <option value="FEMALE">Femenino</option>
            </select>
            {errors.gender && <span className="text-error">{errors.gender.message}</span>}
          </div>
        </div>

        {/* Email */}
        <div className="flex flex-col gap-2 w-full">
          <p className="font-semibold text-sm text-secondary-foreground">
            Correo electrónico (opcional)
          </p>
          <input
            {...register("email")}
            type="email"
            placeholder="Correo electrónico"
            className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
          />
          {errors.email && <span className="text-error">{errors.email.message}</span>}
        </div>

        {/* Contraseña y confirmar contraseña */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Contraseña
            </p>
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 pr-10 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && <span className="text-error">{errors.password.message}</span>}
          </div>
          <div className="flex flex-col gap-2 w-full">
            <p className="font-semibold text-sm text-secondary-foreground">
              Confirmar contraseña
            </p>
            <div className="relative">
              <input
                {...register("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirmar contraseña"
                className="rounded-md border w-full md:p-2 md:px-4 lg:p-[12px] lg:px-6 pr-10 bg-input-background border-input-border text-input-text focus:border-input-focus-border focus:shadow-[0_0_0_4px_var(--input-focus-shadow)] focus:outline-none transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && <span className="text-error">{errors.confirmPassword.message}</span>}
          </div>
        </div>


        {/* Error API */}
        { registerError && (
          <div className="flex items-center gap-2 text-error text-sm">
            <AlertCircle size={16} /> {(registerError as Error).message}
          </div>
        )}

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
