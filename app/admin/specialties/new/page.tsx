"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  AlertCircle,
  CheckCircle,
  Stethoscope,
  FileText,
  // ToggleLeft,
  // ToggleRight,
} from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  CreateSpecialtyPayload,
  createSpecialtySchema,
} from "@/lib/validations";
import { useSpecialties } from "@/hooks/useSpecialties";
import { zodResolver } from "@hookform/resolvers/zod";


export default function NewSpecialtyPage() {
  const { createSpecialty, isCreating, createError, isCreated } =
    useSpecialties();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<CreateSpecialtyPayload>({
    resolver: zodResolver(createSpecialtySchema),
    mode: "onChange",
    defaultValues: {
      isActive: true,
    },
  });
  // Obtenemos el valor actual de isActive
  const name = watch('name') || '';
  const description = watch('description') || '';
  const isActive = watch('isActive') ?? true;


  const onSubmit: SubmitHandler<CreateSpecialtyPayload> = (
    data: CreateSpecialtyPayload
  ) => {
    console.log(data);
    createSpecialty(data);
  };

  if (isCreated) {
    return (
      <div className="max-w-2xl mx-auto text-gray-900 dark:text-gray-100">
        <div className="bg-white dark:bg-[#131619] rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            ¡Especialidad Creada!
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            La especialidad &quot;{name}&quot; ha sido creada
            exitosamente. Serás redirigido en unos segundos.
          </p>
          <div className="w-6 h-6 border-2 border-green-600 dark:border-green-400 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/specialties"
            className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Especialidades
          </Link>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white dark:bg-[#131619] rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
      >
        {/* Form Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1C2023] rounded-t-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg mr-4">
              <Stethoscope className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Nueva Especialidad Médica
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Completa la información para crear una nueva especialidad
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {createError && (
          <div className="mx-6 mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
            <p className="text-red-700 dark:text-red-200 text-sm font-medium">{createError.message}</p>
          </div>
        )}

        {/* Form */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Name Field */}
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Nombre de la Especialidad{" "}
                <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Stethoscope className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="name"
                  {...register("name")}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                    errors.name
                      ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                  placeholder="Ej: Cardiología, Neurología, Pediatría..."
                  maxLength={50}
                />
              </div>
              {errors.name && (
                <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.name.message}
                </p>
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {name.length}/50 caracteres
              </p>
            </div>

            {/* Description Field */}
            <div className="space-y-2">
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Descripción <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute top-3 left-3 pointer-events-none">
                  <FileText className="h-5 w-5 text-gray-400" />
                </div>
                <textarea
                  id="description"
                  rows={4}
                  {...register("description")}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                    errors.description
                      ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                  placeholder="Describe brevemente qué trata esta especialidad médica..."
                  maxLength={250}
                />
              </div>
              {errors.description && (
                <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.description.message}
                </p>
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {description.length}/250 caracteres
              </p>
            </div>

            {/* Status Toggle */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Estado Inicial
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setValue("isActive", !isActive)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#131619] ${
                    isActive ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-gray-200 transition-transform ${
                      isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {isActive ? (
                    <span className="flex items-center text-green-600 dark:text-green-400">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Activa (disponible para asignar a doctores)
                    </span>
                  ) : (
                    <span className="flex items-center text-gray-500 dark:text-gray-400">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Inactiva (no disponible para asignar)
                    </span>
                  )}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Puedes cambiar este estado después de crear la especialidad
              </p>
            </div>

            {/* Preview Card */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-blue-600 dark:border-blue-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Vista Previa
              </h3>
              <div className="bg-white dark:bg-[#1C2023] rounded-lg p-4 shadow-sm border border-transparent dark:border-gray-700/60">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                      {name || "Nombre de la especialidad"}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {description ||
                        "Descripción de la especialidad médica..."}
                    </p>
                  </div>
                  <div className="ml-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        isActive
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                      }`}
                    >
                      {isActive ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-[#1C2023] border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
          <div className="flex items-center justify-between">
            <Link
              href="/admin/specialties"
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#0D0F10] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2326] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={!isValid || isCreating}
              className={`inline-flex items-center px-6 py-2 text-sm font-medium rounded-lg transition-all ${
                isValid && !isCreating
                  ? "bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 cursor-pointer"
                  : "bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-300 cursor-not-allowed"
              }`}
            >
              {isCreating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Creando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Crear Especialidad
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Help Card */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-1">
              Consejos para crear especialidades
            </h3>
            <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
              <li>
                • Utiliza nombres claros y reconocidos en el ámbito médico
              </li>
              <li>• La descripción debe ser informativa pero concisa</li>
              <li>
                • Puedes crear la especialidad como inactiva y activarla después
              </li>
              <li>• Asegúrate de que no exista ya una especialidad similar</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
