"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  AlertCircle,
  CheckCircle,
  Building2,
  MapPin,
  Phone,
  Mail,
  Users,
  Bed,
  Calendar,
  History,
  AlertTriangle,
  X,
} from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  UpdateClinicPayload,
  updateClinicSchema,
} from "@/lib/validations/clinic";
import { useClinic, useClinics, useCanDeactivateClinic } from "@/hooks/useClinics";

interface EditClinicPageProps {
  params: Promise<{ id: string }>;
}

export default function EditClinicPage({ params }: EditClinicPageProps) {
  const { id } = use<{ id: string }>(params);
  const { data, isLoading, error: fetchError } = useClinic(id);
  const clinic = data?.clinic;
  const stats = data?.stats;
  const { updateClinic, isUpdating, updateError, isUpdated } = useClinics();
  const { data: canDeactivateData } = useCanDeactivateClinic(id);
  const { deactivateClinic, isDeactivating, deactivateError, isDeactivated } = useClinics();

  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<UpdateClinicPayload>({
    resolver: zodResolver(updateClinicSchema),
    mode: "onChange",
  });

  // Cargar datos iniciales cuando la clínica esté disponible
  useEffect(() => {
    if (clinic) {
      reset({
        name: clinic.name,
        address: clinic.address,
        ubigeoDist: clinic.ubigeoDist,
        ubigeoProv: clinic.ubigeoProv,
        ubigeoDept: clinic.ubigeoDept,
        phone: clinic.phone || "",
        email: clinic.email || "",
        isActive: clinic.isActive,
      });
    }
  }, [clinic, reset]);

  const name = watch("name") || "";
  const address = watch("address") || "";
  const ubigeoDist = watch("ubigeoDist") || "";
  const ubigeoProv = watch("ubigeoProv") || "";
  const ubigeoDept = watch("ubigeoDept") || "";
  const phone = watch("phone") || "";
  const email = watch("email") || "";
  const isActive = watch("isActive") ?? true;

  const onSubmit: SubmitHandler<UpdateClinicPayload> = async (data) => {
    if (!clinic) return;

    // Si está intentando desactivar, mostrar modal
    if (clinic.isActive && data.isActive === false) {
      setShowDeactivateModal(true);
      return;
    }

    // Solo enviar campos cambiados
    const changedData: UpdateClinicPayload = {};

    if (data.name !== clinic.name) changedData.name = data.name;
    if (data.address !== clinic.address) changedData.address = data.address;
    if (data.ubigeoDist !== clinic.ubigeoDist) changedData.ubigeoDist = data.ubigeoDist;
    if (data.ubigeoProv !== clinic.ubigeoProv) changedData.ubigeoProv = data.ubigeoProv;
    if (data.ubigeoDept !== clinic.ubigeoDept) changedData.ubigeoDept = data.ubigeoDept;
    if (data.phone !== (clinic.phone || "")) changedData.phone = data.phone;
    if (data.email !== (clinic.email || "")) changedData.email = data.email;
    if (data.isActive !== clinic.isActive) changedData.isActive = data.isActive;

    updateClinic({ id: clinic.id, data: changedData });
  };

  const handleDeactivate = () => {
    if (clinic) {
      deactivateClinic(clinic.id);
      setShowDeactivateModal(false);
    }
  };

  const handleReset = () => {
    if (clinic) {
      reset({
        name: clinic.name,
        address: clinic.address,
        ubigeoDist: clinic.ubigeoDist,
        ubigeoProv: clinic.ubigeoProv,
        ubigeoDept: clinic.ubigeoDept,
        phone: clinic.phone || "",
        email: clinic.email || "",
        isActive: clinic.isActive,
      });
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-900 dark:text-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Cargando clínica...</p>
        </div>
      </div>
    );
  }

  if (fetchError && !clinic) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Error al cargar
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">{fetchError?.message}</p>
          <Link href="/admin/clinics">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors">
              Volver a Clínicas
            </button>
          </Link>
        </div>
      </div>
    );
  }

  if (isUpdated) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            ¡Clínica Actualizada!
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Los cambios han sido guardados exitosamente.
          </p>
          <Link href="/admin/clinics">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors">
              Volver a Clínicas
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-gray-900 dark:text-gray-100">
      {/* Modal de Desactivación */}
      {showDeactivateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#131619] rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg mr-3">
                    <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    Confirmación de Desactivación
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setShowDeactivateModal(false);
                    setValue("isActive", true, { shouldDirty: false });
                  }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {canDeactivateData && !canDeactivateData.canDeactivate && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <h3 className="font-semibold text-red-800 dark:text-red-300 mb-2 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    No se puede desactivar esta clínica
                  </h3>
                  <ul className="space-y-2 text-sm text-red-700 dark:text-red-300">
                    {canDeactivateData.reasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {canDeactivateData && canDeactivateData.canDeactivate && (
                <>
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                    <p className="text-amber-800 dark:text-amber-300 text-sm">
                      ¿Estás seguro de que deseas desactivar esta clínica? Esta acción desactivará:
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-amber-700 dark:text-amber-300">
                      <li className="flex items-center">
                        <Building2 className="w-4 h-4 mr-2" />
                        La clínica y todas sus salas
                      </li>
                      <li className="flex items-center">
                        <Users className="w-4 h-4 mr-2" />
                        Todos los doctores asignados
                      </li>
                      <li className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Todos los horarios y slots futuros
                      </li>
                    </ul>
                  </div>

                  {canDeactivateData.metadata && (
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 text-center">
                        <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                          {canDeactivateData.metadata.activeDoctors}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Doctores</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 text-center">
                        <Bed className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                          {canDeactivateData.metadata.activeRooms}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Salas</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 text-center">
                        <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                          {canDeactivateData.metadata.futureAppointments}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Citas</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeactivateModal(false);
                  setValue("isActive", true, { shouldDirty: false });
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#0D0F10] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2326] transition-colors"
              >
                Cancelar
              </button>
              {canDeactivateData?.canDeactivate && (
                <button
                  onClick={handleDeactivate}
                  disabled={isDeactivating}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isDeactivating ? "Desactivando..." : "Confirmar Desactivación"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/clinics"
            className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Clínicas
          </Link>
        </div>

        <div className="flex items-center space-x-3">
          {isDirty && (
            <div className="flex items-center text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg border border-amber-200 dark:border-amber-800/60">
              <AlertCircle className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">
                Tienes cambios sin guardar
              </span>
            </div>
          )}

          <Link href={`/admin/clinics/${id}/rooms`}>
            <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800 transition-colors">
              Ver Salas
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      {clinic && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Doctores</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {stats?.activeDoctors || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Bed className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Salas</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {stats?.activeRooms || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Citas</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats?.totalActiveAppointments || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <History className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Actualizada</p>
                <p className="text-xs font-bold text-gray-900 dark:text-gray-200">
                  {formatDate(clinic.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg"
      >
        {/* Form Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1C2023] rounded-t-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg mr-4">
              <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Editar Clínica: {clinic?.name}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Modifica la información de la clínica
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {updateError && (
          <div className="mx-6 mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
            <p className="text-red-700 dark:text-red-200 text-sm font-medium">
              {updateError.message}
            </p>
          </div>
        )}

        {/* Form Fields */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-blue-600 dark:border-blue-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
                Información Básica
              </h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Nombre de la Clínica <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-gray-400" />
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
                      placeholder="Ej: Clínica San Juan, Centro Médico El Sol..."
                      maxLength={100}
                    />
                  </div>
                  {errors.name && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.name.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {name.length}/100 caracteres
                  </p>
                </div>
              </div>
            </div>

            {/* Location Information */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-green-600 dark:border-green-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
                Ubicación
              </h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Dirección <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="address"
                      {...register("address")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.address
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="Ej: Av. Universitaria 1234, Jr. Las Flores 567..."
                      maxLength={200}
                    />
                  </div>
                  {errors.address && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.address.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {address.length}/200 caracteres
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="district"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Distrito <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="district"
                      {...register("ubigeoDist")}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.ubigeoDept
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="Ej: Lima"
                      maxLength={50}
                    />
                    {errors.ubigeoDept && (
                      <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.ubigeoDept.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-purple-600 dark:border-purple-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
                Información de Contacto
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Teléfono
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      {...register("phone")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.phone
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="Ej: 01-234-5678, +51 987-654-321"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      {...register("email")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.email
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="contacto@clinica.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Status Toggle */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Estado de la Clínica
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() =>
                    setValue("isActive", !isActive, { shouldDirty: true })
                  }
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
                      Activa (disponible para operaciones)
                    </span>
                  ) : (
                    <span className="flex items-center text-gray-500 dark:text-gray-400">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Inactiva (no disponible para operaciones)
                    </span>
                  )}
                </span>
              </div>

              {/* Advertencia si tiene doctores/salas/citas */}
              {clinic && clinic.isActive && !isActive && canDeactivateData && !canDeactivateData.canDeactivate && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                  <div className="flex items-start">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 mr-2 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-amber-700 dark:text-amber-300">
                      <p className="font-medium mb-1">No se puede desactivar esta clínica:</p>
                      <ul className="space-y-0.5 ml-2">
                        {canDeactivateData.reasons.map((reason, idx) => (
                          <li key={idx}>• {reason}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Metadata */}
            {clinic && (
              <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">
                  Información del Registro
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">ID:</span>
                    <span className="ml-2 font-mono text-gray-900 dark:text-gray-200">
                      {clinic.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Creado:</span>
                    <span className="ml-2 text-gray-900 dark:text-gray-200">
                      {formatDate(clinic.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-[#1C2023] border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                href="/admin/clinics"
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
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-1">
              Consejos para editar clínicas
            </h3>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Los cambios se aplicarán inmediatamente al guardar</li>
              <li>• Puedes gestionar las salas desde el botón &quot;Ver Salas&quot;</li>
              <li>
                • Desactivar una clínica desactivará también todas sus salas, doctores y horarios
              </li>
              <li>
                • No se puede desactivar una clínica con doctores activos o citas futuras pendientes
              </li>
              <li>
                • La información de contacto es importante para los pacientes
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}