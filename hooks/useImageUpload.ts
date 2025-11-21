import { useState } from 'react';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

interface GenerateUploadUrlResponse {
  statusCode: number;
  message: string;
  data: {
    uploadUrl: string;
    key: string;
  };
}

interface UseImageUploadReturn {
  uploadImage: (file: File) => Promise<string | null>;
  isUploading: boolean;
  uploadError: string | null;
  uploadProgress: number;
}

/**
 * Hook para subir imágenes a S3 usando URLs prefirmadas
 * 
 * @example
 * const { uploadImage, isUploading } = useImageUpload();
 * 
 * const handleUpload = async (file: File) => {
 *   const s3Key = await uploadImage(file);
 *   if (s3Key) {
 *     console.log('Imagen subida:', s3Key);
 *   }
 * };
 */
export const useImageUpload = (): UseImageUploadReturn => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImage = async (file: File): Promise<string | null> => {
    setIsUploading(true);
    setUploadError(null);
    setUploadProgress(0);

    try {
      // Validar tamaño en cliente (máximo 2MB) aunque el backend permite hasta 5MB
      const maxSize = 2 * 1024 * 1024; // 2MB
      if (file.size > maxSize) {
        const errorMessage = 'La imagen es demasiado grande. Tamaño máximo: 2MB';
        setUploadError(errorMessage);
        toast.error(errorMessage);
        return null;
      }

      // Validar tipo de archivo (alineado con GenerateUploadUrlDto en el backend)
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        const errorMessage = 'Tipo de archivo no permitido. Solo se aceptan imágenes JPG, PNG o WEBP';
        setUploadError(errorMessage);
        toast.error(errorMessage);
        return null;
      }

      // Paso 1: Obtener URL prefirmada del backend
      const response = await apiClient.post<GenerateUploadUrlResponse>(
        '/uploads/generate-presigned-url',
        {
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        }
      );

      const { uploadUrl, key } = response.data.data;

      // Paso 2: Subir el archivo directamente a S3 usando la URL prefirmada
      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      setUploadProgress(100);
      toast.success('Imagen subida exitosamente');
      
      return key;
    } catch (error: any) {
      console.error('Error al subir imagen:', error);
      
      let errorMessage = 'Error al subir la imagen';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setUploadError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadImage, isUploading, uploadError, uploadProgress };
};
