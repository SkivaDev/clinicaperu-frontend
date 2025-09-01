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
  names: z.string().min(2, 'Nombre muy corto'),
  fatherSurname: z.string().min(2, 'Apellido muy corto'),
  motherSurname: z.string().min(2, 'Apellido muy corto'),
  dayOfBirth: z.string().min(1, "La fecha de nacimiento es requerida"),
  phone: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE"]),
  password: z.string()
    .min(8, 'Contraseña debe tener al menos 8 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Contraseña debe contener mayúscula, minúscula y número'),
  confirmPassword: z.string().min(8, 'Contraseña debe tener al menos 8 caracteres'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

export type LoginFormData = z.infer<typeof loginSchema>;
// Para enviar al backend sin confirmPassword
export type RegisterFormData = z.infer<typeof registerSchema>;
export type RegisterPayload = Omit<RegisterFormData, "confirmPassword">;