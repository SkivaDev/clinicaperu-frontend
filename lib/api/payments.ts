import { ApiResponse } from "@/types/api.types";
import { apiClient } from "../api";
import {
  Payment,
  ProcessPaymentRequest,
  ProcessPaymentResponse,
  PaymentHistoryQuery,
  PaymentHistoryResponse,
  RefundPaymentRequest,
  RefundPaymentResponse,
  MarkCashPaidRequest,
} from "@/types/payment";

// // ApiResponse type used by backend
// interface ApiResponse<T> {
//   statusCode: number;
//   message: string;
//   data: T;
// }

/**
 * API client para operaciones de pagos (HU-030)
 */
export const paymentsApi = {
  /**
   * Procesar pago con tarjeta simulada
   */
  processPayment: async (
    paymentId: string,
    data: ProcessPaymentRequest
  ): Promise<ProcessPaymentResponse> => {
    const response = await apiClient.post<ApiResponse<ProcessPaymentResponse>>(
      `/payments/${paymentId}/process`,
      data
    );
    return response.data.data;
  },

  /**
   * Obtener historial de pagos del paciente
   */
  getPaymentHistory: async (
    query: PaymentHistoryQuery = {}
  ): Promise<PaymentHistoryResponse> => {
    const params = new URLSearchParams();
    
    if (query.page) params.append("page", query.page.toString());
    if (query.limit) params.append("limit", query.limit.toString());
    if (query.status) params.append("status", query.status);
    if (query.dateFrom) params.append("dateFrom", query.dateFrom);
    if (query.dateTo) params.append("dateTo", query.dateTo);

    const response = await apiClient.get<ApiResponse<Payment[]>>(
      `/payments/history?${params.toString()}`
    );
    return response.data;
  },

  /**
   * Solicitar reembolso de un pago
   */
  requestRefund: async (
    paymentId: string,
    data: RefundPaymentRequest
  ): Promise<RefundPaymentResponse> => {
    const response = await apiClient.post<ApiResponse<RefundPaymentResponse>>(
      `/payments/${paymentId}/refund`,
      data
    );
    return response.data.data;
  },

  /**
   * Marcar pago en efectivo como completado (ADMIN)
   */
  markCashPaid: async (
    paymentId: string,
    data: MarkCashPaidRequest
  ): Promise<Payment> => {
    const response = await apiClient.patch<ApiResponse<Payment>>(
      `/payments/${paymentId}/mark-paid-cash`,
      data
    );
    return response.data.data;
  },

  /**
   * Obtener pagos en efectivo pendientes (ADMIN)
   */
  getPendingCashPayments: async (): Promise<Payment[]> => {
    const response = await apiClient.get<ApiResponse<Payment[]>>(
      "/payments/pending-cash"
    );
    return response.data.data;
  },

  /**
   * Obtener un pago por ID
   */
  getPaymentById: async (paymentId: string): Promise<Payment> => {
    const response = await apiClient.get<ApiResponse<Payment>>(
      `/payments/${paymentId}`
    );
    return response.data.data;
  },
};
