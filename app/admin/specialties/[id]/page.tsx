"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  AlertCircle,
  CheckCircle,
  Stethoscope,
  FileText,
  Users,
  Calendar,
  // History,
  XCircle,
  AlertTriangle,
  Info,
} from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useSpecialty,
  useSpecialties,
  useCanDeactivate,
} from "@/hooks/useSpecialties";
import {
  UpdateSpecialtyPayload,
  updateSpecialtySchema,
} from "@/lib/validations";
// import { AxiosError } from "axios";

interface EditSpecialtyPageProps {
  params: Promise<{ id: string }>;
}

export default function EditSpecialtyPage({ params }: EditSpecialtyPageProps) {
  const { id } = use<{ id: string }>(params);
  const router = useRouter();

  const { data: specialty, isLoading, error: fetchError } = useSpecialty(id);
  const { data: canDeactivateData, refetch: refetchCanDeactivate } =
    useCanDeactivate(id);
  const { updateSpecialty, isUpdating, updateError, isUpdated } =
    useSpecialties();

  const [showDeactivateWarning, setShowDeactivateWarning] = useState(false);
  const [deactivationBlocked, setDeactivationBlocked] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<UpdateSpecialtyPayload>({
    resolver: zodResolver(updateSpecialtySchema),
    mode: "onChange",
  });

  const name = watch("name") || "";
  const description = watch("description") || "";
  const isActive = watch("isActive") ?? true;

  // Reset form when specialty data is loaded
  useEffect(() => {
    if (specialty) {
      reset({
        name: specialty.name,
        description: specialty.description || "",
        isActive: specialty.isActive,
      });
    }
  }, [specialty, reset]);

  // Redirect after successful update
  useEffect(() => {
    if (isUpdated) {
      const timer = setTimeout(() => {
        router.push("/admin/specialties");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isUpdated, router]);

  // 🆕 Validar cuando intente desactivar
  const handleStatusToggle = async () => {
    const newStatus = !isActive;

    // Si intenta desactivar, verificar primero
    if (!newStatus && specialty?.isActive) {
      setShowDeactivateWarning(true);

      // Refetch para obtener datos frescos
      const { data: validationData } = await refetchCanDeactivate();

      if (validationData && !validationData.canDeactivate) {
        setDeactivationBlocked(true);
        return; // No permitir cambiar el toggle
      }
    }

    setValue("isActive", newStatus, { shouldDirty: true });
    setShowDeactivateWarning(false);
    setDeactivationBlocked(false);
  };

  const onSubmit: SubmitHandler<UpdateSpecialtyPayload> = async (data) => {
    if (!id) return;

    // 🆕 Validación final antes de enviar
    if (data.isActive === false && specialty?.isActive) {
      const { data: validationData } = await refetchCanDeactivate();

      if (validationData && !validationData.canDeactivate) {
        setDeactivationBlocked(true);
        return;
      }
    }

    // Only send changed fields
    const changedData: UpdateSpecialtyPayload = {};

    if (data.name !== specialty?.name) changedData.name = data.name;
    if (data.description !== (specialty?.description || ""))
      changedData.description = data.description;
    if (data.isActive !== specialty?.isActive)
      changedData.isActive = data.isActive;

    updateSpecialty({ id, data: changedData });
  };

  const handleReset = () => {
    if (specialty) {
      reset({
        name: specialty.name,
        description: specialty.description || "",
        isActive: specialty.isActive,
      });
      setShowDeactivateWarning(false);
      setDeactivationBlocked(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // 🆕 Parsear error del backend
  // const getErrorDetails = (error: any) => {
  const getErrorDetails = (error: any) => { // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (error?.response?.data) {
      return {
        message: error.response.data.message || "Error desconocido",
        reasons: error.response.data.reasons || [],
        warnings: error.response.data.warnings || [],
        metadata: error.response.data.metadata,
      };
    }
    return {
      message: error?.message || "Error al actualizar",
      reasons: [],
      warnings: [],
    };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando especialidad...</p>
        </div>
      </div>
    );
  }

  if (fetchError || !specialty) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Error al cargar
          </h1>
          <p className="text-gray-600 mb-6">
            {fetchError?.message || "No se pudo cargar la especialidad"}
          </p>
          <Link href="/admin/specialties">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Volver a Especialidades
            </button>
          </Link>
        </div>
      </div>
    );
  }

  if (isUpdated) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            ¡Especialidad Actualizada!
          </h1>
          <p className="text-gray-600 mb-6">
            Los cambios han sido guardados exitosamente. Serás redirigido en
            unos segundos.
          </p>
          <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  const errorDetails = updateError ? getErrorDetails(updateError) : null;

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

        {isDirty && (
          <div className="flex items-center text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg border border-amber-200 dark:border-amber-800/40">
            <AlertCircle className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">
              Tienes cambios sin guardar
            </span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#1C2023] rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Doctores Totales
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {specialty?.doctorsCount ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2023] rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div
              className={`p-2 rounded-lg ${
                (specialty?.activeDoctorsCount ?? 0) > 0
                  ? "bg-green-100 dark:bg-green-900/20"
                  : "bg-gray-100 dark:bg-gray-800/60"
              }`}
            >
              <Users
                className={`w-6 h-6 ${
                  (specialty?.activeDoctorsCount ?? 0) > 0
                    ? "text-green-600 dark:text-green-400"
                    : "text-gray-400 dark:text-gray-500"
                }`}
              />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Doctores Activos
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {specialty?.activeDoctorsCount ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2023] rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div
              className={`p-2 rounded-lg ${
                (specialty?.upComingAppointmentsCount ?? 0) > 0
                  ? "bg-purple-100 dark:bg-purple-900/20"
                  : "bg-gray-100 dark:bg-gray-800/60"
              }`}
            >
              <Calendar
                className={`w-6 h-6 ${
                  (specialty?.upComingAppointmentsCount ?? 0) > 0
                    ? "text-purple-600 dark:text-purple-400"
                    : "text-gray-400 dark:text-gray-500"
                }`}
              />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Citas Futuras</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {specialty?.upComingAppointmentsCount ?? 0}
              </p>
            </div>
          </div>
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
                Editar Especialidad: {specialty.name}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Modifica la información de la especialidad médica
              </p>
            </div>
          </div>
        </div>

        {/* 🆕 Error Alert - Mejorado */}
        {updateError && errorDetails && (
          <div className="mx-6 mt-6 space-y-3">
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-lg">
              <div className="flex items-start">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">
                    {errorDetails.message}
                  </h3>

                  {errorDetails.reasons.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-red-700 dark:text-red-300">
                        Razones:
                      </p>
                      <ul className="text-sm text-red-700 dark:text-red-200 space-y-1">
                        {errorDetails.reasons.map((reason: string, idx: number) => (
                          <li key={idx} className="flex items-start">
                            <span className="mr-2">•</span>
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {errorDetails.metadata && (
                    <div className="mt-3 pt-3 border-t border-red-200 dark:border-red-800/40">
                      <p className="text-xs font-medium text-red-700 dark:text-red-300 mb-1">
                        Detalles:
                      </p>
                      <div className="grid grid-cols-3 gap-2 text-xs text-red-600 dark:text-red-200">
                        <div>
                          <span className="font-medium">Doctores:</span>{" "}
                          {errorDetails.metadata.totalDoctors}
                        </div>
                        <div>
                          <span className="font-medium">Activos:</span>{" "}
                          {errorDetails.metadata.activeDoctors}
                        </div>
                        <div>
                          <span className="font-medium">Citas:</span>{" "}
                          {errorDetails.metadata.upcomingAppointments}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {errorDetails.warnings.length > 0 && (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-lg">
                <div className="flex items-start">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mr-3 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-amber-700 dark:text-amber-300 mb-1">
                      Advertencias:
                    </p>
                    <ul className="text-sm text-amber-700 dark:text-amber-200 space-y-1">
                      {errorDetails.warnings.map((warning: string, idx: number) => (
                        <li key={idx} className="flex items-start">
                          <span className="mr-2">•</span>
                          <span>{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 🆕 Blocked Deactivation Warning */}
        {/* {deactivationBlocked && canDeactivateData && !canDeactivateData.canDeactivate && (
          <div className="mx-6 mt-6 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
            <div className="flex items-start">
              <XCircle className="w-6 h-6 text-red-600 mr-3 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-red-900 mb-2">
                  No se puede desactivar esta especialidad
                </h3>
                <ul className="text-sm text-red-700 space-y-1 mb-3">
                  {canDeactivateData.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
                {canDeactivateData.metadata && (
                  <div className="bg-red-100 rounded p-2 text-xs text-red-800">
                    <strong>Solución:</strong> Para desactivar esta especialidad, primero debes:
                    {canDeactivateData.metadata.activeDoctors > 0 && (
                      <p>1. Desactivar o reasignar los {canDeactivateData.metadata.activeDoctors} doctor(es) activo(s)</p>
                    )}
                    {canDeactivateData.metadata.upcomingAppointments > 0 && (
                      <p>2. Cancelar o completar las {canDeactivateData.metadata.upcomingAppointments} cita(s) programada(s)</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )} */}

        {/* Form Fields */}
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

            {/* 🆕 Status Toggle - Mejorado */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Estado de la Especialidad
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={handleStatusToggle}
                  disabled={isUpdating}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#131619] ${
                    isActive ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                  } ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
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
                      <XCircle className="w-4 h-4 mr-1" />
                      Inactiva (no disponible para asignar)
                    </span>
                  )}
                </span>
              </div>

              {/* 🆕 Warning when trying to deactivate */}
              {showDeactivateWarning && specialty.isActive && !isActive && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-lg p-3">
                  <div className="flex items-center">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 mr-2 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-amber-800 dark:text-amber-300 text-sm font-medium mb-1">
                        Estás por desactivar esta especialidad
                      </p>
                      <p className="text-amber-700 dark:text-amber-200 text-xs">
                        Esto puede afectar la programación de citas si tiene
                        doctores activos. Asegúrate de cumplir los requisitos
                        antes de guardar.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 🆕 Info card about current status */}
              {/* {canDeactivateData && (
                <div className={`rounded-lg p-3 border ${
                  canDeactivateData.canDeactivate 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start">
                    {canDeactivateData.canDeactivate ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-green-600 mr-2 flex-shrink-0" />
                        <div>
                          <p className="text-green-800 text-sm font-medium">
                            Esta especialidad puede ser desactivada
                          </p>
                          <p className="text-green-700 text-xs mt-1">
                            No tiene doctores activos ni citas futuras programadas
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-red-800 text-sm font-medium mb-1">
                            No se puede desactivar
                            </p>
                          <ul className="text-red-700 text-xs space-y-0.5">
                            {canDeactivateData.reasons.map((reason, idx) => (
                              <li key={idx}>• {reason}</li>
                            ))}
                          </ul>
                          {canDeactivateData.metadata && (
                            <div className="mt-2 text-xs text-red-600">
                              <span className="font-medium">Detalles:</span>{' '}
                              {canDeactivateData.metadata.activeDoctors} doctor(es) activo(s), {' '}
                              {canDeactivateData.metadata.upcomingAppointments} cita(s) futura(s)
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )} */}
              {/* 🆕 Blocked Deactivation Warning */}
              {deactivationBlocked &&
                canDeactivateData &&
                !canDeactivateData.canDeactivate && (
                  <div className="mx-6 mt-6 p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-800/50 rounded-lg">
                    <div className="flex items-start">
                      <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
                      <div className="flex-1">
                        <h3 className="text-sm font-bold text-red-900 dark:text-red-300 mb-2">
                          No se puede desactivar esta especialidad
                        </h3>
                        <ul className="text-sm text-red-700 dark:text-red-200 space-y-1 mb-3">
                          {canDeactivateData.reasons.map((reason, idx) => (
                            <li key={idx} className="flex items-start">
                              <span className="mr-2">•</span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                        {canDeactivateData.metadata && (
                          <div className="bg-red-100 dark:bg-red-900/30 rounded p-2 text-xs text-red-800 dark:text-red-200">
                            <strong>Solución:</strong> Para desactivar esta
                            especialidad, primero debes:
                            {canDeactivateData.metadata.activeDoctors > 0 && (
                              <p>
                                1. Desactivar o reasignar los{" "}
                                {canDeactivateData.metadata.activeDoctors}{" "}
                                doctor(es) activo(s)
                              </p>
                            )}
                            {canDeactivateData.metadata.upcomingAppointments >
                              0 && (
                              <p>
                                2. Cancelar o completar las{" "}
                                {
                                  canDeactivateData.metadata
                                    .upcomingAppointments
                                }{" "}
                                cita(s) programada(s)
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
            </div>

            {/* Preview Card */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-blue-600 dark:border-blue-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                Vista Previa de Cambios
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

            {/* Metadata */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">
                Información del Registro
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500 dark:text-gray-400">ID:</span>
                  <span className="ml-2 font-mono text-gray-900 dark:text-gray-100 text-xs">
                    {specialty.id}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Creado:</span>
                  <span className="ml-2 text-gray-900 dark:text-gray-100">
                    {formatDate(specialty.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Última actualización:</span>
                  <span className="ml-2 text-gray-900 dark:text-gray-100">
                    {formatDate(specialty.updatedAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-[#1C2023] border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                href="/admin/specialties"
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#0D0F10] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2326] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors"
              >
                Cancelar
              </Link>

              {isDirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#0D0F10] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2326] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors"
                >
                  Descartar Cambios
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!isValid || isUpdating || !isDirty}
              className={`inline-flex items-center px-6 py-2 text-sm font-medium rounded-lg transition-all ${
                isValid && !isUpdating && isDirty
                  ? "bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  : "bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-300 cursor-not-allowed"
              }`}
            >
              {isUpdating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isDirty ? "Guardar Cambios" : "Sin Cambios"}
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
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-1">
              Requisitos para desactivar
            </h3>
            <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
              <li>
                • La especialidad NO debe tener doctores activos asociados
              </li>
              <li>• La especialidad NO debe tener citas futuras programadas</li>
              <li>
                • Si cumple ambos requisitos, podrás desactivarla sin problemas
              </li>
              <li>• Los cambios se aplicarán inmediatamente al guardar</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
