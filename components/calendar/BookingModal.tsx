'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CalendarSlot } from '@/types/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const bookingSchema = z.object({
  reason: z.string().min(10, 'El motivo debe tener al menos 10 caracteres').max(500),
  notes: z.string().max(1000).optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slot: CalendarSlot | null;
  onSubmit: (data: BookingFormData & { slotId: string }) => void;
  isLoading?: boolean;
}

export function BookingModal({
  open,
  onOpenChange,
  slot,
  onSubmit,
  isLoading = false,
}: BookingModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
  });

  const handleFormSubmit = (data: BookingFormData) => {
    if (!slot) return;
    onSubmit({ ...data, slotId: slot.id });
    reset();
    onOpenChange(false);
  };

  if (!slot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Reservar Cita</DialogTitle>
          <DialogDescription>
            Completa la información para reservar tu cita
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Doctor Info */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex-1">
              <p className="font-semibold">
                {slot.doctor.user.firstName} {slot.doctor.user.lastName}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {slot.doctor.specialty.name}
              </p>
            </div>
          </div>

          {/* Date/Time Info */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Fecha</p>
              <p className="font-semibold">
                {format(new Date(slot.startAt), 'PPP', { locale: es })}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Hora</p>
              <p className="font-semibold">
                {format(new Date(slot.startAt), 'p', { locale: es })} -{' '}
                {format(new Date(slot.endAt), 'p', { locale: es })}
              </p>
            </div>
          </div>

          {/* Clinic Info */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Clínica</p>
            <p className="font-semibold">{slot.clinic.name}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="reason">Motivo de la consulta *</Label>
              <Input
                id="reason"
                placeholder="Ej: Consulta general, dolor de cabeza..."
                {...register('reason')}
              />
              {errors.reason && (
                <p className="text-sm text-red-500 mt-1">{errors.reason.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="notes">Notas adicionales (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Información adicional que el doctor deba saber..."
                rows={3}
                {...register('notes')}
              />
              {errors.notes && (
                <p className="text-sm text-red-500 mt-1">{errors.notes.message}</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Reservando...' : 'Confirmar Reserva'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
