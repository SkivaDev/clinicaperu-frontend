'use client';

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, Save, X, Info, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { scheduleSchema, ScheduleFormData } from '@/lib/validations/schedule';
import { useScheduleConfig } from '@/hooks/useScheduleConfig';
import { addDays, format } from 'date-fns';
import { es } from 'date-fns/locale';

interface CreateScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ScheduleFormData) => void;
  isLoading?: boolean;
  doctorId?: string;
  existingSchedules?: { dayOfWeek: number; startTime: string; endTime: string }[];
  mode?: 'create' | 'edit';
  initialValues?: ScheduleFormData;
  scheduleIdToEdit?: string;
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

export function CreateScheduleModal({ 
  open, 
  onOpenChange, 
  onSubmit, 
  isLoading = false,
  doctorId,
  existingSchedules = [],
  mode = 'create',
  initialValues,
  scheduleIdToEdit
}: CreateScheduleModalProps) {
  const { data: config } = useScheduleConfig(doctorId);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: initialValues || {
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '17:00',
      slotMinutes: 30,
    },
  });

  const watchedValues = watch();
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (initialValues && mode === 'edit') {
      reset(initialValues);
    }
  }, [initialValues, mode, reset]);

  const handleFormSubmit = (data: ScheduleFormData) => {
    onSubmit(data);
  };

  // Calcular fecha límite de generación de slots
  const slotGenerationEndDate = useMemo(() => {
    if (!config) return null;
    return addDays(new Date(), config.slotGenerationDays);
  }, [config]);

  // Generar preview de slots
  const slotPreview = useMemo(() => {
    if (!watchedValues.startTime || !watchedValues.endTime || !watchedValues.slotMinutes) {
      return [];
    }

    const [startHour, startMin] = watchedValues.startTime.split(':').map(Number);
    const [endHour, endMin] = watchedValues.endTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    if (startMinutes >= endMinutes) return [];

    const slots: string[] = [];
    let current = startMinutes;

    while (current + watchedValues.slotMinutes <= endMinutes) {
      const hours = Math.floor(current / 60);
      const mins = current % 60;
      const slotStart = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
      
      const endSlot = current + watchedValues.slotMinutes;
      const endHours = Math.floor(endSlot / 60);
      const endMins = endSlot % 60;
      const slotEnd = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
      
      slots.push(`${slotStart} - ${slotEnd}`);
      current += watchedValues.slotMinutes;
    }

    return slots;
  }, [watchedValues.startTime, watchedValues.endTime, watchedValues.slotMinutes]);

  // Detectar posibles conflictos (excluir el propio horario en modo edit)
  const hasOverlap = useMemo(() => {
    if (!watchedValues.dayOfWeek || !watchedValues.startTime || !watchedValues.endTime) {
      return false;
    }

    return existingSchedules.some((schedule: any) => {
      // En modo edit, excluir el horario que se está editando
      if (mode === 'edit' && scheduleIdToEdit && schedule.id === scheduleIdToEdit) {
        return false;
      }

      if (schedule.dayOfWeek !== watchedValues.dayOfWeek) return false;
      
      const [s1Start] = watchedValues.startTime.split(':').map(Number);
      const [s1End] = watchedValues.endTime.split(':').map(Number);
      const [s2Start] = schedule.startTime.split(':').map(Number);
      const [s2End] = schedule.endTime.split(':').map(Number);
      
      return s1Start < s2End && s2Start < s1End;
    });
  }, [watchedValues.dayOfWeek, watchedValues.startTime, watchedValues.endTime, existingSchedules, mode, scheduleIdToEdit]);

  const handleClose = () => {
    reset();
    setShowPreview(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Calendar className="w-6 h-6 text-primary" />
            {mode === 'edit' ? 'Editar Horario' : 'Crear Nuevo Horario'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'edit' 
              ? 'Modifica el horario (se creará un nuevo horario y se desactivará el anterior)' 
              : 'Define los días y horarios en los que atenderás pacientes'}
          </DialogDescription>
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
                  min={config?.clinicOpenTime}
                  max={config?.clinicCloseTime}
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
                  min={config?.clinicOpenTime}
                  max={config?.clinicCloseTime}
                  className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              {errors.endTime && (
                <p className="text-sm text-error">{errors.endTime.message}</p>
              )}
            </div>
          </div>

          {config && (
            <p className="text-xs text-muted-foreground">
              Horario de atención de la clínica: {config.clinicOpenTime} - {config.clinicCloseTime}
            </p>
          )}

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

          {/* Alerta de conflicto */}
          {hasOverlap && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-destructive">Conflicto detectado</p>
                <p className="text-sm text-muted-foreground">
                  Este horario se solapa con otro horario existente en el mismo día.
                </p>
              </div>
            </div>
          )}

          {/* Info de generación de slots */}
          {config && slotGenerationEndDate && (
            <div className="p-3 bg-info/10 border border-info/20 rounded-lg flex items-start gap-2">
              <Info className="w-5 h-5 text-info flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-info">Generación de slots:</span> Se crearán automáticamente hasta el{' '}
                  <span className="font-semibold">
                    {format(slotGenerationEndDate, "d 'de' MMMM 'de' yyyy", { locale: es })}
                  </span>{' '}
                  ({config.slotGenerationWeeks} semanas, {config.slotGenerationDays} días).
                </p>
              </div>
            </div>
          )}

          {/* Preview de slots */}
          {slotPreview.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Vista previa de bloques horarios</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPreview(!showPreview)}
                  className="h-7 text-xs"
                >
                  {showPreview ? 'Ocultar' : 'Mostrar'} ({slotPreview.length} bloques)
                </Button>
              </div>
              
              {showPreview && (
                <div className="max-h-40 overflow-y-auto p-3 bg-muted/30 border border-border rounded-lg">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {slotPreview.map((slot, index) => (
                      <div
                        key={index}
                        className="text-xs px-2 py-1.5 bg-background border border-border rounded flex items-center gap-1.5"
                      >
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="font-mono">{slot}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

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
              disabled={isLoading || hasOverlap}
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
