import { useQuery } from "@tanstack/react-query";
import { paymentsApi } from "@/lib/api/payments";
import { PaymentHistoryQuery } from "@/types/payment";

/**
 * Hook para obtener historial de pagos del paciente (HU-030)
 */
export const usePaymentHistory = (query: PaymentHistoryQuery = {}) => {
  const queryKey = ["payment-history", query];

  const paymentHistoryQuery = useQuery({
    queryKey,
    queryFn: () => paymentsApi.getPaymentHistory(query),
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 2,
  });

  return {
    payments: paymentHistoryQuery.data?.data || [],
    pagination: paymentHistoryQuery.data?.pagination,
    isLoading: paymentHistoryQuery.isLoading,
    isError: paymentHistoryQuery.isError,
    error: paymentHistoryQuery.error,
    refetch: paymentHistoryQuery.refetch,
  };
};
