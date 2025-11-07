'use client';

import { useState } from 'react';
import { MedicalRecord } from '@/types/medical-record';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { VitalSignsDisplay } from './VitalSignsDisplay';
import {
  Calendar,
  User,
  FileText,
  Download,
  Loader2,
  X,
  Paperclip,
  MapPin,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useDownloadAttachment } from '@/hooks/useMedicalRecords';
import { toast } from 'sonner';

interface MedicalRecordDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: MedicalRecord | null;
}

const RECORD_TYPE_LABELS: Record<string, string> = {
  CONSULTATION: 'Consulta',
  FOLLOW_UP: 'Seguimiento',
  EMERGENCY: 'Emergencia',
};

const RECORD_TYPE_COLORS: Record<string, string> = {
  CONSULTATION: 'bg-info/10 text-info border-info/20',
  FOLLOW_UP: 'bg-success/10 text-success border-success/20',
  EMERGENCY: 'bg-error/10 text-error border-error/20',
};

export function MedicalRecordDetailModal({
  open,
  onOpenChange,
  record,
}: MedicalRecordDetailModalProps) {
  if (!record) return null;

  const recordTypeLabel = RECORD_TYPE_LABELS[record.recordType] || record.recordType;
  const recordTypeColor = RECORD_TYPE_COLORS[record.recordType] || 'bg-muted text-muted-foreground';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold mb-2">
                Expediente Médico
              </DialogTitle>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${recordTypeColor}`}
              >
                {recordTypeLabel}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Header Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            {/* Fecha */}
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-medium">Fecha</p>
                <p className="text-sm font-semibold text-foreground">
                  {format(new Date(record.recordDate), 'PPP', { locale: es })}
                </p>
              </div>
            </div>

            {/* Doctor */}
            {record.createdBy && (
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Doctor</p>
                  <p className="text-sm font-semibold text-foreground">
                    Dr. {record.createdBy.user?.firstName}{' '}
                    {record.createdBy.user?.lastName}
                  </p>
                  {record.createdBy.specialty && (
                    <p className="text-xs text-muted-foreground">
                      {record.createdBy.specialty.name}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Clinic Info */}
            {record.createdBy?.clinic && (
              <div className="flex items-center gap-3 md:col-span-2">
                <MapPin className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Clínica</p>
                  <p className="text-sm font-semibold text-foreground">
                    {record.createdBy.clinic.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {record.createdBy.clinic.address}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Diagnosis */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Diagnóstico
            </h3>
            <div className="p-4 bg-card border border-border rounded-lg">
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {record.diagnosis}
              </p>
            </div>
          </div>

          {/* Prescription */}
          {record.prescription && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-success" />
                Receta Médica
              </h3>
              <div className="p-4 bg-success/5 border border-success/20 rounded-lg">
                <p className="text-sm text-foreground whitespace-pre-wrap">
                  {record.prescription}
                </p>
              </div>
            </div>
          )}

          {/* Notes */}
          {record.notes && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-info" />
                Notas Adicionales
              </h3>
              <div className="p-4 bg-info/5 border border-info/20 rounded-lg">
                <p className="text-sm text-foreground whitespace-pre-wrap">
                  {record.notes}
                </p>
              </div>
            </div>
          )}

          {/* Vital Signs */}
          {record.vitalSigns && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">
                Signos Vitales
              </h3>
              <VitalSignsDisplay vitalSigns={record.vitalSigns} />
            </div>
          )}

          {/* Attachments */}
          {record.attachments.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-primary" />
                Archivos Adjuntos ({record.attachments.length})
              </h3>
              <div className="space-y-2">
                {record.attachments.map((attachment) => (
                  <AttachmentItem
                    key={attachment.key}
                    recordId={record.id}
                    attachment={attachment}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Subcomponent for attachment items
interface AttachmentItemProps {
  recordId: string;
  attachment: MedicalRecord['attachments'][0];
}

function AttachmentItem({ recordId, attachment }: AttachmentItemProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      // Call the API to get presigned URL
      const response = await fetch(
        `/medical-records/${recordId}/attachments/${attachment.key}/download-url`,
        {
          method: 'GET',
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error('Error al generar URL de descarga');
      }

      const data = await response.json();
      const { downloadUrl } = data.data;

      // Open download URL in new window
      window.open(downloadUrl, '_blank');

      toast.success('Descargando archivo', {
        description: `${attachment.name}`,
      });
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Error al descargar', {
        description: 'No se pudo generar el enlace de descarga.',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), 'PPp', { locale: es });
  };

  return (
    <div className="flex items-center justify-between p-3 bg-muted/50 border border-border rounded-lg hover:bg-muted transition-colors">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="p-2 rounded-lg bg-primary/10">
          <FileText className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {attachment.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatFileSize(attachment.size)} • {formatDate(attachment.uploadedAt)}
          </p>
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleDownload}
        disabled={isDownloading}
        className="gap-2 flex-shrink-0"
      >
        {isDownloading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Descargando
          </>
        ) : (
          <>
            <Download className="w-4 h-4" />
            Descargar
          </>
        )}
      </Button>
    </div>
  );
}
