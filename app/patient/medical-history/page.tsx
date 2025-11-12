'use client';

import { useState } from 'react';
import { useMyMedicalHistory } from '@/hooks/useMedicalRecords';
import { MedicalRecordCard } from '@/components/medical-records/MedicalRecordCard';
import { MedicalRecordDetailModal } from '@/components/medical-records/MedicalRecordDetailModal';
import { MedicalRecord } from '@/types/medical-record';
import { 
  FileText, 
  Filter, 
  Search, 
  Calendar,
  Loader2,
  FileX
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PatientMedicalHistoryPage() {
  const [page, setPage] = useState(1);
  const [recordType, setRecordType] = useState<
    'CONSULTATION' | 'FOLLOW_UP' | 'EMERGENCY' | undefined
  >(undefined);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const { records, total, isLoading, error } = useMyMedicalHistory({
    page,
    limit: 10,
    recordType,
  });

  console.log("holi records", records)

  const handleRecordClick = (record: MedicalRecord) => {
    setSelectedRecord(record);
    setDetailModalOpen(true);
  };

  const totalPages = Math.ceil(total / 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Mi Historial Médico
          </h1>
          <p className="text-muted-foreground mt-1">
            Accede a todos tus expedientes médicos
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-4 py-2 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Total:</span>
            <span className="text-lg font-bold text-foreground ml-2">{total}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Filtrar por:</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRecordType(undefined)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                recordType === undefined
                  ? 'bg-primary text-white'
                  : 'bg-muted hover:bg-muted/80 text-foreground'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setRecordType('CONSULTATION')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                recordType === 'CONSULTATION'
                  ? 'bg-info text-white'
                  : 'bg-muted hover:bg-muted/80 text-foreground'
              }`}
            >
              Consultas
            </button>
            <button
              onClick={() => setRecordType('FOLLOW_UP')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                recordType === 'FOLLOW_UP'
                  ? 'bg-success text-white'
                  : 'bg-muted hover:bg-muted/80 text-foreground'
              }`}
            >
              Seguimientos
            </button>
            <button
              onClick={() => setRecordType('EMERGENCY')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                recordType === 'EMERGENCY'
                  ? 'bg-error text-white'
                  : 'bg-muted hover:bg-muted/80 text-foreground'
              }`}
            >
              Emergencias
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Cargando historial médico...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-16">
          <FileX className="w-16 h-16 text-error/50 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Error al cargar historial
          </h3>
          <p className="text-muted-foreground text-center">
            No se pudo cargar tu historial médico. Intenta de nuevo.
          </p>
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border rounded-xl">
          <FileText className="w-16 h-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No tienes expedientes médicos
          </h3>
          <p className="text-muted-foreground text-center">
            Tus expedientes médicos aparecerán aquí después de tus consultas
          </p>
        </div>
      ) : (
        <>
          {/* Records Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {records.map((record) => (
              <MedicalRecordCard
                key={record.id}
                record={record}
                onClick={() => handleRecordClick(record)}
                showDoctorInfo={true}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Anterior
              </Button>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                      page === p
                        ? 'bg-primary text-white'
                        : 'bg-muted hover:bg-muted/80 text-foreground'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Siguiente
              </Button>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      <MedicalRecordDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        record={selectedRecord}
      />
    </div>
  );
}
