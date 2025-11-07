import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "@/lib/api/payments";
import { ProcessPaymentRequest } from "@/types/payment";
import { toast } from "sonner";

/**
 * Hook para procesar un pago con tarjeta simulada (HU-030)
 */
export const useProcessPayment = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      paymentId,
      data,
    }: {
      paymentId: string;
      data: ProcessPaymentRequest;
    }) => paymentsApi.processPayment(paymentId, data),

    onSuccess: (data) => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["payment-history"] });
      queryClient.invalidateQueries({ queryKey: ["payment", data.payment.id] });

      toast.success("¡Pago procesado exitosamente!", {
        description: `Transacción: ${data.payment.transactionId}`,
      });
    },

    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message || "Error al procesar el pago";

      toast.error("Error en el pago", {
        description: errorMessage,
      });
    },
  });

  return {
    processPayment: mutation.mutate,
    isProcessing: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data,
  };
};
