'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarSlot } from '@/types/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, Clock, Building2, User, Stethoscope, AlertCircle, CheckCircle } from 'lucide-react';
import { z } from 'zod';

// Schema local para el formulario (sin slotId que se agrega después)
const formSchema = z.object({
  reason: z
    .string()
    .min(10, 'El motivo debe tener al menos 10 caracteres')
    .max(500, 'El motivo no puede exceder 500 caracteres')
    .trim(),
  notes: z
    .string()
    .max(1000, 'Las notas no pueden exceder 1000 caracteres')
    .trim()
    .optional()
    .or(z.literal('')),
  paymentMethod: z.enum(['SIMULATED_CARD', 'CASH_AT_CLINIC']),
});

type BookingFormData = z.infer<typeof formSchema>;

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
    resolver: zodResolver(formSchema),
    defaultValues: {
      reason: '',
      notes: '',
      paymentMethod: 'SIMULATED_CARD',
    },
  });

  const handleFormSubmit = (data: BookingFormData) => {
    if (!slot) return;
    onSubmit({ ...data, slotId: slot.id });
    // No cerramos el modal aquí - el padre lo cierra en onSuccess
    // Si hay error, el modal permanece abierto para que el usuario pueda corregir
  };

  if (!slot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* <DialogContent className="sm:max-w-[550px]"> */}
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calendar className="w-6 h-6 text-primary" />
            Reservar Cita Médica
          </DialogTitle>
          <DialogDescription>
            Completa la información para confirmar tu reserva
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Doctor Info */}
          <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-primary/5 to-info/5 border border-primary/20 rounded-lg">
            <div className="p-2 bg-primary/10 rounded-full">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Doctor</p>
              <p className="font-semibold text-card-foreground">
                Dr. {slot.doctor.user.firstName} {slot.doctor.user.lastName}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Stethoscope className="w-3 h-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {slot.specialty.name}
                </p>
              </div>
            </div>
          </div>

          {/* Date/Time Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
              <Calendar className="w-5 h-5 text-info mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Fecha</p>
                <p className="font-semibold text-card-foreground">
                  {format(new Date(slot.startAt), 'PPP', { locale: es })}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
              <Clock className="w-5 h-5 text-info mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Horario</p>
                <p className="font-semibold text-card-foreground">
                  {format(new Date(slot.startAt), 'p', { locale: es })} -{' '}
                  {format(new Date(slot.endAt), 'p', { locale: es })}
                </p>
              </div>
            </div>
          </div>

          {/* Clinic Info */}
          <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
            <Building2 className="w-5 h-5 text-info mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Clínica</p>
              <p className="font-semibold text-card-foreground">{slot.clinic.name}</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reason" className="flex items-center gap-2">
                Motivo de la consulta
                <span className="text-error">*</span>
              </Label>
              <Input
                id="reason"
                placeholder="Ej: Consulta general, dolor de cabeza, control..."
                {...register('reason')}
                disabled={isLoading}
                className={errors.reason ? 'border-error' : ''}
              />
              {errors.reason && (
                <div className="flex items-center gap-1 text-error text-sm">
                  <AlertCircle className="w-3 h-3" />
                  <p>{errors.reason.message}</p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Mínimo 10 caracteres, máximo 500
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMethod" className="flex items-center gap-2">
                Método de pago
                <span className="text-error">*</span>
              </Label>
              <select
                id="paymentMethod"
                {...register('paymentMethod')}
                disabled={isLoading}
                className="w-full px-4 py-2 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="SIMULATED_CARD">💳 Tarjeta de Crédito/Débito (Pago Online)</option>
                <option value="CASH_AT_CLINIC">💵 Efectivo en Clínica</option>
              </select>
              {errors.paymentMethod && (
                <div className="flex items-center gap-1 text-error text-sm">
                  <AlertCircle className="w-3 h-3" />
                  <p>{errors.paymentMethod.message}</p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Si pagas con tarjeta, deberás completar el pago en los próximos 15 minutos para confirmar tu cita.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas adicionales (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Información adicional que el doctor deba saber (síntomas, alergias, medicamentos actuales, etc.)"
                rows={4}
                {...register('notes')}
                disabled={isLoading}
                className={errors.notes ? 'border-error' : ''}
              />
              {errors.notes && (
                <div className="flex items-center gap-1 text-error text-sm">
                  <AlertCircle className="w-3 h-3" />
                  <p>{errors.notes.message}</p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Máximo 1000 caracteres
              </p>
            </div>

            {/* Info adicional */}
            <div className="flex items-start gap-2 p-3 bg-info/10 border border-info/20 rounded-lg">
              <CheckCircle className="w-5 h-5 text-info mt-0.5 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                Recibirás un email de confirmación automáticamente después de reservar tu cita.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                className="gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Reservando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Confirmar Reserva
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
