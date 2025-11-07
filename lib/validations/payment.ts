import { z } from "zod";
import { luhnCheck, isNotExpired } from "../payment-utils";

/**
 * Schema de validación para datos de tarjeta simulada (HU-030)
 */
export const simulatedCardSchema = z.object({
  cardNumber: z
    .string()
    .min(1, "Número de tarjeta requerido")
    .transform((val) => val.replace(/\s/g, "")) // Remover espacios
    .refine((val) => /^\d{13,19}$/.test(val), {
      message: "Debe tener entre 13 y 19 dígitos",
    })
    .refine(luhnCheck, {
      message: "Número de tarjeta inválido",
    }),

  cardholderName: z
    .string()
    .min(3, "Nombre muy corto")
    .max(50, "Nombre muy largo")
    .regex(/^[A-ZÁÉÍÓÚÑ\s]+$/, {
      message: "Solo mayúsculas, letras y espacios permitidos",
    })
    .transform((val) => val.trim()),

  expiryMonth: z
    .string()
    .regex(/^(0[1-9]|1[0-2])$/, {
      message: "Mes inválido (01-12)",
    }),

  expiryYear: z
    .string()
    .regex(/^\d{2}$/, {
      message: "Año inválido (formato: YY)",
    }),

  cvv: z
    .string()
    .regex(/^\d{3,4}$/, {
      message: "CVV inválido (3-4 dígitos)",
    }),
}).refine(
  (data) => isNotExpired(data.expiryYear, data.expiryMonth),
  {
    message: "Tarjeta expirada",
    path: ["expiryMonth"], // Muestra error en el campo de mes
  }
);

export type SimulatedCardFormData = z.infer<typeof simulatedCardSchema>;

/**
 * Schema para solicitud de reembolso
 */
export const refundRequestSchema = z.object({
  reason: z
    .string()
    .min(10, "La razón debe tener al menos 10 caracteres")
    .max(500, "La razón no puede exceder 500 caracteres"),
});

export type RefundRequestFormData = z.infer<typeof refundRequestSchema>;

/**
 * Schema para marcar pago en efectivo (ADMIN)
 */
export const markCashPaidSchema = z.object({
  notes: z
    .string()
    .min(5, "Las notas deben tener al menos 5 caracteres")
    .max(200, "Las notas no pueden exceder 200 caracteres"),
});

export type MarkCashPaidFormData = z.infer<typeof markCashPaidSchema>;
