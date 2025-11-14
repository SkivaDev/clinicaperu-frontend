import React, { useMemo } from "react";
import { AlertCircle, AlertTriangle, Loader2, Info, CheckCircle } from "lucide-react";
import { PatientListItem } from "@/types/patient";
import { useDeactivatePatient, usePatientCanDeactivate } from "@/hooks/usePatients";

interface DeletePatientDialogProps {
  open: boolean;
  onClose: () => void;
  patient: PatientListItem | null;
}

export const DeletePatientDialog: React.FC<DeletePatientDialogProps> = ({
  open,
  onClose,
  patient,
}) => {
  const {
    data: validation,
    isFetching: isValidating,
    error: validationError,
    refetch: refetchValidation,
  } = usePatientCanDeactivate(patient?.id, {
    enabled: Boolean(open && patient?.id),
  });

  const deactivatePatient = useDeactivatePatient();

  const errorMessage = useMemo(() => {
    if (!validationError) return null;
    if (validationError instanceof Error) return validationError.message;
    // @ts-expect-error unknown error shape
    return validationError?.response?.data?.message ?? "No se pudo validar la desactivación.";
  }, [validationError]);

  const handleRetry = () => {
    if (!patient) return;
    refetchValidation();
  };

  const handleConfirm = () => {
    if (!patient) return;

    deactivatePatient.mutate(patient.id, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  if (!open || !patient) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/70 backdrop-blur-sm px-4 py-8">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#131619] shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Desactivar Paciente
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Revisa la validación antes de confirmar la desactivación.
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-sm text-red-700 dark:text-red-300">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div>
              Confirma que deseas desactivar a <span className="font-semibold">{patient.fullName}</span>.
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                El paciente no podrá iniciar sesión mientras esté inactivo.
              </p>
            </div>
          </div>

          <div className="grid gap-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0D0F10] px-4 py-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400">DNI</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">{patient.dni}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400">Email</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">{patient.email || "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400">Total de citas</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {patient.statistics.totalAppointments}
              </span>
            </div>
          </div>

          {isValidating && (
            <div className="flex items-center justify-center py-6 text-sm text-blue-600 dark:text-blue-400">
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Validando si el paciente puede ser desactivado...
            </div>
          )}

          {!isValidating && errorMessage && (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5" />
                <div>
                  <p className="font-semibold">Error de validación</p>
                  <p className="mt-1 text-muted-foreground">{errorMessage}</p>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mt-3 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Reintentar validación
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isValidating && validation && (
            <div className="space-y-3">
              {!validation.canDeactivate && (
                <div className="space-y-3">
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                      <div>
                        <p className="text-sm font-semibold text-destructive">
                          No se puede desactivar al paciente actualmente
                        </p>
                        {validation.reasons.length > 0 && (
                          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                            {validation.reasons.map((reason, index) => (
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
                        {validation.metadata.futureAppointments}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Citas futuras</p>
                    </div>
                  </div>
                </div>
              )}

              {validation.canDeactivate && (
                <div className="space-y-3">
                  <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-success" />
                      <div>
                        <p className="text-sm font-semibold text-success">
                          El paciente puede ser desactivado
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          No se encontraron citas futuras que bloqueen la desactivación.
                        </p>
                      </div>
                    </div>
                  </div>

                  {validation.warnings.length > 0 && (
                    <div className="p-4 bg-info/10 border border-info/20 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Info className="w-5 h-5 text-info" />
                        <div>
                          <p className="text-sm font-semibold text-info">Consideraciones</p>
                          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                            {validation.warnings.map((warning, index) => (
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

          <p className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
            Podrás reactivar al paciente en cualquier momento desde su ficha de detalle.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0D0F10] px-6 py-4">
          <button
            onClick={onClose}
            disabled={deactivatePatient.isPending}
            className="inline-flex items-center rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#131619] px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1F2326] focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={
              deactivatePatient.isPending ||
              isValidating ||
              !validation ||
              !validation.canDeactivate
            }
            className="inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 dark:bg-red-500 dark:hover:bg-red-400 dark:focus:ring-red-400/60 disabled:bg-red-400 disabled:cursor-not-allowed"
          >
            {deactivatePatient.isPending ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-b-transparent"></div>
                Desactivando...
              </>
            ) : (
              "Confirmar desactivación"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
