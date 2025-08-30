import { z } from 'zod';

export const loginSchema = z.object({
  dni: z.string().min(8, 'DNI debe tener al menos 8 caracteres'),
  password: z.string().min(6, 'Contraseña debe tener al menos 6 caracteres'),
});

export const registerSchema = z.object({
  dni: z.string()
    .length(8, 'DNI debe tener 8 dígitos')
    .regex(/^\d+$/, 'DNI solo debe contener números'),
  email: z.string().email('Email inválido'),
  password: z.string()
    .min(8, 'Contraseña debe tener al menos 8 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Contraseña debe contener mayúscula, minúscula y número'),
  names: z.string().min(2, 'Nombre muy corto'),
  fatherSurname: z.string().min(2, 'Apellido muy corto'),
  motherSurname: z.string().min(2, 'Apellido muy corto'),
  dayOfBirth: z.string().min(2, 'Apellido muy corto'),
  phone: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE']).default('MALE'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;