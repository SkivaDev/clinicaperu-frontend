import { z } from "zod";

export const dniField = z
  .string()
  .length(8, "DNI debe tener 8 dígitos")
  .regex(/^\d+$/, "DNI solo debe contener números");

export const phoneField = z
  .string()
  .regex(
    /^(\+51\s?)?0?\d{1,3}[-\s]?\d{1,3}[-\s]?\d{3,4}$/,
    "Formato de teléfono peruano inválido"
  )
  .optional()
  .or(z.literal(""));

export const profileImage = z
  .string()
  // .url("URL de imagen inválida")
  .nullable()
  .optional()
  .or(z.literal(""))
  .or(z.null());

export const emailField = z
  .string()
  .min(1, "El correo electrónico es requerido")
  .email("Email inválido");

export const passwordField = z
  .string()
  .min(8, "Contraseña debe tener al menos 8 caracteres")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "Debe contener mayúscula, minúscula y número"
  );

export const nameField = z
  .string()
  .min(2, "El nombre debe tener al menos 2 caracteres")
  .max(50, "El nombre no puede exceder 50 caracteres")
  .regex(/^[\p{L} ]+$/u, "Solo puede contener letras y espacios");

export const lastNameField = z
  .string()
  .min(2, "El apellido debe tener al menos 2 caracteres")
  .max(50, "El apellido no puede exceder 50 caracteres")
  .regex(/^[\p{L} ]+$/u, "Solo puede contener letras y espacios");

export const genderField = z.enum(["MALE", "FEMALE"]);

export const userBaseSchema = z.object({
  dni: dniField,
  email: emailField,
  firstName: nameField,
  lastName: lastNameField,
  dayOfBirth: z.string().refine((date) => {
    const birthDate = new Date(date);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    return age >= 18 && age <= 80;
  }, "La edad debe estar entre 18 y 80 años"),
  phone: phoneField,
  gender: genderField,
  profileImage: profileImage,
});
