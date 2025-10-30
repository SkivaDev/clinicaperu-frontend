import { apiClient } from "@/lib/api";
import { 
  GenerateUploadUrlRequest, 
  GenerateUploadUrlResponse,
  GenerateUploadUrlApiResponse 
} from "@/types/profile";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import axios from "axios";

/**
 * Hook para generar URL prefirmada de S3 y subir archivo
 * Maneja todo el flujo: generar URL -> subir a S3
 */
export const useGenerateUploadUrl = () => {
  const generateUrlMutation = useMutation({
    mutationFn: async (data: GenerateUploadUrlRequest) => {
      const { data: response } = await apiClient.post<GenerateUploadUrlApiResponse>(
        "/uploads/generate-presigned-url",
        data
      );
      return response.data;
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Error al generar URL de subida";
      toast.error(message);
    },
  });

  /**
   * Función helper para subir archivo directamente a S3
   */
  const uploadToS3 = async (file: File, uploadUrl: string): Promise<void> => {
    try {
      await axios.put(uploadUrl, file, {
        headers: {
          'Content-Type': file.type,
        },
        // No enviar credenciales a S3
        withCredentials: false,
      });
    } catch (error) {
      console.error("Error uploading to S3:", error);
      throw new Error("Error al subir el archivo a S3");
    }
  };

  return {
    generateUploadUrl: generateUrlMutation.mutate,
    generateUploadUrlAsync: generateUrlMutation.mutateAsync,
    uploadToS3,
    isGenerating: generateUrlMutation.isPending,
    isSuccess: generateUrlMutation.isSuccess,
    isError: generateUrlMutation.isError,
    error: generateUrlMutation.error,
  };
};
