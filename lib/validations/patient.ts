import { z } from "zod";

export const createPatientSchema = z.object({
  dni: z.string()
    .length(8, "DNI debe tener exactamente 8 dígitos")
    .regex(/^\d{8}$/, "DNI debe contener solo números"),
  email: z.string()
    .email("Email inválido"),
  password: z.string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
  confirmPassword: z.string(),
  firstName: z.string()
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string()
    .min(2, "El apellido debe tener al menos 2 caracteres"),
  dayOfBirth: z.string()
    .refine((date) => !isNaN(Date.parse(date)), "Fecha inválida"),
  phone: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE"]),
  profileImage: z.string().url().optional().or(z.literal("")),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

export const updatePatientSchema = z.object({
  email: z.string().email("Email inválido").optional(),
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres").optional(),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres").optional(),
  dayOfBirth: z.string()
    .refine((date) => !isNaN(Date.parse(date)), "Fecha inválida")
    .optional(),
  phone: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE"]).optional(),
  profileImage: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});
