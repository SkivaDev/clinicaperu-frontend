import { z } from "zod";

export const dniField = z
  .string()
  .length(8, "DNI debe tener 8 dígitos")
  .regex(/^\d+$/, "DNI solo debe contener números");

export const phoneField = z
  .string()
  .regex(
    /^(\+51\s?)?0?\d{1,3}[-\s]?\d{1,3}[-\s]?\d{3,4}$/, "Formato de teléfono peruano inválido")
  .optional()
  .or(z.literal(""));

export const emailField =  z
.string()
.email("Email inválido")
.optional()
.or(z.literal(""));

export const passwordField = z
  .string()
  .min(8, "Contraseña debe tener al menos 8 caracteres")
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Debe contener mayúscula, minúscula y número");

export const nameField = z
  .string()
  .min(2, "El nombre debe tener al menos 2 caracteres")
  .max(50, "El nombre no puede exceder 50 caracteres")
  .regex(/^[a-zA-ZÀ-ÿ\s]+$/, "Solo puede contener letras y espacios");
