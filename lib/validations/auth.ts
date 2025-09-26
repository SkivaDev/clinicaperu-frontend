import { z } from "zod";
import { dniField, passwordField, userBaseSchema } from "./common";

export const loginSchema = z.object({
  dni: dniField,
  password: passwordField,
});

// 🔹 Registro de usuario normal (paciente, admin, etc.)
export const registerSchema = userBaseSchema.extend({
  password: passwordField,
  confirmPassword: passwordField,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
}); 

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type RegisterPayload = Omit<RegisterFormData, "confirmPassword">;
