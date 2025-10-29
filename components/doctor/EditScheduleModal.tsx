'use client';

import { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, Save, X, AlertTriangle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { scheduleSchema, ScheduleFormData } from '@/lib/validations/schedule';
import { Schedule } from '@/types/schedule';

interface EditScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: Schedule | null;
  onSubmit: (scheduleId: string, data: ScheduleFormData) => void;
  isLoading?: boolean;
}

const DAY_OPTIONS = [
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' },
];

const SLOT_DURATION_OPTIONS = [
  { value: 15, label: '15 minutos' },
  { value: 20, label: '20 minutos' },
  { value: 30, label: '30 minutos' },
  { value: 45, label: '45 minutos' },
  { value: 60, label: '60 minutos' },
];

export function EditScheduleModal({ open, onOpenChange, schedule, onSubmit, isLoading = false }: EditScheduleModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
  });

  // Cargar datos del schedule al abrir el modal
  useEffect(() => {
    if (schedule && open) {
      setValue('dayOfWeek', schedule.dayOfWeek);
      setValue('startTime', schedule.startTime);
      setValue('endTime', schedule.endTime);
      setValue('slotMinutes', schedule.slotMinutes);
      setValue('effectiveFrom', schedule.effectiveFrom ? new Date(schedule.effectiveFrom) : undefined);
      setValue('effectiveTo', schedule.effectiveTo ? new Date(schedule.effectiveTo) : undefined);
    }
  }, [schedule, open, setValue]);

  const handleFormSubmit = (data: ScheduleFormData) => {
    if (schedule) {
      onSubmit(schedule.id, data);
    }
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const hasSlots = schedule?.slots && schedule.slots.length > 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calendar className="w-6 h-6 text-primary" />
            Editar Horario
          </DialogTitle>
        </DialogHeader>

        {/* Advertencia si tiene slots */}
        {hasSlots && (
          <div className="flex items-start gap-3 p-4 bg-warning/10 border border-warning/20 rounded-lg animate-slide-down">
            <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-warning mb-1">
                Este horario ya tiene slots generados
              </p>
              <p className="text-sm text-muted-foreground">
                No se puede editar un horario que ya tiene slots. Considera desactivar este horario y crear uno nuevo.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
          {/* Día de la semana */}
          <div className="space-y-2">
            <Label htmlFor="dayOfWeek">Día de la semana *</Label>
            <select
              id="dayOfWeek"
              {...register('dayOfWeek', { valueAsNumber: true })}
              disabled={hasSlots}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {DAY_OPTIONS.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
            {errors.dayOfWeek && (
              <p className="text-sm text-error">{errors.dayOfWeek.message}</p>
            )}
          </div>

          {/* Horarios */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Hora inicio *</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="time"
                  id="startTime"
                  {...register('startTime')}
                  disabled={hasSlots}
                  className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              {errors.startTime && (
                <p className="text-sm text-error">{errors.startTime.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">Hora fin *</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="time"
                  id="endTime"
                  {...register('endTime')}
                  disabled={hasSlots}
                  className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              {errors.endTime && (
                <p className="text-sm text-error">{errors.endTime.message}</p>
              )}
            </div>
          </div>

          {/* Duración de slots */}
          <div className="space-y-2">
            <Label htmlFor="slotMinutes">Duración de slots *</Label>
            <select
              id="slotMinutes"
              {...register('slotMinutes', { valueAsNumber: true })}
              disabled={hasSlots}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {SLOT_DURATION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.slotMinutes && (
              <p className="text-sm text-error">{errors.slotMinutes.message}</p>
            )}
          </div>

          {/* Fechas efectivas (opcional) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="effectiveFrom">Efectivo desde (opcional)</Label>
              <input
                type="date"
                id="effectiveFrom"
                {...register('effectiveFrom', {
                  setValueAs: (v) => (v ? new Date(v) : undefined),
                })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.effectiveFrom && (
                <p className="text-sm text-error">{errors.effectiveFrom.message as string}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="effectiveTo">Efectivo hasta (opcional)</Label>
              <input
                type="date"
                id="effectiveTo"
                {...register('effectiveTo', {
                  setValueAs: (v) => (v ? new Date(v) : undefined),
                })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.effectiveTo && (
                <p className="text-sm text-error">{errors.effectiveTo.message as string}</p>
              )}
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
              type="submit"
              disabled={isLoading || hasSlots}
              className="gap-2 text-white"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Actualizando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Actualizar horario
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
