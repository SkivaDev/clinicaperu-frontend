'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, Save, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { scheduleSchema, ScheduleFormData } from '@/lib/validations/schedule';

interface CreateScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ScheduleFormData) => void;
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

export function CreateScheduleModal({ open, onOpenChange, onSubmit, isLoading = false }: CreateScheduleModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '17:00',
      slotMinutes: 30,
    },
  });

  const handleFormSubmit = (data: ScheduleFormData) => {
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
            <Calendar className="w-6 h-6 text-primary" />
            Crear Nuevo Horario
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
          {/* Día de la semana */}
          <div className="space-y-2">
            <Label htmlFor="dayOfWeek">Día de la semana *</Label>
            <select
              id="dayOfWeek"
              {...register('dayOfWeek', { valueAsNumber: true })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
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
                  className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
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
                  className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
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
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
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

          {/* Nota informativa */}
          <div className="p-3 bg-info/10 border border-info/20 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-info">Nota:</span> Los slots se generarán automáticamente según la duración especificada.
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
                  Guardar horario
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
