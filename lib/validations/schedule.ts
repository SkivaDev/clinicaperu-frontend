import { z } from 'zod';

export const scheduleSchema = z.object({
  dayOfWeek: z.number()
    .min(0, 'Día inválido')
    .max(6, 'Día inválido'),
  
  startTime: z.string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Formato de hora inválido (HH:mm)'),
  
  endTime: z.string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Formato de hora inválido (HH:mm)'),
  
  slotMinutes: z.number()
    .refine((val) => [15, 20, 30, 45, 60].includes(val), {
      message: 'La duración debe ser: 15, 20, 30, 45 o 60 minutos',
    }),
  
  effectiveFrom: z.date().optional(),
  
  effectiveTo: z.date().optional(),
}).refine(
  (data) => {
    // Validar que startTime < endTime
    const [startHour, startMin] = data.startTime.split(':').map(Number);
    const [endHour, endMin] = data.endTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    return startMinutes < endMinutes;
  },
  {
    message: 'La hora de inicio debe ser menor que la hora de fin',
    path: ['endTime'],
  }
).refine(
  (data) => {
    // Validar que effectiveFrom < effectiveTo (si ambas existen)
    if (data.effectiveFrom && data.effectiveTo) {
      return data.effectiveFrom < data.effectiveTo;
    }
    return true;
  },
  {
    message: 'La fecha de inicio debe ser menor que la fecha de fin',
    path: ['effectiveTo'],
  }
);

export const unavailabilitySchema = z.object({
  startAt: z.date(),
  
  endAt: z.date(),
  
  reason: z.string().optional(),
}).refine(
  (data) => data.startAt < data.endAt,
  {
    message: 'La fecha de inicio debe ser menor que la fecha de fin',
    path: ['endAt'],
  }
);

export type ScheduleFormData = z.infer<typeof scheduleSchema>;
export type UnavailabilityFormData = z.infer<typeof unavailabilitySchema>;
