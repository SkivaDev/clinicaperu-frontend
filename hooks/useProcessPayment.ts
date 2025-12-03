import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "@/lib/api/payments";
import { ProcessPaymentRequest } from "@/types/payment";
import { toast } from "sonner";
import { AxiosError } from "axios";

interface PaymentErrorResponse {
  message?: string;
  statusCode?: number;
  error?: string;
}

/**
 * Hook para procesar un pago con tarjeta simulada (HU-030)
 * Maneja errores específicos como 410 (pago expirado) y 402 (pago rechazado)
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

    onError: (error: AxiosError<PaymentErrorResponse>) => {
      const status = error.response?.status;
      const errorMessage =
        error.response?.data?.message || "Error al procesar el pago";

      // Manejar error 410 (Gone) - Pago expirado
      if (status === 410) {
        toast.error("Tiempo expirado", {
          description:
            "El tiempo para completar el pago ha expirado. La cita ha sido cancelada.",
        });
        // Invalidar para refrescar la lista de citas
        queryClient.invalidateQueries({ queryKey: ["appointments"] });
        return;
      }

      // Manejar error 402 (Payment Required) - Pago rechazado pero reintentable
      if (status === 402) {
        toast.error("Pago rechazado", {
          description: errorMessage,
        });
        return;
      }

      // Error genérico
      toast.error("Error en el pago", {
        description: errorMessage,
      });
    },
  });

  // Determinar si el error es por expiración (410)
  const isExpired =
    mutation.error instanceof AxiosError &&
    mutation.error.response?.status === 410;

  return {
    processPayment: mutation.mutate,
    isProcessing: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    isExpired,
    error: mutation.error,
    data: mutation.data,
  };
};
