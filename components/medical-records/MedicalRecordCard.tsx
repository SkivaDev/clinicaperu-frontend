'use client';

import { MedicalRecord } from '@/types/medical-record';
import { Calendar, User, FileText, Paperclip, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface MedicalRecordCardProps {
  record: MedicalRecord;
  onClick: () => void;
  showDoctorInfo?: boolean;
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

export function MedicalRecordCard({
  record,
  onClick,
  showDoctorInfo = true,
}: MedicalRecordCardProps) {
  const recordTypeLabel = RECORD_TYPE_LABELS[record.recordType] || record.recordType;
  const recordTypeColor = RECORD_TYPE_COLORS[record.recordType] || 'bg-muted text-muted-foreground';

  return (
    <div
      onClick={onClick}
      className="group bg-card border border-border rounded-xl p-6 hover:border-primary/50 hover:shadow-md transition-all duration-300 cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${recordTypeColor}`}
            >
              {recordTypeLabel}
            </span>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>

      {/* Fecha */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
        <Calendar className="w-4 h-4" />
        <span>{format(new Date(record.recordDate), 'PPP', { locale: es })}</span>
      </div>

      {/* Doctor Info */}
      {showDoctorInfo && record.createdBy && (
        <div className="flex items-center gap-2 text-sm mb-4">
          <User className="w-4 h-4 text-muted-foreground" />
          <span className="font-medium text-foreground">
            Dr. {record.createdBy.user?.firstName} {record.createdBy.user?.lastName}
          </span>
          {record.createdBy.specialty && (
            <>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">
                {record.createdBy.specialty.name}
              </span>
            </>
          )}
        </div>
      )}

      {/* Diagnosis Preview */}
      <div className="mb-4">
        <p className="text-sm text-foreground line-clamp-2">
          {record.diagnosis}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {record.prescription && (
            <span className="flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              Receta
            </span>
          )}
          {record.attachments.length > 0 && (
            <span className="flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5" />
              {record.attachments.length} archivo(s)
            </span>
          )}
        </div>
        <button className="text-xs text-primary font-medium group-hover:underline">
          Ver detalles
        </button>
      </div>
    </div>
  );
}
