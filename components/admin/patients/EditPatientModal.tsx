"use client";

import React, { useEffect, useMemo, useState } from "react";
import { X, AlertTriangle, Loader2, CheckCircle, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updatePatientSchema } from "@/lib/validations/patient";
import { useUpdatePatient, usePatientCanDeactivate } from "@/hooks/usePatients";
import { PatientListItem, CanDeactivatePatientResponse } from "@/types/patient";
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
  const [showDeactivateWarning, setShowDeactivateWarning] = useState(false);
  const [deactivationInfo, setDeactivationInfo] = useState<CanDeactivatePatientResponse | null>(null);
  const [deactivationErrorMessage, setDeactivationErrorMessage] = useState<string | null>(null);
  const [deactivationBlocked, setDeactivationBlocked] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
    setValue,
  } = useForm<UpdatePatientFormData>({
    resolver: zodResolver(updatePatientSchema),
  });

  const {
    data: canDeactivateData,
    refetch: refetchCanDeactivate,
    isFetching: isCheckingDeactivate,
    error: canDeactivateError,
  } = usePatientCanDeactivate(patient?.id, { enabled: false });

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
      setShowDeactivateWarning(false);
      setDeactivationInfo(null);
      setDeactivationErrorMessage(null);
      setDeactivationBlocked(false);
    }
  }, [patient, reset]);

  const isActive = watch("isActive", patient?.isActive ?? true);

  const validationErrorMessage = useMemo(() => {
    if (!canDeactivateError) return null;
    if (canDeactivateError instanceof Error) return canDeactivateError.message;
    // @ts-expect-error unknown error shape
    return canDeactivateError?.response?.data?.message ?? "No se pudo validar la desactivación.";
  }, [canDeactivateError]);

  const onSubmit = async (data: UpdatePatientFormData) => {
    if (!patient) return;

    setDeactivationErrorMessage(null);

    if (data.isActive === false && patient.isActive) {
      let blocked = false;
      const needsValidation = !deactivationInfo || !deactivationInfo.canDeactivate;

      if (needsValidation) {
        const result = await refetchCanDeactivate();

        if (result.error) {
          setDeactivationErrorMessage(
            result.error instanceof Error
              ? result.error.message
              : "No se pudo validar la desactivación. Intenta nuevamente.",
          );
          setShowDeactivateWarning(true);
          setDeactivationBlocked(true);
          blocked = true;
        } else {
          const validation = result.data ?? null;
          setDeactivationInfo(validation);
          if (validation && !validation.canDeactivate) {
            setShowDeactivateWarning(true);
            setDeactivationBlocked(true);
            blocked = true;
          } else {
            setDeactivationBlocked(false);
          }
        }
      } else if (deactivationInfo && !deactivationInfo.canDeactivate) {
        setShowDeactivateWarning(true);
        setDeactivationBlocked(true);
        blocked = true;
      }

      if (blocked) return;
    }

    updatePatient.mutate(
      { id: patient.id, input: data },
      {
        onSuccess: () => {
          reset();
          setShowDeactivateWarning(false);
          setDeactivationInfo(null);
          setDeactivationErrorMessage(null);
          setDeactivationBlocked(false);
          onClose();
        },
      }
    );
  };

  const handleStatusToggle = async () => {
    if (!patient) return;

    const newStatus = !isActive;
    setDeactivationErrorMessage(null);

    let blocked = false;

    if (!newStatus && patient.isActive) {
      setShowDeactivateWarning(true);
      setDeactivationBlocked(false);
      setDeactivationInfo(null);

      const result = await refetchCanDeactivate();

      if (result.error) {
        setDeactivationErrorMessage(
          result.error instanceof Error
            ? result.error.message
            : "No se pudo validar la desactivación. Intenta nuevamente.",
        );
        setDeactivationBlocked(true);
        blocked = true;
      } else {
        const validation = result.data ?? null;
        setDeactivationInfo(validation);

        if (validation && !validation.canDeactivate) {
          setDeactivationBlocked(true);
          blocked = true;
        }
      }
    } else {
      setShowDeactivateWarning(false);
      setDeactivationBlocked(false);
      setDeactivationInfo(null);
      setDeactivationErrorMessage(null);
    }

    if (blocked) return;

    setValue("isActive", newStatus, { shouldDirty: true });
  };

  const handleClose = () => {
    reset();
    setShowDeactivateWarning(false);
    setDeactivationInfo(null);
    setDeactivationErrorMessage(null);
    setDeactivationBlocked(false);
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
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleStatusToggle}
                  disabled={updatePatient.isPending || isCheckingDeactivate}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    isActive ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {isActive ? "Paciente activo" : "Paciente inactivo"}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Los pacientes inactivos no podrán iniciar sesión
              </p>
            </div>

            {showDeactivateWarning && (
              <div className="space-y-3 mt-3">
                {isCheckingDeactivate && (
                  <div className="flex items-center text-sm text-blue-600 dark:text-blue-400">
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Validando si el paciente puede ser desactivado...
                  </div>
                )}

                {(deactivationErrorMessage || validationErrorMessage) && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 mt-0.5" />
                    <span>{deactivationErrorMessage || validationErrorMessage}</span>
                  </div>
                )}

                {deactivationInfo && !deactivationInfo.canDeactivate && (
                  <div className="space-y-3">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                        <div>
                          <p className="text-sm font-semibold text-red-700">
                            No se puede desactivar al paciente actualmente
                          </p>
                          {deactivationInfo.reasons.length > 0 && (
                            <ul className="mt-2 space-y-1 text-sm text-red-700">
                              {deactivationInfo.reasons.map((reason, index) => (
                                <li key={index} className="flex items-start">
                                  <span className="mr-2">•</span>
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-muted/50 rounded-lg text-center">
                        <p className="text-2xl font-bold text-card-foreground">
                          {deactivationInfo.metadata.futureAppointments}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Citas futuras</p>
                      </div>
                    </div>
                  </div>
                )}

                {deactivationInfo && deactivationInfo.canDeactivate && (
                  <div className="space-y-3">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="text-sm font-semibold text-green-700">
                            El paciente puede ser desactivado
                          </p>
                          <p className="text-sm text-green-700 mt-1">
                            No se encontraron citas futuras que bloqueen la desactivación.
                          </p>
                        </div>
                      </div>
                    </div>

                    {deactivationInfo.warnings.length > 0 && (
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-start gap-2">
                          <Info className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="text-sm font-semibold text-blue-700">Consideraciones</p>
                            <ul className="mt-2 space-y-1 text-sm text-blue-700">
                              {deactivationInfo.warnings.map((warning, index) => (
                                <li key={index} className="flex items-start">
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
              </div>
            )}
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
              disabled={updatePatient.isPending || deactivationBlocked}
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
