import z from "zod";
import { emailField, phoneField } from "./common";

export const createClinicSchema = z.object({
  name: z
    .string()
    .min(5, "El nombre debe tener al menos 5 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres"),
  address: z
    .string()
    .min(5, "La dirección debe tener al menos 5 caracteres")
    .max(100, "La dirección no puede exceder 100 caracteres"),
  ubigeoDist: z
    .string()
    .min(2, "El distrito es requerido")
    .max(50, "El distrito no puede exceder 50 caracteres"),
  ubigeoProv: z
    .string()
    .min(2, "La provincia es requerida")
    .max(50, "La provincia no puede exceder 50 caracteres"),
  ubigeoDept: z
    .string()
    .min(2, "El departamento es requerido")
    .max(50, "El departamento no puede exceder 50 caracteres"),
  phone: phoneField.optional(),
  email: emailField.optional(),
  isActive: z.boolean(),
});

export const updateClinicSchema = z.object({
  name: z
    .string()
    .min(5, "El nombre debe tener al menos 5 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .optional(),
  address: z
    .string()
    .min(5, "La dirección debe tener al menos 5 caracteres")
    .max(100, "La dirección no puede exceder 100 caracteres")
    .optional(),
  ubigeoDist: z
    .string()
    .min(2, "El distrito es requerido")
    .max(50, "El distrito no puede exceder 50 caracteres")
    .optional(),
  ubigeoProv: z
    .string()
    .min(2, "La provincia es requerida")
    .max(50, "La provincia no puede exceder 50 caracteres")
    .optional(),
  ubigeoDept: z
    .string()
    .min(2, "El departamento es requerido")
    .max(50, "El departamento no puede exceder 50 caracteres")
    .optional(),
  phone: phoneField.optional(),
  email: emailField.optional(),
  isActive: z.boolean().optional(),
});

export type CreateClinicPayload = z.infer<typeof createClinicSchema>;
export type UpdateClinicPayload = z.infer<typeof updateClinicSchema>;
