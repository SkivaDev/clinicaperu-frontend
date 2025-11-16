'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGenerateUploadUrl } from '@/hooks/useGenerateUploadUrl';
import { toast } from 'sonner';
import Image from 'next/image';

interface ImageUploadPreviewProps {
  defaultValue?: string | null; // URL prefirmada del perfil actual
  onChange: (key: string | null) => void; // Callback con la key de S3
  disabled?: boolean;
}

/**
 * Componente inteligente para subir imágenes a S3
 * Maneja todo el flujo: preview local -> generar URL -> subir a S3 -> devolver key
 */
export function ImageUploadPreview({ 
  defaultValue, 
  onChange, 
  disabled = false 
}: ImageUploadPreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(defaultValue || null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { generateUploadUrlAsync, uploadToS3 } = useGenerateUploadUrl();

  // Actualizar preview cuando cambia defaultValue
  useEffect(() => {
    if (defaultValue) {
      setPreviewUrl(defaultValue);
    }
  }, [defaultValue]);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Solo se permiten imágenes (JPEG, PNG, WEBP)');
      return;
    }

    // Validar tamaño (5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('La imagen no puede superar los 5MB');
      return;
    }

    // Mostrar preview local
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    setSelectedFile(file);
    setUploadStatus('idle');
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploadStatus('uploading');
      setUploadProgress(0);

      // 1. Generar URL prefirmada
      const { uploadUrl, key } = await generateUploadUrlAsync({
        fileName: selectedFile.name,
        fileType: selectedFile.type,
      });

      setUploadProgress(30);

      // 2. Subir archivo a S3
      await uploadToS3(selectedFile, uploadUrl);

      setUploadProgress(100);
      setUploadStatus('success');

      // 3. Notificar al componente padre con la key
      onChange(key);
      
      toast.success('Imagen subida exitosamente');
    } catch (error) {
      console.error('Error uploading image:', error);
      setUploadStatus('error');
      toast.error('Error al subir la imagen');
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
    setUploadStatus('idle');
    setUploadProgress(0);
    onChange(null);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      {/* Preview de la imagen */}
      <div className="flex items-center gap-4">
        {previewUrl && previewUrl !== '/default-profile.png' ? (
          <div className="relative">
            <Image
              src={previewUrl}
              alt="Preview"
              width={128}
              height={128}
              className="w-32 h-32 rounded-full object-cover border-4 border-primary/20 shadow-lg"
            />
            {uploadStatus === 'success' && (
              <div className="absolute -top-2 -right-2 bg-success rounded-full p-1 shadow-md">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
            )}
            {uploadStatus === 'error' && (
              <div className="absolute -top-2 -right-2 bg-error rounded-full p-1 shadow-md">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
            )}
          </div>
        ) : (
          <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
            <Upload className="w-8 h-8 text-muted-foreground" />
          </div>
        )}

        <div className="flex-1 space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled || uploadStatus === 'uploading'}
          />

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleButtonClick}
              disabled={disabled || uploadStatus === 'uploading'}
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              Seleccionar imagen
            </Button>

            {selectedFile && uploadStatus === 'idle' && (
              <Button
                type="button"
                onClick={handleUpload}
                disabled={disabled}
                className="gap-2 text-white"
              >
                <Upload className="w-4 h-4" />
                Subir
              </Button>
            )}

            {previewUrl && uploadStatus !== 'uploading' && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleRemove}
                disabled={disabled}
                className="gap-2"
              >
                <X className="w-4 h-4" />
                Eliminar
              </Button>
            )}
          </div>

          {/* Estado de subida */}
          {uploadStatus === 'uploading' && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Subiendo imagen... {uploadProgress}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {uploadStatus === 'success' && (
            <p className="text-sm text-success flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Imagen subida correctamente
            </p>
          )}

          {uploadStatus === 'error' && (
            <p className="text-sm text-error flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              Error al subir la imagen
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            Formatos: JPEG, PNG, WEBP. Tamaño máximo: 5MB
          </p>
        </div>
      </div>
    </div>
  );
}
