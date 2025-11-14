"use client";

import React from "react";
import { AlertTriangle, Loader2, CheckCircle, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PatientListItem, CanDeactivatePatientResponse } from "@/types/patient";

export interface DeactivatePatientModalProps {
  open: boolean;
  onClose: () => void;
  patient: PatientListItem | null;
  validation: CanDeactivatePatientResponse | null;
  isValidating: boolean;
  error?: string | null;
  onValidate: () => void;
  onConfirm: () => void;
  isConfirming?: boolean;
}

export const DeactivatePatientModal: React.FC<DeactivatePatientModalProps> = ({
  open,
  onClose,
  patient,
  validation,
  isValidating,
  error,
  onValidate,
  onConfirm,
  isConfirming = false,
}) => {
  const handleClose = () => {
    if (!isConfirming) {
      onClose();
    }
  };

  React.useEffect(() => {
    if (open && patient && !validation && !isValidating) {
      onValidate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, patient?.id]);

  if (!patient) return null;

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) handleClose(); }}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertTriangle className="w-6 h-6 text-error" />
            Desactivar Paciente
          </DialogTitle>
          <DialogDescription>
            Revisa la validación antes de confirmar la desactivación.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-error/5 to-warning/5 border border-error/20 rounded-lg">
            <div className="p-2 bg-error/10 rounded-full">
              <AlertTriangle className="w-5 h-5 text-error" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Paciente</p>
              <p className="font-semibold text-card-foreground">{patient.fullName}</p>
              <p className="text-sm text-muted-foreground mt-1">
                DNI: {patient.dni} • Email: {patient.email ?? "—"}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                El paciente no podrá iniciar sesión mientras esté inactivo.
              </p>
            </div>
          </div>

          {isValidating && (
            <div className="flex items-center justify-center py-6 text-sm text-blue-600">
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Validando si el paciente puede ser desactivado...
            </div>
          )}

          {!isValidating && error && (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex items-start gap-2 text-destructive">
                <AlertTriangle className="w-5 h-5" />
                <div>
                  <p className="text-sm font-semibold">Error de validación</p>
                  <p className="text-sm text-muted-foreground mt-1">{error}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={onValidate}
                    disabled={isConfirming}
                  >
                    Reintentar validación
                  </Button>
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

          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-700">
            Podrás reactivar al paciente en cualquier momento desde su ficha de detalle.
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isConfirming || isValidating}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={
              isConfirming ||
              isValidating ||
              !validation ||
              !validation.canDeactivate ||
              Boolean(error)
            }
            className="gap-2"
            variant="destructive"
          >
            {isConfirming ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Desactivando...
              </>
            ) : (
              "Desactivar"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
