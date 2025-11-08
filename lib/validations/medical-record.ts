import { z } from 'zod';

/**
 * Schema de validación para signos vitales
 */
export const vitalSignsSchema = z
  .object({
    bloodPressure: z
      .string()
      .regex(/^\d{2,3}\/\d{2,3}$/, 'Formato inválido. Ejemplo: 120/80')
      .optional()
      .or(z.literal('')),
    heartRate: z
      .number()
      .min(30, 'Frecuencia cardíaca muy baja')
      .max(250, 'Frecuencia cardíaca muy alta')
      .optional()
      .or(z.nan()),
    temperature: z
      .number()
      .min(30, 'Temperatura muy baja')
      .max(45, 'Temperatura muy alta')
      .optional()
      .or(z.nan()),
    weight: z
      .number()
      .min(1, 'Peso inválido')
      .max(500, 'Peso inválido')
      .optional()
      .or(z.nan()),
    height: z
      .number()
      .min(20, 'Altura inválida')
      .max(300, 'Altura inválida')
      .optional()
      .or(z.nan()),
  })
  .optional();

/**
 * Schema de validación para crear un expediente médico
 */
export const createMedicalRecordSchema = z.object({
  appointmentId: z.string().uuid('ID de cita inválido'),
  recordType: z.enum(['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY'], {
    message: 'Tipo de consulta inválido',
  }),
  diagnosis: z
    .string()
    .min(10, 'El diagnóstico debe tener al menos 10 caracteres')
    .max(5000, 'El diagnóstico no puede exceder 5000 caracteres')
    .trim(),
  prescription: z
    .string()
    .max(5000, 'La receta no puede exceder 5000 caracteres')
    .trim()
    .optional()
    .or(z.literal('')),
  notes: z
    .string()
    .max(5000, 'Las notas no pueden exceder 5000 caracteres')
    .trim()
    .optional()
    .or(z.literal('')),
  vitalSigns: vitalSignsSchema,
});

/**
 * Schema de validación para subir archivos adjuntos
 */
export const uploadAttachmentSchema = z.object({
  fileName: z
    .string()
    .min(1, 'Nombre de archivo requerido')
    .max(255, 'Nombre de archivo muy largo'),
  fileType: z
    .string()
    .refine(
      (type) =>
        ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(type),
      'Solo se permiten archivos PDF, JPEG, PNG o WEBP'
    ),
});

/**
 * Schema de validación para confirmar archivo subido
 */
export const confirmAttachmentSchema = z.object({
  key: z.string().min(1, 'Key de archivo requerido'),
  name: z.string().min(1, 'Nombre de archivo requerido'),
  size: z.number().min(1, 'Tamaño inválido').max(10 * 1024 * 1024, 'Archivo muy grande (máximo 10MB)'),
});

/**
 * Schema de validación para query de historial médico
 */
export const medicalHistoryQuerySchema = z.object({
  page: z.number().min(1).default(1).optional(),
  limit: z.number().min(1).max(50).default(10).optional(),
  recordType: z.enum(['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY']).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

// Type exports
export type CreateMedicalRecordFormData = z.infer<typeof createMedicalRecordSchema>;
export type UploadAttachmentFormData = z.infer<typeof uploadAttachmentSchema>;
export type ConfirmAttachmentFormData = z.infer<typeof confirmAttachmentSchema>;
export type MedicalHistoryQueryFormData = z.infer<typeof medicalHistoryQuerySchema>;
export type VitalSignsFormData = z.infer<typeof vitalSignsSchema>;
