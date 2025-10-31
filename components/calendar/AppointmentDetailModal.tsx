'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarSlot, AppointmentStatus } from '@/types/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, Clock, User, FileText, Building2 } from 'lucide-react';

interface AppointmentDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slot: CalendarSlot | null;
  onCancel?: (appointmentId: string) => void;
  canCancel?: boolean;
}

export function AppointmentDetailModal({
  open,
  onOpenChange,
  slot,
  onCancel,
  canCancel = false,
}: AppointmentDetailModalProps) {
  const getStatusBadge = (status: AppointmentStatus) => {
    const variants: Record<AppointmentStatus, any> = {
      PENDING: { variant: 'secondary', label: 'Pendiente' },
      CONFIRMED: { variant: 'default', label: 'Confirmada' },
      ATTENDED: { variant: 'success', label: 'Atendida' },
      CANCELLED: { variant: 'destructive', label: 'Cancelada' },
      NO_SHOW: { variant: 'outline', label: 'No Asistió' },
    };
    
    const config = variants[status] || variants.PENDING;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // Si no hay datos, mostrar el dialog vacío con un mensaje
  if (!slot || !slot.appointment) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Detalle de la Cita</DialogTitle>
          </DialogHeader>
          <div className="py-8 text-center text-muted-foreground">
            No se pudieron cargar los detalles de la cita.
          </div>
          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Detalle de la Cita</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Estado:</span>
            {getStatusBadge(slot.appointment.status)}
          </div>

          {/* Doctor */}
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">Doctor</p>
              <p className="font-semibold">
                {slot.doctor.user.firstName} {slot.doctor.user.lastName}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {slot.specialty.name} - CMP {slot.doctor.cmp}
              </p>
            </div>
          </div>

          {/* Patient */}
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">Paciente</p>
              <p className="font-semibold">
                {slot.appointment.patient.firstName} {slot.appointment.patient.lastName}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                DNI: {slot.appointment.patient.dni}
              </p>
            </div>
          </div>

          {/* Clinic */}
          <div className="flex items-start gap-3">
            <Building2 className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">Clínica</p>
              <p className="font-semibold">{slot.clinic.name}</p>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">Fecha</p>
              <p className="font-semibold">
                {format(new Date(slot.startAt), 'PPP', { locale: es })}
              </p>
            </div>
          </div>

          {/* Time */}
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">Horario</p>
              <p className="font-semibold">
                {format(new Date(slot.startAt), 'p', { locale: es })} -{' '}
                {format(new Date(slot.endAt), 'p', { locale: es })}
              </p>
            </div>
          </div>

          {/* Reason */}
          {slot.appointment.reason && (
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-gray-600 dark:text-gray-400">Motivo</p>
                <p className="font-semibold">{slot.appointment.reason}</p>
              </div>
            </div>
          )}

          {/* Notes */}
          {slot.appointment.notes && (
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-gray-600 dark:text-gray-400">Notas</p>
                <p className="text-sm">{slot.appointment.notes}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            {canCancel && slot.appointment.status === AppointmentStatus.PENDING && onCancel && (
              <Button
                variant="destructive"
                onClick={() => onCancel(slot.appointment!.id)}
              >
                Cancelar Cita
              </Button>
            )}
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
