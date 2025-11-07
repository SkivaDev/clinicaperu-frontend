import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "@/lib/api/payments";
import { RefundPaymentRequest } from "@/types/payment";
import { toast } from "sonner";

/**
 * Hook para solicitar reembolso de un pago (HU-030)
 */
export const useRequestRefund = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      paymentId,
      data,
    }: {
      paymentId: string;
      data: RefundPaymentRequest;
    }) => paymentsApi.requestRefund(paymentId, data),

    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["payment-history"] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });

      toast.success("Solicitud de reembolso procesada", {
        description: `Se reembolsará S/ ${data.amount.toFixed(2)} en ${data.estimatedReturnDays}`,
      });
    },

    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message || "Error al solicitar reembolso";

      toast.error("Error en reembolso", {
        description: errorMessage,
      });
    },
  });

  return {
    requestRefund: mutation.mutate,
    isRequesting: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
  };
};
