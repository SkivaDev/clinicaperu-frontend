'use client';

import { useState } from 'react';
import { Appointment } from '@/types/appointment';
import { CalendarSlot, CalendarScope, CalendarView as CalendarViewEnum, SlotStatus } from '@/types/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CalendarView } from '@/components/calendar/CalendarView';
import { useCalendar } from '@/hooks/useCalendar';
import { RefreshCw, Calendar, Clock, AlertCircle, CheckCircle, X } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface RescheduleAppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  onConfirm: (newSlotId: string) => void;
  isLoading?: boolean;
}

export function RescheduleAppointmentModal({
  open,
  onOpenChange,
  appointment,
  onConfirm,
  isLoading = false,
}: RescheduleAppointmentModalProps) {
  
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);

  // Fetch available slots for the same doctor
  const { data, isLoading: loadingSlots } = useCalendar({
    scope: CalendarScope.PATIENT,
    view: CalendarViewEnum.WEEK,
    includeUnavailable: false,
    start: new Date(Date.now()),
    // end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    doctorId: appointment?.doctor?.id,
  });

  console.log("holi data", new Date(Date.now()))

  // Filter only FREE slots that are in the future
  const now = new Date();
  const freeSlots = data?.slots?.filter(slot => 
    slot.status === SlotStatus.FREE && 
    new Date(slot.startAt) > now
  ) || [];

  const handleSlotSelect = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
  };

  const handleConfirm = () => {
    if (selectedSlot) {
      onConfirm(selectedSlot.id);
      setSelectedSlot(null);
    }
  };

  const handleClose = () => {
    setSelectedSlot(null);
    onOpenChange(false);
  };

  if (!appointment || !appointment.slot) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <RefreshCw className="w-6 h-6 text-info" />
            Reprogramar Cita
          </DialogTitle>
          <DialogDescription>
            Selecciona un nuevo horario disponible con el mismo doctor
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Información de la cita actual */}
          <div className="p-4 bg-muted/50 border border-border rounded-lg">
            <h4 className="font-semibold text-card-foreground mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              Cita actual:
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Doctor:</p>
                <p className="font-medium text-card-foreground">
                  Dr. {appointment.doctor?.user?.firstName} {appointment.doctor?.user?.lastName}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Especialidad:</p>
                <p className="font-medium text-card-foreground">
                  {appointment.doctor?.specialty?.name}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Fecha actual:</p>
                <p className="font-medium text-card-foreground">
                  {format(new Date(appointment.slot.startAt), 'PPP', { locale: es })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Hora actual:</p>
                <p className="font-medium text-card-foreground">
                  {format(new Date(appointment.slot.startAt), 'p', { locale: es })}
                </p>
              </div>
            </div>
          </div>

          {/* Nuevo horario seleccionado */}
          {selectedSlot && (
            <div className="p-4 bg-gradient-to-r from-success/10 to-info/10 border border-success/20 rounded-lg animate-slide-down">
              <h4 className="font-semibold text-card-foreground mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-success" />
                Nuevo horario seleccionado:
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-success" />
                  <div>
                    <p className="text-muted-foreground text-xs">Nueva fecha:</p>
                    <p className="font-semibold text-card-foreground">
                      {format(new Date(selectedSlot.startAt), 'PPP', { locale: es })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-success" />
                  <div>
                    <p className="text-muted-foreground text-xs">Nueva hora:</p>
                    <p className="font-semibold text-card-foreground">
                      {format(new Date(selectedSlot.startAt), 'p', { locale: es })} - {format(new Date(selectedSlot.endAt), 'p', { locale: es })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Calendario con slots disponibles */}
          <div className="border border-border rounded-lg p-4">
            <h4 className="font-semibold text-card-foreground mb-3">
              Horarios disponibles:
            </h4>
            
            {loadingSlots ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  <p className="text-sm text-muted-foreground">Cargando horarios...</p>
                </div>
              </div>
            ) : freeSlots.length > 0 ? (
              <>
                <div className="mb-3 p-3 bg-info/10 border border-info/20 rounded-lg">
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-info" />
                    Haz clic en un slot verde para seleccionar el nuevo horario
                  </p>
                </div>
                <CalendarView
                  slots={freeSlots}
                  onSelectSlot={handleSlotSelect}
                  isLoading={loadingSlots}
                  minTime={new Date(1970, 1, 1, 8, 0, 0)}
                  maxTime={new Date(1970, 1, 1, 20, 0, 0)}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <AlertCircle className="w-12 h-12 text-muted-foreground mb-3" />
                <p className="text-lg font-semibold text-card-foreground">
                  No hay horarios disponibles
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Este doctor no tiene slots disponibles esta semana.
                </p>
              </div>
            )}
          </div>

          {/* Nota informativa */}
          <div className="p-3 bg-warning/10 border border-warning/20 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-warning">Importante:</span> Al confirmar el cambio, se enviará un email de notificación tanto a ti como al doctor con el nuevo horario.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
            className="gap-2"
          >
            <X className="w-4 h-4" />
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedSlot || isLoading}
            className="gap-2 text-white"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Reprogramando...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Confirmar cambio
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
