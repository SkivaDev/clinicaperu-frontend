import { Payment, PaymentStatus, PaymentMethod } from "@/types/payment";
import { differenceInHours } from "date-fns";

/**
 * Formatea número de tarjeta con espacios (4242 4242 4242 4242)
 */
export function formatCardNumber(value: string): string {
  const cleaned = value.replace(/\s/g, "");
  const chunks = cleaned.match(/.{1,4}/g) || [];
  return chunks.join(" ");
}

/**
 * Detecta la marca de tarjeta basado en el número
 */
export function detectCardBrand(cardNumber: string): string {
  const cleaned = cardNumber.replace(/\s/g, "");
  
  if (/^4/.test(cleaned)) return "VISA";
  if (/^5[1-5]/.test(cleaned)) return "MASTERCARD";
  if (/^3[47]/.test(cleaned)) return "AMEX";
  if (/^6(?:011|5)/.test(cleaned)) return "DISCOVER";
  if (/^35/.test(cleaned)) return "JCB";
  
  return "UNKNOWN";
}

/**
 * Formatea monto en moneda peruana
 * @param amount - El monto a formatear (debe ser un número)
 * @param currency - Código de moneda (por defecto: "PEN")
 */
export function formatCurrency(amount: number, currency: string = "PEN"): string {
  // Verificar que sea un número válido
  if (typeof amount !== 'number' || isNaN(amount)) {
    console.warn('Se esperaba un número en formatCurrency, se recibió:', amount);
    return currency === "PEN" ? 'S/ 0.00' : `${currency} 0.00`;
  }
  
  // Formatear con 2 decimales y separadores de miles
  const formattedAmount = amount.toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  
  return currency === "PEN" ? `S/ ${formattedAmount}` : `${currency} ${formattedAmount}`;
}

/**
 * Valida número de tarjeta usando algoritmo de Luhn
 */
export function luhnCheck(cardNumber: string): boolean {
  const cleaned = cardNumber.replace(/\s/g, "");
  
  if (!/^\d+$/.test(cleaned)) return false;
  if (cleaned.length < 13 || cleaned.length > 19) return false;
  
  let sum = 0;
  let isEven = false;
  
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned.charAt(i), 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
}

/**
 * Valida si la tarjeta no está expirada
 */
export function isNotExpired(year: string, month: string): boolean {
  const now = new Date();
  const currentYear = now.getFullYear() % 100; // Últimos 2 dígitos
  const currentMonth = now.getMonth() + 1;
  
  const expiryYear = parseInt(year, 10);
  const expiryMonth = parseInt(month, 10);
  
  if (expiryYear > currentYear) return true;
  if (expiryYear === currentYear && expiryMonth >= currentMonth) return true;
  
  return false;
}

/**
 * Determina si se puede solicitar reembolso para un pago
 */
export function canRequestRefund(payment: Payment): boolean {
  // Solo pagos completados pueden ser reembolsados
  if (payment.status !== PaymentStatus.COMPLETED) return false;
  
  // Si ya fue reembolsado, no se puede volver a reembolsar
  if (payment.refundedAt) return false;
  
  // Si no hay appointment, no se puede determinar
  if (!payment.appointment?.slot) return false;
  
  // Si la cita no está cancelada, no se puede reembolsar
  if (payment.appointment.status !== "CANCELLED") return false;
  
  // Validar que la cancelación fue con al menos 24 horas de anticipación
  if (!payment.appointment.cancelledAt) return false;
  
  const slotStartAt = new Date(payment.appointment.slot.startAt);
  const cancelledAt = new Date(payment.appointment.cancelledAt);
  
  const hoursDifference = differenceInHours(slotStartAt, cancelledAt);
  
  return hoursDifference >= 24;
}

/**
 * Obtiene el label legible del estado de pago
 */
export function getPaymentStatusLabel(status: PaymentStatus): string {
  const labels: Record<PaymentStatus, string> = {
    [PaymentStatus.PENDING]: "Pendiente",
    [PaymentStatus.PROCESSING]: "Procesando",
    [PaymentStatus.COMPLETED]: "Completado",
    [PaymentStatus.FAILED]: "Fallido",
    [PaymentStatus.EXPIRED]: "Expirado",
    [PaymentStatus.REFUNDED]: "Reembolsado",
  };
  
  return labels[status] || status;
}

/**
 * Obtiene el variant del badge según el estado
 */
export function getPaymentStatusVariant(
  status: PaymentStatus
): "default" | "secondary" | "destructive" | "outline" | "success" {
  const variants: Record<PaymentStatus, "default" | "secondary" | "destructive" | "outline" | "success"> = {
    [PaymentStatus.PENDING]: "outline",
    [PaymentStatus.PROCESSING]: "secondary",
    [PaymentStatus.COMPLETED]: "success",
    [PaymentStatus.FAILED]: "destructive",
    [PaymentStatus.EXPIRED]: "destructive",
    [PaymentStatus.REFUNDED]: "default",
  };
  
  return variants[status] || "default";
}

/**
 * Obtiene el label legible del método de pago
 */
export function getPaymentMethodLabel(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    [PaymentMethod.SIMULATED_CARD]: "Tarjeta de Crédito/Débito",
    [PaymentMethod.CASH_AT_CLINIC]: "Efectivo en Clínica",
  };
  
  return labels[method] || method;
}

/**
 * Calcula el tiempo restante en milisegundos hasta la expiración
 */
export function getTimeRemainingMs(expiresAt: string): number {
  const now = Date.now();
  const expires = new Date(expiresAt).getTime();
  return Math.max(0, expires - now);
}

/**
 * Formatea tiempo restante en formato legible (MM:SS)
 */
export function formatTimeRemaining(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * Valida formato de CVV
 */
export function isValidCVV(cvv: string, cardBrand?: string): boolean {
  if (!cvv) return false;
  
  // AMEX usa 4 dígitos, el resto 3
  if (cardBrand === "AMEX") {
    return /^\d{4}$/.test(cvv);
  }
  
  return /^\d{3}$/.test(cvv);
}

/**
 * Máscara para mostrar solo últimos 4 dígitos de tarjeta
 */
export function maskCardNumber(cardNumber: string): string {
  const cleaned = cardNumber.replace(/\s/g, "");
  if (cleaned.length < 4) return cardNumber;
  
  const lastFour = cleaned.slice(-4);
  return `•••• •••• •••• ${lastFour}`;
}
