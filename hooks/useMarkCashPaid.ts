import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "@/lib/api/payments";
import { MarkCashPaidRequest } from "@/types/payment";
import { toast } from "sonner";

/**
 * Hook para marcar pago en efectivo como completado (ADMIN) (HU-030)
 */
export const useMarkCashPaid = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      paymentId,
      data,
    }: {
      paymentId: string;
      data: MarkCashPaidRequest;
    }) => paymentsApi.markCashPaid(paymentId, data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-cash-payments"] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });

      toast.success("Pago marcado como completado", {
        description: "La cita ha sido confirmada exitosamente",
      });
    },

    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message || "Error al marcar pago";

      toast.error("Error al confirmar pago", {
        description: errorMessage,
      });
    },
  });

  return {
    markCashPaid: mutation.mutate,
    isMarking: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
  };
};
