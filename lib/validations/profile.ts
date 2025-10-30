import { z } from 'zod';

/**
 * Schema para actualizar perfil
 */
export const updateProfileSchema = z.object({
  firstName: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'El nombre no puede exceder 50 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'El nombre solo puede contener letras y espacios')
    .optional(),
  
  lastName: z
    .string()
    .min(2, 'El apellido debe tener al menos 2 caracteres')
    .max(50, 'El apellido no puede exceder 50 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'El apellido solo puede contener letras y espacios')
    .optional(),
  
  email: z
    .string()
    .email('Email inválido')
    .optional(),
  
  phone: z
    .string()
    .regex(/^[0-9]{9}$/, 'El teléfono debe tener 9 dígitos')
    .optional()
    .or(z.literal('')),
  
  profileImageKey: z
    .string()
    .regex(/^profile-images\/.+/, 'Clave de imagen inválida')
    .optional(),
});

/**
 * Schema para cambiar contraseña
 */
export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'La contraseña actual es requerida'),
  
  newPassword: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'La contraseña debe contener al menos una mayúscula, una minúscula y un número'
    ),
  
  confirmPassword: z
    .string()
    .min(1, 'Confirma tu nueva contraseña'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'La nueva contraseña debe ser diferente a la actual',
  path: ['newPassword'],
});

/**
 * Schema para generar URL de subida
 */
export const generateUploadUrlSchema = z.object({
  fileName: z
    .string()
    .min(1, 'El nombre del archivo es requerido')
    .max(255, 'El nombre del archivo es muy largo'),
  
  fileType: z
    .string()
    .regex(
      /^image\/(jpeg|jpg|png|webp)$/,
      'Solo se permiten imágenes (JPEG, PNG, WEBP)'
    ),
});

// Types derivados
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type GenerateUploadUrlFormData = z.infer<typeof generateUploadUrlSchema>;

/**
 * Función helper para validar fortaleza de contraseña
 */
export const getPasswordStrength = (password: string): {
  score: number;
  label: 'Débil' | 'Media' | 'Fuerte';
  color: string;
} => {
  let score = 0;
  
  if (!password) {
    return { score: 0, label: 'Débil', color: 'text-error' };
  }
  
  // Longitud
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  
  // Complejidad
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  
  if (score <= 2) {
    return { score, label: 'Débil', color: 'text-error' };
  } else if (score <= 4) {
    return { score, label: 'Media', color: 'text-warning' };
  } else {
    return { score, label: 'Fuerte', color: 'text-success' };
  }
};
