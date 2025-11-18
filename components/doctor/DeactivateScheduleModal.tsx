'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
// import { Checkbox } from '@/components/ui/checkbox'; // Si no existe, usaremos HTML nativo
import { Label } from '@/components/ui/label';
import { AlertTriangle, Ban, X, Clock, Calendar, Info, AlertCircle } from 'lucide-react';
import { Schedule } from '@/types/schedule';
import { useDeactivationPreview } from '@/hooks/useDeactivationPreview';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface DeactivateScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: Schedule | null;
  onConfirm: () => void;
  isLoading?: boolean;
  mode?: 'doctor' | 'admin';
  doctorId?: string;
}

const DAY_NAMES: Record<number, string> = {
  0: 'Domingo',
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
};

export function DeactivateScheduleModal({
  open,
  onOpenChange,
  schedule,
  onConfirm,
  isLoading = false,
  mode = 'doctor',
  doctorId,
}: DeactivateScheduleModalProps) {
  const [confirmChecked, setConfirmChecked] = useState(false);
  
  const { data: preview, isLoading: isLoadingPreview } = useDeactivationPreview(
    schedule?.id,
    mode,
    doctorId
  );

  useEffect(() => {
    if (!open) {
      setConfirmChecked(false);
    }
  }, [open]);
  
  if (!schedule) return null;

  const isBlocked = preview && !preview.canDeactivate;
  const hasWarnings = preview && preview.warnings.length > 0;
  const needsConfirmation = preview && preview.bookedSlotsAfter24h > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl text-warning">
            <AlertTriangle className="w-6 h-6" />
            Desactivar Horario
          </DialogTitle>
          <DialogDescription>
            Esta acción marcará el horario como inactivo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Loading preview */}
          {isLoadingPreview && (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          )}

          {!isLoadingPreview && preview && (
            <>
              {/* Bloqueado por citas en 24h */}
              {isBlocked && (
                <div className="flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-destructive mb-1">
                      No se puede desactivar
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {preview.blockedReason}
                    </p>
                  </div>
                </div>
              )}

              {/* Advertencias */}
              {hasWarnings && !isBlocked && (
                <div className="space-y-2">
                  {preview.warnings.map((warning, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-4 bg-warning/10 border border-warning/20 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground">{warning}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Preview de impacto */}
              <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
                <h4 className="font-semibold text-card-foreground mb-3">Impacto de la desactivación:</h4>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Horario:</p>
                    <p className="font-medium text-card-foreground">
                      {DAY_NAMES[schedule.dayOfWeek]} {schedule.startTime} - {schedule.endTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Slots libres futuros:</p>
                    <p className="font-medium text-warning">
                      {preview.futureFreeSlotsCount} serán desactivados
                    </p>
                  </div>
                  {preview.futureBookedSlotsCount > 0 && (
                    <>
                      <div>
                        <p className="text-muted-foreground">Citas reservadas:</p>
                        <p className="font-medium text-info">
                          {preview.futureBookedSlotsCount} se mantendrán
                        </p>
                      </div>
                      {preview.earliestBookedSlot && (
                        <div>
                          <p className="text-muted-foreground">Próxima cita:</p>
                          <p className="font-medium text-card-foreground">
                            {format(new Date(preview.earliestBookedSlot), "d 'de' MMM, HH:mm", { locale: es })}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Checkbox de confirmación si hay citas futuras */}
              {needsConfirmation && !isBlocked && (
                <div className="flex items-start gap-3 p-4 border border-border rounded-lg">
                  <input
                    type="checkbox"
                    id="confirm-deactivate"
                    checked={confirmChecked}
                    onChange={(e) => setConfirmChecked(e.target.checked)}
                    className="mt-1"
                  />
                  <Label htmlFor="confirm-deactivate" className="text-sm cursor-pointer">
                    Entiendo que hay <strong>{preview.bookedSlotsAfter24h} cita(s) futura(s)</strong> reservada(s).
                    Estas citas se mantendrán activas pero no podré crear nuevos slots en este horario.
                  </Label>
                </div>
              )}

              {/* Nota informativa */}
              {!isBlocked && (
                <div className="p-3 bg-info/10 border border-info/20 rounded-lg flex items-start gap-2">
                  <Info className="w-4 h-4 text-info flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground">
                    Podrás reactivar este horario más adelante si lo necesitas.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="gap-2"
          >
            <X className="w-4 h-4" />
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading || isLoadingPreview || isBlocked || (needsConfirmation && !confirmChecked)}
            className="gap-2 text-black dark:text-white"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Desactivando...
              </>
            ) : (
              <>
                <Ban className="w-4 h-4" />
                Sí, desactivar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
