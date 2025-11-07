import { apiClient } from "@/lib/api";
import { UploadUrlResponse } from "@/types/medical-record";
import {
  UploadAttachmentFormData,
  ConfirmAttachmentFormData,
} from "@/lib/validations/medical-record";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import axios from "axios";

const BASE_KEY = "medical-records";

/**
 * Hook para gestionar el upload de archivos adjuntos a expedientes médicos
 * Implementa el flujo de 3 pasos:
 * 1. Generar presigned URL
 * 2. Upload directo a S3
 * 3. Confirmar upload
 */
export const useUploadAttachment = (recordId: string) => {
  const queryClient = useQueryClient();

  // Step 1: Generar presigned URL
  const generateUrlMutation = useMutation({
    mutationFn: async (
      data: UploadAttachmentFormData
    ): Promise<UploadUrlResponse> => {
      const response = await apiClient.post(
        `/medical-records/${recordId}/attachments/upload-url`,
        data
      );
      return response.data.data;
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message || "Error al generar URL de carga";
      toast.error("Error", {
        description: message,
      });
    },
  });

  // Step 2: Upload directo a S3
  const uploadToS3Mutation = useMutation({
    mutationFn: async ({
      uploadUrl,
      file,
    }: {
      uploadUrl: string;
      file: File;
    }): Promise<void> => {
      await axios.put(uploadUrl, file, {
        headers: {
          "Content-Type": file.type,
        },
      });
    },
    onError: (error: any) => {
      toast.error("Error al subir archivo", {
        description: "No se pudo cargar el archivo a S3. Inténtalo de nuevo.",
      });
    },
  });

  // Step 3: Confirmar upload
  const confirmUploadMutation = useMutation({
    mutationFn: async (data: ConfirmAttachmentFormData): Promise<void> => {
      const response = await apiClient.post(
        `/medical-records/${recordId}/attachments/confirm`,
        data
      );
      return response.data.data;
    },
    onSuccess: () => {
      // Invalidate record detail to refresh attachments
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, recordId] });

      toast.success("Archivo adjuntado", {
        description: "El archivo se ha agregado exitosamente al expediente.",
      });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message || "Error al confirmar el archivo";
      toast.error("Error", {
        description: message,
      });
    },
  });

  /**
   * Función principal que ejecuta el flujo completo de upload
   */
  const uploadAttachment = async (file: File) => {
    try {
      // Validar tamaño del archivo
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        toast.error("Archivo muy grande", {
          description: "El tamaño máximo permitido es 10MB.",
        });
        return;
      }

      // Validar tipo de archivo
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Tipo de archivo no permitido", {
          description: "Solo se permiten archivos PDF, JPEG, PNG o WEBP.",
        });
        return;
      }

      // Step 1: Generar URL
      const urlData = await generateUrlMutation.mutateAsync({
        fileName: file.name,
        fileType: file.type,
      });

      // Step 2: Upload a S3
      await uploadToS3Mutation.mutateAsync({
        uploadUrl: urlData.uploadUrl,
        file,
      });

      // Step 3: Confirmar
      await confirmUploadMutation.mutateAsync({
        key: urlData.key,
        name: file.name,
        size: file.size,
      });

      return true;
    } catch (error) {
      console.error("Upload error:", error);
      return false;
    }
  };

  return {
    uploadAttachment,
    isUploading:
      generateUrlMutation.isPending ||
      uploadToS3Mutation.isPending ||
      confirmUploadMutation.isPending,
    isGeneratingUrl: generateUrlMutation.isPending,
    isUploadingToS3: uploadToS3Mutation.isPending,
    isConfirming: confirmUploadMutation.isPending,
    isError:
      generateUrlMutation.isError ||
      uploadToS3Mutation.isError ||
      confirmUploadMutation.isError,
  };
};
