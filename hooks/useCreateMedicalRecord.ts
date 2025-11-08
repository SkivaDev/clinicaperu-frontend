import { apiClient } from "@/lib/api";
import { MedicalRecord } from "@/types/medical-record";
import { CreateMedicalRecordFormData } from "@/lib/validations/medical-record";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const BASE_KEY = "medical-records";

/**
 * Hook para crear un expediente médico
 */
export const useCreateMedicalRecord = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (
      data: CreateMedicalRecordFormData
    ): Promise<MedicalRecord> => {
      console.log("🚀 Sending medical record to API:", data);
      const response = await apiClient.post("/medical-records", data);
      console.log("✅ API Response:", response.data);
      return response.data.data;
    },
    onSuccess: (data) => {
      console.log("✅ Medical record created successfully:", data);
      // Invalidate queries relacionadas
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ["appointments"] });

      toast.success("Expediente médico creado", {
        description: "El expediente se ha guardado exitosamente y el paciente ha sido notificado.",
      });
    },
    onError: (error: any) => {
      console.error("❌ Error creating medical record:", error);
      console.error("❌ Error response:", error.response?.data);
      const message =
        error.response?.data?.message || "Error al crear el expediente médico";
      toast.error("Error", {
        description: message,
      });
    },
  });

  return {
    createMedicalRecord: createMutation.mutate,
    createMedicalRecordAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isSuccess: createMutation.isSuccess,
    isError: createMutation.isError,
    error: createMutation.error,
    data: createMutation.data,
  };
};
