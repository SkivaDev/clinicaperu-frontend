import { z } from "zod";
import { dniField, passwordField } from "./common";

export const loginSchema = z.object({
  dni: dniField,
  password: z.string().min(6, "Contraseña debe tener al menos 6 caracteres"),
});

export const registerSchema = z
  .object({
    dni: dniField,
    email: z.string().email("Email inválido"),
    names: z.string().min(2, "Nombre muy corto"),
    fatherSurname: z.string().min(2, "Apellido muy corto"),
    motherSurname: z.string().min(2, "Apellido muy corto"),
    dayOfBirth: z.string().min(1, "La fecha de nacimiento es requerida"),
    phone: z.string().optional(),
    gender: z.enum(["MALE", "FEMALE"]),
    password: passwordField,
    confirmPassword: passwordField,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type RegisterPayload = Omit<RegisterFormData, "confirmPassword">;
