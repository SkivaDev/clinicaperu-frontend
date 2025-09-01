"use client";
import React, { useState } from "react";
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle, FileUser } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  RegisterFormData,
  RegisterPayload,
  registerSchema,
} from "@/lib/validations";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";

const sedes = [
  { label: "Sede Central", value: "central" },
  { label: "Sede Norte", value: "norte" },
  { label: "Sede Sur", value: "sur" },
  { label: "Sede Este", value: "este" },
  { label: "Sede Oeste", value: "oeste" },
];

const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange", // validación en tiempo real
    defaultValues: { gender: "MALE" as const },
  });

  const mutation = useMutation({
    mutationFn: (data: RegisterPayload) =>
      apiClient.post("/auth/register", data),
    onSuccess: () => {
      setTimeout(() => router.push("/auth//login"), 2000);
    },
  });

  const onSubmit: SubmitHandler<RegisterFormData> = (
    data: RegisterFormData
  ) => {

    const { confirmPassword, ...payload } = data; // quitamos confirmPassword
    if (payload.dayOfBirth) {
      payload.dayOfBirth = new Date(payload.dayOfBirth).toISOString();
    }
    console.log(payload)

    mutation.mutate(payload as RegisterPayload);
  };

  if (mutation.isSuccess) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-green-50">
        <div className="bg-white p-6 rounded-xl shadow-md text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h1 className="text-xl font-bold">¡Registro exitoso!</h1>
          <p className="text-gray-600">Redirigiendo al login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4">
    <div className="w-full max-w-[500px]">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
          <FileUser className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Iniciar Sesión
        </h1>
        <p className="text-gray-600">
          Accede a tu cuenta del sistema médico
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-[600px] space-y-4"
      >
        {/* DNI */}
        <div>
          <label htmlFor="dni">Número de documento</label>
          <input
            {...register("dni")}
            placeholder="DNI"
            className={`w-full border rounded p-2 ${
              errors.dni ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.dni && (
            <p className="text-red-500 text-sm">{errors.dni.message}</p>
          )}
        </div>

        {/* Apellidos */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="fatherSurname">Apellido Paterno</label>
            <input
              {...register("fatherSurname")}
              placeholder="Apellido Paterno"
              className={`w-full border rounded p-2 ${
                errors.fatherSurname ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.fatherSurname && (
              <p className="text-red-500 text-sm">
                {errors.fatherSurname.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="motherSurname">Apellido Materno</label>
            <input
              {...register("motherSurname")}
              placeholder="Apellido Materno"
              className={`w-full border rounded p-2 ${
                errors.motherSurname ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.motherSurname && (
              <p className="text-red-500 text-sm">
                {errors.motherSurname.message}
              </p>
            )}
          </div>
        </div>
        {/* Nombres y  Fecha Nacimiento*/}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="names">Nombres</label>
            <input
              {...register("names")}
              placeholder="Nombres"
              className={`w-full border rounded p-2 ${
                errors.names ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.names && (
              <p className="text-red-500 text-sm">{errors.names.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="dayOfBirth">Fecha Nacimiento</label>
            <input
              type="date"
              {...register("dayOfBirth")}
              placeholder="Fecha Nacimiento"
              className={`w-full border rounded p-2 ${
                errors.dayOfBirth ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.dayOfBirth && (
              <p className="text-red-500 text-sm">
                {errors.dayOfBirth.message}
              </p>
            )}
          </div>
        </div>

        {/* Teléfono y Genero */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="phone">Teléfono (opcional)</label>
            <input
              {...register("phone")}
              placeholder="Teléfono (opcional)"
              className={`w-full border rounded p-2 ${
                errors.phone ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.phone && (
              <p className="text-red-500 text-sm">{errors.phone.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="gender">Genero</label>
            <select
              {...register("gender")}
              className={`w-full border rounded p-2 ${
                errors.gender ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="MALE">Masculino</option>
              <option value="FEMALE">Femenino</option>
            </select>
            {errors.gender && (
              <p className="text-red-500 text-sm">{errors.gender.message}</p>
            )}
          </div>
        </div>

        {/* Sede de clinica y Email */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="sede">Selecciona tu sede</label>
            <select id="sede" className={`w-full border rounded p-2`}>
              <option value="">Selecciona una opción</option>
              {sedes.map((sede) => (
                <option key={sede.value} value={sede.value}>
                  {sede.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="email">Correo</label>
            <input
              {...register("email")}
              type="email"
              placeholder="Correo"
              className={`w-full border rounded p-2 ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>
        </div>

        {/* Contraseña y confirmar contraseña */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="password">Contraseña</label>
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                className={`w-full border rounded p-2 pr-10 ${
                  errors.password ? "border-red-500" : "border-gray-300"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-2 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="confirmPassword">Confirmar contraseña</label>
            <div className="relative">
              <input
                {...register("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirmar contraseña"
                className={`w-full border rounded p-2 pr-10 ${
                  errors.confirmPassword ? "border-red-500" : "border-gray-300"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-2 text-gray-500"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Rol
        <div className="grid grid-cols-2 gap-2">
          <button type="button"
            onClick={() => { router.replace("?role=PATIENT") }}
            className="border p-2 rounded bg-blue-50">
            Paciente
          </button>
          <button type="button"
            onClick={() => { router.replace("?role=ADMIN") }}
            className="border p-2 rounded">
            Administrador
          </button>
        </div> */}

        {/* Error API */}
        {mutation.isError && (
          <div className="flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle size={16} /> {(mutation.error as Error).message}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid || mutation.isPending}
          className="flex justify-center items-center gap-2 w-full py-2 bg-blue-600 text-white rounded cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {mutation.isPending ? (
            "Registrando..."
          ) : (
            <>
              <UserPlus size={16} /> Crear cuenta
            </>
          )}
        </button>
      </form>
    </div>
    </div>
  );
};

export default RegisterForm;
