// lib/validations/doctor.ts
import z from "zod";
import { passwordField, userBaseSchema } from "./common";

export const doctorBaseSchema = z.object({
    cmp: z
      .number()
      .min(10000, "El CMP debe tener al menos 5 caracteres")
      .max(99999999999999999999, "El CMP no puede exceder 20 caracteres"),
  
    isActive: z.boolean(),
  
    yearsOfExperience: z
      .number()
      .min(0, "Los años de experiencia no pueden ser negativos")
      .max(50, "No puede exceder 50 años")
      .optional(),
  
    consultationPrice: z
      .number()
      .min(0, "El precio no puede ser negativo")
      .max(1000, "No puede exceder S/. 1000")
      .optional(),
  
    specialtyId: z.string().min(1, "La especialidad es requerida"),
    clinicId: z.string().min(1, "La clínica es requerida"),
  });

  export const createDoctorSchema = doctorBaseSchema.extend(
    userBaseSchema.extend({
      password: passwordField,
      confirmPassword: passwordField,
    }).shape
  ).refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });


// export const updateDoctorSchema = createDoctorSchema.partial();
export const updateDoctorSchema = doctorBaseSchema
  .extend(userBaseSchema.shape) // base user
  .extend({
    password: passwordField.optional().or(z.literal("")),
    confirmPassword: passwordField.optional().or(z.literal("")),
  })
  .refine(
    (data) => !data.password || data.password === data.confirmPassword,
    {
      message: "Las contraseñas no coinciden",
      path: ["confirmPassword"],
    }
  );

export type CreateDoctorPayload = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorFormData = z.infer<typeof updateDoctorSchema>;
export type UpdateDoctorPayload = Omit<UpdateDoctorFormData, "confirmPassword">;
