'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar, Save, X, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { unavailabilitySchema, UnavailabilityFormData } from '@/lib/validations/schedule';

interface AddUnavailabilityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: UnavailabilityFormData) => void;
  isLoading?: boolean;
}

export function AddUnavailabilityModal({ open, onOpenChange, onSubmit, isLoading = false }: AddUnavailabilityModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<UnavailabilityFormData>({
    resolver: zodResolver(unavailabilitySchema),
  });

  const startAt = watch('startAt');

  const handleFormSubmit = (data: UnavailabilityFormData) => {
    onSubmit(data);
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calendar className="w-6 h-6 text-warning" />
            Marcar Día(s) No Disponible(s)
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
          {/* Fechas */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startAt">Fecha inicio *</Label>
              <input
                type="date"
                id="startAt"
                {...register('startAt', {
                  setValueAs: (v) => (v ? new Date(v) : new Date()),
                })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.startAt && (
                <p className="text-sm text-error">{errors.startAt.message as string}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endAt">Fecha fin *</Label>
              <input
                type="date"
                id="endAt"
                {...register('endAt', {
                  setValueAs: (v) => (v ? new Date(v) : new Date()),
                })}
                min={startAt ? startAt.toISOString().split('T')[0] : undefined}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.endAt && (
                <p className="text-sm text-error">{errors.endAt.message as string}</p>
              )}
            </div>
          </div>

          {/* Motivo */}
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo (opcional)</Label>
            <textarea
              id="reason"
              {...register('reason')}
              placeholder="Ej: Vacaciones, Congreso médico, Día personal..."
              rows={3}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            {errors.reason && (
              <p className="text-sm text-error">{errors.reason.message as string}</p>
            )}
          </div>

          {/* Advertencia */}
          <div className="p-3 bg-warning/10 border border-warning/20 rounded-lg">
            <p className="text-sm text-muted-foreground flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
              <span>
                <span className="font-semibold text-warning">Importante:</span> No podrás crear este período si existen citas confirmadas en estas fechas.
              </span>
            </p>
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
              type="submit"
              disabled={isLoading}
              className="gap-2 text-white"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar excepción
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
