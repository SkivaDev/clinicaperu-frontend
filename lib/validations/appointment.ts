import { z } from 'zod';

/**
 * Schema de validación para reservar una cita (paciente)
 */
export const bookingSchema = z.object({
  slotId: z.string().uuid('ID de slot inválido'),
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
});

/**
 * Schema de validación para que un doctor reserve una cita para un paciente
 */
export const doctorBookingSchema = bookingSchema.extend({
  patientId: z.string().uuid('ID de paciente inválido'),
});

/**
 * Schema de validación para cancelar una cita
 */
export const cancelAppointmentSchema = z.object({
  appointmentId: z.string().uuid('ID de cita inválido'),
  reason: z
    .string()
    .min(10, 'El motivo de cancelación debe tener al menos 10 caracteres')
    .max(500, 'El motivo no puede exceder 500 caracteres')
    .optional(),
});

/**
 * Schema de validación para reprogramar una cita
 */
export const rescheduleAppointmentSchema = z.object({
  appointmentId: z.string().uuid('ID de cita inválido'),
  newSlotId: z.string().uuid('ID de nuevo slot inválido'),
  reason: z
    .string()
    .min(10, 'El motivo de reprogramación debe tener al menos 10 caracteres')
    .max(500, 'El motivo no puede exceder 500 caracteres')
    .optional(),
});

// Type exports
export type BookingFormData = z.infer<typeof bookingSchema>;
export type DoctorBookingFormData = z.infer<typeof doctorBookingSchema>;
export type CancelAppointmentFormData = z.infer<typeof cancelAppointmentSchema>;
export type RescheduleAppointmentFormData = z.infer<typeof rescheduleAppointmentSchema>;
