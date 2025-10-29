'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Ban, X } from 'lucide-react';
import { Schedule } from '@/types/schedule';

interface DeactivateScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: Schedule | null;
  onConfirm: () => void;
  isLoading?: boolean;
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
}: DeactivateScheduleModalProps) {
  
  if (!schedule) return null;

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
          {/* Advertencia principal */}
          <div className="flex items-start gap-3 p-4 bg-warning/10 border border-warning/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-warning mb-1">
                ¿Desactivar este horario?
              </p>
              <p className="text-sm text-muted-foreground">
                El horario se marcará como inactivo. Los slots futuros libres serán desactivados, pero las citas ya reservadas se mantendrán.
              </p>
            </div>
          </div>

          {/* Información del horario */}
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold text-card-foreground mb-3">Detalles del horario:</h4>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Día:</p>
                <p className="font-medium text-card-foreground">
                  {DAY_NAMES[schedule.dayOfWeek]}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Horario:</p>
                <p className="font-medium text-card-foreground">
                  {schedule.startTime} - {schedule.endTime}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Duración de slots:</p>
                <p className="font-medium text-card-foreground">
                  {schedule.slotMinutes} minutos
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Estado actual:</p>
                <p className="font-medium text-success">
                  Activo
                </p>
              </div>
            </div>
          </div>

          {/* Nota informativa */}
          <div className="p-3 bg-info/10 border border-info/20 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-info">Nota:</span> Podrás reactivar este horario más adelante si lo necesitas.
            </p>
          </div>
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
            disabled={isLoading}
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
