import { z } from "zod";
import { nameField } from "./common";

export const createSpecialtySchema = z.object({
  name: nameField,
  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(250, "La descripción no puede exceder 250 caracteres"),
  isActive: z.boolean(),
});

export const updateSpecialtySchema = z.object({
  name: nameField.optional(),
  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(250, "La descripción no puede exceder 250 caracteres")
    .optional(),
  isActive: z.boolean().optional(),
});

export type CreateSpecialtyPayload = z.infer<typeof createSpecialtySchema>;
export type UpdateSpecialtyPayload = z.infer<typeof updateSpecialtySchema>;
