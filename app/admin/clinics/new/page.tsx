'use client';

import React, { Suspense } from 'react';

import Link from 'next/link';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle, 
  CheckCircle, 
  Building2,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClinicSchema, CreateClinicPayload } from "@/lib/validations/clinic";
import { useClinics } from '@/hooks/useClinics';

function NewClinicPageContent() {

   const { createClinic, isCreating, createError, isCreated } =
      useClinics();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<CreateClinicPayload>({
    resolver: zodResolver(createClinicSchema),
    mode: "onChange",
    defaultValues: {
      isActive: true,
      ubigeoDept: "Lima", // Default value for Peru
    },
  });

  // Watch form values
  const name = watch('name') || '';
  const address = watch('address') || '';
  const ubigeoDist = watch('ubigeoDist') || '';
  const ubigeoProv = watch('ubigeoProv') || '';
  const ubigeoDept = watch('ubigeoDept') || '';
  const phone = watch('phone') || '';
  const email = watch('email') || '';
  const isActive = watch('isActive') ?? true;

  const onSubmit: SubmitHandler<CreateClinicPayload> = async (data) => {
    const sanitizedPayload: CreateClinicPayload = {
      ...data,
      name: data.name.trim(),
      address: data.address.trim(),
      ubigeoDist: data.ubigeoDist.trim(),
      ubigeoProv: data.ubigeoProv.trim(),
      ubigeoDept: data.ubigeoDept.trim(),
      phone: data.phone?.trim() ? data.phone.trim() : undefined,
      email: data.email?.trim() ? data.email.trim().toLowerCase() : undefined,
    };

    createClinic(sanitizedPayload);
  };

  if (isCreated) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            ¡Clínica Creada!
          </h1>
          <p className="text-gray-600 mb-6">
            La clínica &quot;{name}&quot; ha sido creada exitosamente.
            Serás redirigido en unos segundos.
          </p>
          <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto" />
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
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow-lg">
        {/* Form Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-4">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Nueva Clínica</h1>
              <p className="text-sm text-gray-600">
                Completa la información para registrar una nueva clínica
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {createError && (
          <div className="mx-6 mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">{createError.message}</p>
          </div>
        )}

        {/* Form Fields */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-blue-600">
              <h3 className="text-sm font-medium text-gray-900 mb-4">Información Básica</h3>
              
              <div className="grid grid-cols-1 gap-6">
                {/* Name Field */}
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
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
                        errors.name ? "border-red-300 bg-red-50" : "border-gray-300"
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
              <h3 className="text-sm font-medium text-gray-900 mb-4">Ubicación</h3>
              
              <div className="space-y-4">
                {/* Address */}
                <div className="space-y-2">
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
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
                        errors.address ? "border-red-300 bg-red-50" : "border-gray-300"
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
                    <label htmlFor="district" className="block text-sm font-medium text-gray-700">
                      Distrito <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="district"
                      {...register("ubigeoDist")}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.ubigeoDist ? "border-red-300 bg-red-50" : "border-gray-300"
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
                    <label htmlFor="province" className="block text-sm font-medium text-gray-700">
                      Provincia <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="province"
                      {...register("ubigeoProv")}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.ubigeoProv ? "border-red-300 bg-red-50" : "border-gray-300"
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
                    <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                      Departamento <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="department"
                      {...register("ubigeoDept")}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                        errors.ubigeoDept ? "border-red-300 bg-red-50" : "border-gray-300"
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
              <h3 className="text-sm font-medium text-gray-900 mb-4">Información de Contacto (Opcional)</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Phone */}
                <div className="space-y-2">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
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
                        errors.phone ? "border-red-300 bg-red-50" : "border-gray-300"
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
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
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
                        errors.email ? "border-red-300 bg-red-50" : "border-gray-300"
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
                Estado Inicial
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setValue("isActive", !isActive, { shouldDirty: true })}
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
            </div>

            {/* Preview Card */}
            <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-blue-600">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Vista Previa</h3>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="text-lg font-medium text-gray-900">
                      {name || 'Nombre de la clínica'}
                    </h4>
                    <div className="text-sm text-gray-600 mt-1 space-y-1">
                      {address && (
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                          <span>{address}</span>
                        </div>
                      )}
                      {ubigeoDist && ubigeoProv && ubigeoDept && (
                        <div className="text-xs text-gray-500 ml-6">
                          {ubigeoDist}, {ubigeoProv} - {ubigeoDept}
                        </div>
                      )}
                      {phone && (
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 text-gray-400 mr-2" />
                          <span>{phone}</span>
                        </div>
                      )}
                      {email && (
                        <div className="flex items-center">
                          <Mail className="w-4 h-4 text-gray-400 mr-2" />
                          <span>{email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="ml-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <div className="flex items-center justify-between">
            <Link
              href="/admin/clinics"
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Cancelar
            </Link>
            
            <button
              type="submit"
              disabled={!isValid || isCreating}
              className={`inline-flex items-center px-6 py-2 text-sm font-medium rounded-lg transition-all ${
                isValid && !isCreating
                  ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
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
                  Crear Clínica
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
            <h3 className="text-sm font-medium text-blue-900 mb-1">Consejos para registrar clínicas</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• La información de contacto es opcional pero recomendada</li>
              <li>• Verifica que la dirección sea precisa para facilitar la ubicación</li>
              <li>• Puedes crear la clínica como inactiva y activarla después</li>
              <li>• Una vez creada, podrás agregar salas y consultorios</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewClinicPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-96">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
      }
    >
      <NewClinicPageContent />
    </Suspense>
  );
}