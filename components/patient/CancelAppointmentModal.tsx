'use client';

import { Appointment } from '@/types/appointment';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Calendar, Clock, User, X } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface CancelAppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function CancelAppointmentModal({
  open,
  onOpenChange,
  appointment,
  onConfirm,
  isLoading = false,
}: CancelAppointmentModalProps) {
  
  if (!appointment || !appointment.slot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl text-error">
            <AlertTriangle className="w-6 h-6" />
            Cancelar Cita
          </DialogTitle>
          <DialogDescription>
            Esta acción no se puede deshacer
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Advertencia principal */}
          <div className="flex items-start gap-3 p-4 bg-error/10 border border-error/20 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-error flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-error mb-1">
                ¿Estás seguro de que deseas cancelar esta cita?
              </p>
              <p className="text-sm text-muted-foreground">
                Una vez cancelada, el horario quedará disponible para otros pacientes y no podrás recuperar esta reserva.
              </p>
            </div>
          </div>

          {/* Información de la cita */}
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-semibold text-card-foreground mb-3">Detalles de la cita:</h4>
            
            {/* Doctor */}
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Doctor</p>
                <p className="text-sm font-medium text-card-foreground">
                  Dr. {appointment.doctor?.user?.firstName} {appointment.doctor?.user?.lastName}
                </p>
              </div>
            </div>

            {/* Fecha */}
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Fecha</p>
                <p className="text-sm font-medium text-card-foreground">
                  {format(new Date(appointment.slot.startAt), 'PPP', { locale: es })}
                </p>
              </div>
            </div>

            {/* Hora */}
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Hora</p>
                <p className="text-sm font-medium text-card-foreground">
                  {format(new Date(appointment.slot.startAt), 'p', { locale: es })}
                </p>
              </div>
            </div>
          </div>

          {/* Nota informativa */}
          <div className="p-3 bg-info/10 border border-info/20 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-info">Nota:</span> Se enviará un email de confirmación de cancelación tanto a ti como al doctor.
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
            No, mantener cita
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
                Cancelando...
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4" />
                Sí, cancelar cita
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
