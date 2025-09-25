"use client";

import React, { use } from "react";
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
} from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  UpdateClinicPayload,
  updateClinicSchema,
} from "@/lib/validations/clinic";
import { useClinic, useClinics } from "@/hooks/useClinics";

interface EditClinicPageProps {
  params: Promise<{ id: string }>;
}

export default function EditClinicPage({ params }: EditClinicPageProps) {
  const { id } = use<{ id: string }>(params);
  const { data: clinic, isLoading, error: fetchError } = useClinic(id);
  const { updateClinic, isUpdating, updateError, isUpdated } = useClinics();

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

  //Watch form values
  const name = watch("name") || "";
  const address = watch("address") || "";
//   const ubigeoDist = watch("ubigeoDist") || "";
//   const ubigeoProv = watch("ubigeoProv") || "";
//   const ubigeoDept = watch("ubigeoDept") || "";
//   const phone = watch("phone") || "";
//   const email = watch("email") || "";
  const isActive = watch("isActive") ?? true;

  const onSubmit: SubmitHandler<UpdateClinicPayload> = async (data) => {
    if (!clinic) return;

    // Only send changed fields
    const changedData: UpdateClinicPayload = {};

    if (data.name !== clinic.name) changedData.name = data.name;
    if (data.address !== clinic.address) changedData.address = data.address;
    if (data.ubigeoDist !== clinic.ubigeoDist)
      changedData.ubigeoDist = data.ubigeoDist;
    if (data.ubigeoProv !== clinic.ubigeoProv)
      changedData.ubigeoProv = data.ubigeoProv;
    if (data.ubigeoDept !== clinic.ubigeoDept)
      changedData.ubigeoDept = data.ubigeoDept;
    if (data.phone !== (clinic.phone || "")) changedData.phone = data.phone;
    if (data.email !== (clinic.email || "")) changedData.email = data.email;
    if (data.isActive !== clinic.isActive) changedData.isActive = data.isActive;

    updateClinic({ id: clinic.id, data: changedData });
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
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando clínica...</p>
        </div>
      </div>
    );
  }

  if (fetchError && !clinic) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Error al cargar
          </h1>
          <p className="text-gray-600 mb-6">{fetchError?.message}</p>
          <Link href="/admin/clinics">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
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
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            ¡Clínica Actualizada!
          </h1>
          <p className="text-gray-600 mb-6">
            Los cambios han sido guardados exitosamente.
          </p>
          <Link href="/admin/clinics">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Volver a Clínicas
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/clinics"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Clínicas
          </Link>
        </div>

        <div className="flex items-center space-x-3">
          {isDirty && (
            <div className="flex items-center text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
              <AlertCircle className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">
                Tienes cambios sin guardar
              </span>
            </div>
          )}

          <Link href={`/admin/clinics/${id}/rooms`}>
            <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 focus:ring-4 focus:ring-purple-300 transition-colors">
              Ver Salas
            </button>
          </Link>
        </div>
      </div>

      {/* Success Alert */}
      {isUpdated && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <p className="text-green-700 font-medium">
              ¡Clínica actualizada correctamente!
            </p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      {clinic && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Doctores</p>
                {/* <p className="text-2xl font-bold text-gray-900">{clinic.doctorCount}</p> */}
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Bed className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Salas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {clinic.rooms?.length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Citas</p>
                {/* <p className="text-2xl font-bold text-gray-900">{clinic.appointmentCount}</p> */}
                <p className="text-2xl font-bold text-gray-900">{0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <History className="w-6 h-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Actualizada</p>
                <p className="text-xs font-bold text-gray-900">
                  {formatDate(clinic.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-lg shadow-lg"
      >
        {/* Form Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-4">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Editar Clínica: {clinic?.name}
              </h1>
              <p className="text-sm text-gray-600">
                Modifica la información de la clínica
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {updateError && (
          <div className="mx-6 mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">
              {updateError.message}
            </p>
          </div>
        )}

        {/* Form Fields */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-blue-600">
              <h3 className="text-sm font-medium text-gray-900 mb-4">
                Información Básica
              </h3>

              <div className="space-y-4">
                {/* Name Field */}
                <div className="space-y-2">
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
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
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.name
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="Ej: Clínica San Juan, Centro Médico El Sol..."
                      maxLength={100}
                    />
                  </div>
                  {errors.name && (
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.name.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {name.length}/100 caracteres
                  </p>
                </div>
              </div>
            </div>

            {/* Location Information */}
            <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-green-600">
              <h3 className="text-sm font-medium text-gray-900 mb-4">
                Ubicación
              </h3>

              <div className="space-y-4">
                {/* Address */}
                <div className="space-y-2">
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-gray-700"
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
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.address
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="Ej: Av. Universitaria 1234, Jr. Las Flores 567..."
                      maxLength={200}
                    />
                  </div>
                  {errors.address && (
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.address.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {address.length}/200 caracteres
                  </p>
                </div>

                {/* District, Province, Department Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="district"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Distrito <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="district"
                      {...register("ubigeoDist")}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.ubigeoDist
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="Ej: San Miguel"
                      maxLength={50}
                    />
                    {errors.ubigeoDist && (
                      <p className="text-red-600 text-sm flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.ubigeoDist.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="province"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Provincia <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="province"
                      {...register("ubigeoProv")}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.ubigeoProv
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="Ej: Lima"
                      maxLength={50}
                    />
                    {errors.ubigeoProv && (
                      <p className="text-red-600 text-sm flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.ubigeoProv.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="department"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Departamento <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="department"
                      {...register("ubigeoDept")}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.ubigeoDept
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="Ej: Lima"
                      maxLength={50}
                    />
                    {errors.ubigeoDept && (
                      <p className="text-red-600 text-sm flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.ubigeoDept.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-purple-600">
              <h3 className="text-sm font-medium text-gray-900 mb-4">
                Información de Contacto
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Phone */}
                <div className="space-y-2">
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700"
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
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.phone
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="Ej: 01-234-5678, +51 987-654-321"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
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
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.email
                          ? "border-red-300 bg-red-50"
                          : "border-gray-300"
                      }`}
                      placeholder="contacto@clinica.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Status Toggle */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Estado de la Clínica
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() =>
                    setValue("isActive", !isActive, { shouldDirty: true })
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    isActive ? "bg-blue-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-sm text-gray-700">
                  {isActive ? (
                    <span className="flex items-center text-green-600">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Activa (disponible para operaciones)
                    </span>
                  ) : (
                    <span className="flex items-center text-gray-500">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Inactiva (no disponible para operaciones)
                    </span>
                  )}
                </span>
              </div>
              {/* TODO: implementar advertencia de doctores asignados */}
              {/* {clinic && clinic.doctorCount > 0 && !isActive && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <div className="flex items-center">
                        <AlertCircle className="w-4 h-4 text-amber-600 mr-2" />
                        <p className="text-amber-700 text-xs">
                          Advertencia: Esta clínica tiene {clinic.doctorCount} doctores asignados. 
                          Desactivarla podría afectar la programación de citas.
                        </p>
                      </div>
                    </div>
                  )} */}
            </div>

            {/* Metadata */}
            {clinic && (
              <div className="bg-gray-50 rounded-lg p-4 border">
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Información del Registro
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">ID:</span>
                    <span className="ml-2 font-mono text-gray-900">
                      {clinic.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Creado:</span>
                    <span className="ml-2 text-gray-900">
                      {formatDate(clinic.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                href="/admin/clinics"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Cancelar
              </Link>

              {isDirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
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
                  ? "bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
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
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-blue-100 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 mb-1">
              Consejos para editar clínicas
            </h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Los cambios se aplicarán inmediatamente al guardar</li>
              <li>• Puedes gestionar las salas desde el botón &quot;Ver Salas&quot;</li>
              <li>
                • Desactivar una clínica puede afectar a los doctores y citas
                asignados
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
