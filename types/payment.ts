import { Appointment } from "./appointment";
import type { ApiResponse } from "./api.types";

export enum PaymentStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  EXPIRED = "EXPIRED",
  REFUNDED = "REFUNDED"
}

export enum PaymentMethod {
  SIMULATED_CARD = "SIMULATED_CARD",
  CASH_AT_CLINIC = "CASH_AT_CLINIC"
}

export interface Payment {
  id: string;
  appointmentId: string;
  appointment?: Appointment;
  
  // Datos financieros
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  
  // Identificación de transacción
  transactionId: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  refundedAt?: string;
  expiresAt?: string;
  
  // Datos de procesamiento
  processingTimeMs?: number;
  retryCount: number;
  failureReason?: string;
  
  // Metadatos seguros
  metadata?: {
    cardBrand?: string;
    lastFourDigits?: string;
    cardholderName?: string;
    ipAddress?: string;
    simulatedRiskScore?: number;
    paidBy?: string;
    notes?: string;
  };
  
  gatewayResponse?: {
    code: string;
    message: string;
    authorizationCode?: string;
  };
  
  // Refund
  refundReason?: string;
  refundAmount?: number;
}

export interface SimulatedCardData {
  cardNumber: string;
  cardholderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
}

export interface ProcessPaymentRequest {
  simulatedCardData: SimulatedCardData;
}

export interface ProcessPaymentResponse {
  success: boolean;
  payment: Payment;
  appointment?: {
    id: string;
    status: string;
  };
}

export interface PaymentHistoryQuery {
  page?: number;
  limit?: number;
  status?: PaymentStatus;
  dateFrom?: string;
  dateTo?: string;
}

// export interface PaymentHistoryResponse {
//   data: Payment[];
//   pagination: {
//     total: number;
//     page: number;
//     totalPages: number;
//   };
// }

export type PaymentHistoryResponse = ApiResponse<Payment[]>;

export interface RefundPaymentRequest {
  reason: string;
}

export interface RefundPaymentResponse {
  refundId: string;
  amount: number;
  status: PaymentStatus;
  refundedAt: string;
  estimatedReturnDays: string;
}

export interface MarkCashPaidRequest {
  notes: string;
}

export interface BookingWithPayment {
  appointmentId: string;
  paymentId: string;
  payment: {
    amount: number;
    currency: string;
    status: PaymentStatus;
    expiresAt: string;
  };
  slot: {
    startAt: string;
    endAt: string;
  };
  doctor: {
    firstName: string;
    lastName: string;
    specialty: string;
  };
}
