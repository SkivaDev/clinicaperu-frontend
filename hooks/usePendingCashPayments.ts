import { useQuery } from "@tanstack/react-query";
import { paymentsApi } from "@/lib/api/payments";

/**
 * Hook para obtener pagos en efectivo pendientes (ADMIN) (HU-030)
 */
export const usePendingCashPayments = () => {
  const paymentsQuery = useQuery({
    queryKey: ["pending-cash-payments"],
    queryFn: () => paymentsApi.getPendingCashPayments(),
    staleTime: 2 * 60 * 1000, // 2 minutos
    retry: 2,
  });

  return {
    payments: paymentsQuery.data || [],
    isLoading: paymentsQuery.isLoading,
    isError: paymentsQuery.isError,
    error: paymentsQuery.error,
    refetch: paymentsQuery.refetch,
  };
};
