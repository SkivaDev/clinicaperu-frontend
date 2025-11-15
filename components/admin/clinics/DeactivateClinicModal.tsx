"use client";

import React from "react";
import { AlertTriangle, Loader2, CheckCircle, Info, Building2, MapPin, Users, Bed, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Clinic, CanDeactivateResponse } from "@/types/clinics/clinic";

interface DeactivateClinicModalProps {
  open: boolean;
  onClose: () => void;
  clinic: Clinic | null;
  validation: CanDeactivateResponse | null;
  isValidating: boolean;
  error?: string | null;
  onValidate: () => void;
  onConfirm: () => void;
  isConfirming?: boolean;
}

export const DeactivateClinicModal: React.FC<DeactivateClinicModalProps> = ({
  open,
  onClose,
  clinic,
  validation,
  isValidating,
  error,
  onValidate,
  onConfirm,
  isConfirming = false,
}) => {
  const handleClose = () => {
    if (!isConfirming) onClose();
  };

  React.useEffect(() => {
    if (open && clinic && !validation && !isValidating && !error) {
      onValidate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, clinic?.id]);

  if (!clinic) return null;

  const metadata = validation?.metadata;

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) handleClose(); }}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertTriangle className="w-6 h-6 text-destructive" />
            Desactivar clínica
          </DialogTitle>
          <DialogDescription>
            Revisa la validación antes de confirmar la desactivación de esta clínica.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="p-4 rounded-xl border border-destructive/20 bg-destructive/5">
            <div className="flex gap-3">
              <div className="p-2 bg-destructive/10 rounded-full">
                <Building2 className="w-5 h-5 text-destructive" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-card-foreground">{clinic.name}</p>
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span className="truncate">
                    {clinic.address} - {clinic.ubigeoDist}, {clinic.ubigeoProv}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Desactivar la clínica impedirá nuevas citas hasta que vuelva a activarse.
                </p>
              </div>
            </div>
          </div>

          {metadata && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-muted/40">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="w-4 h-4" /> Doctores activos
                </div>
                <p className="mt-2 text-xl font-semibold text-card-foreground">
                  {metadata.activeDoctors ?? 0}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/40">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Bed className="w-4 h-4" /> Salas activas
                </div>
                <p className="mt-2 text-xl font-semibold text-card-foreground">
                  {metadata.activeRooms ?? 0}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/40">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="w-4 h-4" /> Citas futuras
                </div>
                <p className="mt-2 text-xl font-semibold text-card-foreground">
                  {metadata.futureAppointments ?? 0}
                </p>
              </div>
            </div>
          )}

          {isValidating && (
            <div className="flex items-center justify-center py-6 text-sm text-primary">
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Validando si la clínica puede ser desactivada...
            </div>
          )}

          {!isValidating && error && (
            <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-sm">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5" />
                <div>
                  <p className="font-semibold">No se pudo validar</p>
                  <p className="mt-1 text-muted-foreground">{error}</p>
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
                <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/10">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                    <div>
                      <p className="text-sm font-semibold text-destructive">
                        No se puede desactivar la clínica actualmente
                      </p>
                      {validation.reasons.length > 0 && (
                        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                          {validation.reasons.map((reason, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <span>•</span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {validation.canDeactivate && (
                <div className="space-y-3">
                  <div className="p-4 rounded-lg border border-success/30 bg-success/10">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-success" />
                      <div>
                        <p className="text-sm font-semibold text-success">
                          La clínica puede ser desactivada
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          No se encontraron bloqueos para completar la desactivación.
                        </p>
                      </div>
                    </div>
                  </div>

                  {validation.warnings.length > 0 && (
                    <div className="p-4 rounded-lg border border-info/30 bg-info/10">
                      <div className="flex items-start gap-2">
                        <Info className="w-5 h-5 text-info" />
                        <div>
                          <p className="text-sm font-semibold text-info">Consideraciones</p>
                          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                            {validation.warnings.map((warning, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <span>•</span>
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
            Podrás reactivar la clínica en cualquier momento desde su ficha de detalle.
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
            variant="destructive"
            onClick={onConfirm}
            disabled={
              isConfirming ||
              isValidating ||
              !validation ||
              !validation.canDeactivate ||
              Boolean(error)
            }
            className="gap-2"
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
