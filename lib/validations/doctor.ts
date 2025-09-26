// lib/validations/doctor.ts
import z from "zod";
import { passwordField, userBaseSchema } from "./common";

// export const createDoctorSchema = z.object({
//   cmp: z
//     .string()
//     .min(6, "El CMP debe tener al menos 6 caracteres")
//     .max(20, "El CMP no puede exceder 20 caracteres")
//     .regex(/^[0-9]+$/, "El CMP debe contener solo números"),
  
//   isActive: z.boolean(),
  
//   yearsOfExperience: z
//     .number()
//     .min(0, "Los años de experiencia no pueden ser negativos")
//     .max(50, "Los años de experiencia no pueden exceder 50 años")
//     .optional(),
    
//   consultationPrice: z
//     .number()
//     .min(0, "El precio de consulta no puede ser negativo")
//     .max(1000, "El precio de consulta no puede exceder S/. 1000")
//     .optional(),
    
//   specialtyId: z
//     .string()
//     .min(1, "La especialidad es requerida"),
    
//   clinicId: z
//     .string()
//     .min(1, "La clínica es requerida"),
    
//   // Campos adicionales para el usuario asociado
//   firstName: z
//     .string()
//     .min(2, "El nombre debe tener al menos 2 caracteres")
//     .max(50, "El nombre no puede exceder 50 caracteres"),
    
//   lastName: z
//     .string()
//     .min(2, "El apellido debe tener al menos 2 caracteres")
//     .max(50, "El apellido no puede exceder 50 caracteres"),
    
//   email: z
//     .string()
//     .email("Formato de email inválido")
//     .min(1, "El email es requerido"),
    
//   phone: z
//     .string()
//     .min(9, "El teléfono debe tener al menos 9 dígitos")
//     .max(15, "El teléfono no puede exceder 15 dígitos")
//     .regex(/^[+]?[\d\s-()]+$/, "Formato de teléfono inválido")
//     .optional(),
    
//   dateOfBirth: z
//     .string()
//     .min(1, "La fecha de nacimiento es requerida")
//     .refine((date) => {
//       const birthDate = new Date(date);
//       const today = new Date();
//       const age = today.getFullYear() - birthDate.getFullYear();
//       return age >= 18 && age <= 80;
//     }, "La edad debe estar entre 18 y 80 años"),
    
//   gender: genderField,
// });

export const doctorBaseSchema = z.object({
    cmp: z
      .number()
      .min(6, "El CMP debe tener al menos 6 caracteres")
      .max(20, "El CMP no puede exceder 20 caracteres"),
  
    isActive: z.boolean().default(true),
  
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


export const updateDoctorSchema = createDoctorSchema.partial();

export type CreateDoctorPayload = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorPayload = z.infer<typeof updateDoctorSchema>;