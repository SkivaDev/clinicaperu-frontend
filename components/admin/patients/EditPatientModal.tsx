"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updatePatientSchema } from "@/lib/validations/patient";
import { useUpdatePatient } from "@/hooks/usePatients";
import { PatientListItem } from "@/types/patient";
import { z } from "zod";

type UpdatePatientFormData = z.infer<typeof updatePatientSchema>;

interface EditPatientModalProps {
  open: boolean;
  onClose: () => void;
  patient: PatientListItem | null;
}

export const EditPatientModal: React.FC<EditPatientModalProps> = ({
  open,
  onClose,
  patient,
}) => {
  const updatePatient = useUpdatePatient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdatePatientFormData>({
    resolver: zodResolver(updatePatientSchema),
  });

  useEffect(() => {
    if (patient) {
      reset({
        email: patient.email,
        firstName: patient.firstName,
        lastName: patient.lastName,
        dayOfBirth: patient.dayOfBirth.split("T")[0],
        phone: patient.phone || "",
        gender: patient.gender,
        profileImage: patient.profileImage || "",
        isActive: patient.isActive,
      });
    }
  }, [patient, reset]);

  const onSubmit = async (data: UpdatePatientFormData) => {
    if (!patient) return;

    updatePatient.mutate(
      { id: patient.id, input: data },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
      }
    );
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!open || !patient) return null;

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-sm overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border border-gray-200 dark:border-gray-700 w-full max-w-2xl shadow-2xl rounded-lg bg-white dark:bg-[#131619] mb-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Editar Paciente</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Información del DNI (no editable) */}
          <div className="bg-gray-50 dark:bg-[#0D0F10] border border-gray-200 dark:border-gray-700 p-4 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-medium">DNI:</span> {patient.dni}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              El DNI no puede ser modificado
            </p>
          </div>

          {/* Datos Personales */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Datos Personales
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  {...register("email")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100"
                />
                {errors.email && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Teléfono
                </label>
                <input
                  type="tel"
                  {...register("phone")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100"
                />
                {errors.phone && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombres
                </label>
                <input
                  type="text"
                  {...register("firstName")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100"
                />
                {errors.firstName && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Apellidos
                </label>
                <input
                  type="text"
                  {...register("lastName")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100"
                />
                {errors.lastName && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                    {errors.lastName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Género
                </label>
                <select
                  {...register("gender")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100"
                >
                  <option value="MALE">Masculino</option>
                  <option value="FEMALE">Femenino</option>
                </select>
                {errors.gender && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.gender.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Fecha de Nacimiento
                </label>
                <input
                  type="date"
                  {...register("dayOfBirth")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100"
                />
                {errors.dayOfBirth && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                    {errors.dayOfBirth.message}
                  </p>
                )}
              </div>

              {/* <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  URL de la imagen de perfil
                </label>
                <input
                  type="url"
                  {...register("profileImage")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100"
                  placeholder="https://ejemplo.com/imagen.jpg"
                />
                {errors.profileImage && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                    {errors.profileImage.message}
                  </p>
                )}
              </div> */}
            </div>
          </div>

          {/* Estado */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Estado</h4>
            <div className="flex items-center">
              <input
                type="checkbox"
                {...register("isActive")}
                className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-offset-[#131619]"
              />
              <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Paciente activo
              </label>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Los pacientes inactivos no podrán iniciar sesión
            </p>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={handleClose}
              disabled={updatePatient.isPending}
              className="px-4 py-2 bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium rounded-lg hover:bg-gray-400 dark:hover:bg-gray-600 focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-600/40 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={updatePatient.isPending}
              className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-700 dark:hover:bg-blue-400 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-400/40 transition-colors disabled:opacity-50 flex items-center"
            >
              {updatePatient.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Guardando...
                </>
              ) : (
                "Guardar Cambios"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
