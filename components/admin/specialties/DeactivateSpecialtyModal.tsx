"use client";

import React from "react";
import { AlertTriangle, Info, Loader2, CheckCircle } from "lucide-react";
import { Specialty } from "@/types/specialty";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCanDeactivate } from "@/hooks/useSpecialties";

interface DeactivateSpecialtyModalProps {
  open: boolean;
  onClose: () => void;
  specialty: Specialty | null;
  onConfirm: () => void;
  isLoading?: boolean;
}

export const DeactivateSpecialtyModal: React.FC<DeactivateSpecialtyModalProps> = ({
  open,
  onClose,
  specialty,
  onConfirm,
  isLoading = false,
}) => {
  const { data: validationData, isLoading: isValidating, isError } = useCanDeactivate(
    specialty?.id
  );

  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  if (!specialty) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertTriangle className="w-6 h-6 text-error" />
            Desactivar Especialidad
          </DialogTitle>
          <DialogDescription>
            Revisa la información y confirma si deseas desactivar esta especialidad.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Specialty Info */}
          <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-error/5 to-warning/5 border border-error/20 rounded-lg">
            <div className="p-2 bg-error/10 rounded-full">
              <AlertTriangle className="w-5 h-5 text-error" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Especialidad</p>
              <p className="font-semibold text-card-foreground">{specialty.name}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {specialty.description || "Sin descripción"}
              </p>
            </div>
          </div>

          {/* Loading state */}
          {isValidating && (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground">Validando especialidad...</span>
            </div>
          )}

          {/* Error state */}
          {(!isValidating && isError) && (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                <div>
                  <p className="text-sm font-semibold text-destructive">Error de validación</p>
                  <p className="text-sm text-muted-foreground mt-1">No se pudo validar la especialidad. Intenta nuevamente.</p>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {!isValidating && validationData && (
            <>
              {!validationData.canDeactivate && (
                <div className="space-y-3">
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-destructive">No se puede desactivar</p>
                        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                          {validationData.reasons.map((reason, index) => (
                            <li key={index} className="flex items-start">
                              <span className="mr-2">•</span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {validationData.metadata && (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 bg-muted/50 rounded-lg text-center">
                        <p className="text-2xl font-bold text-card-foreground">{validationData.metadata.totalDoctors}</p>
                        <p className="text-xs text-muted-foreground mt-1">Total Doctores</p>
                      </div>
                      <div className="p-3 bg-destructive/10 rounded-lg text-center">
                        <p className="text-2xl font-bold text-destructive">{validationData.metadata.activeDoctors}</p>
                        <p className="text-xs text-destructive mt-1">Activos</p>
                      </div>
                      <div className="p-3 bg-warning/10 rounded-lg text-center">
                        <p className="text-2xl font-bold text-warning">{validationData.metadata.upcomingAppointments}</p>
                        <p className="text-xs text-warning mt-1">Citas Futuras</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {validationData.canDeactivate && (
                <div className="space-y-3">
                  <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-success" />
                      <div>
                        <p className="text-sm font-semibold text-success">La especialidad puede ser desactivada</p>
                        <p className="text-sm text-muted-foreground mt-1">No hay doctores activos ni citas futuras asociadas.</p>
                      </div>
                    </div>
                  </div>

                  {validationData.warnings.length > 0 && (
                    <div className="p-4 bg-info/10 border border-info/20 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Info className="w-5 h-5 text-info" />
                        <div>
                          <p className="text-sm font-semibold text-info">Información adicional</p>
                          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                            {validationData.warnings.map((warning, index) => (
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

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      ¿Estás seguro de que deseas desactivar <span className="font-semibold text-card-foreground">{specialty.name}</span>? Esta acción puede revertirse posteriormente.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading || isValidating}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={onConfirm}
              disabled={
                isLoading ||
                isValidating ||
                !validationData ||
                !validationData.canDeactivate
              }
              className="gap-2"
              variant="destructive"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Desactivando...
                </>
              ) : (
                "Desactivar"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};