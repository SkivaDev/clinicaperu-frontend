'use client';

import { useState } from 'react';
import { useAppointments } from '@/hooks/useAppointments';
import { usePatientMedicalRecords } from '@/hooks/useMedicalRecords';
import { MedicalRecordCard } from '@/components/medical-records/MedicalRecordCard';
import { MedicalRecordDetailModal } from '@/components/medical-records/MedicalRecordDetailModal';
import { MedicalRecord } from '@/types/medical-record';
import { 
  Users, 
  Search,
  Loader2,
  UserX,
  FileText,
  Activity,
  ChevronRight
} from 'lucide-react';
// import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function DoctorPatientsPage() {
  const { appointments, isLoading: loadingAppointments } = useAppointments();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Get unique patients from attended appointments
  const patients = appointments
    .filter((apt) => ['ATTENDED', 'CONFIRMED'].includes(apt.status))
    .reduce((acc, apt) => {
      if (apt.user && !acc.find((p) => p.id === apt.user!.id)) {
        acc.push({
          id: apt.user.id,
          firstName: apt.user.firstName,
          lastName: apt.user.lastName,
          email: apt.user.email,
          profileImage: apt.user.profileImage,
          appointmentsCount: appointments.filter(
            (a) => a.user?.id === apt.user!.id && a.status === 'ATTENDED'
          ).length,
        });
      }
      return acc;
    }, [] as { id: string; firstName: string; lastName: string; email: string; profileImage: string | null; appointmentsCount: number }[]);

  // Filter patients by search term
  const filteredPatients = patients.filter(
    (patient) =>
      patient.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRecordClick = (record: MedicalRecord) => {
    setSelectedRecord(record);
    setDetailModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Mis Pacientes
          </h1>
          <p className="text-muted-foreground mt-1">
            Accede al historial médico de tus pacientes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-4 py-2 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Total:</span>
            <span className="text-lg font-bold text-foreground ml-2">
              {patients.length}
            </span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar paciente por nombre o email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      {/* Content */}
      {loadingAppointments ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Cargando pacientes...</p>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border rounded-xl">
          <UserX className="w-16 h-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {searchTerm ? 'No se encontraron pacientes' : 'No tienes pacientes'}
          </h3>
          <p className="text-muted-foreground text-center">
            {searchTerm
              ? 'Intenta con otro término de búsqueda'
              : 'Tus pacientes aparecerán aquí después de atender consultas'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patients List */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Pacientes ({filteredPatients.length})
            </h2>
            <div className="space-y-2">
              {filteredPatients.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => setSelectedPatientId(patient.id)}
                  className={`w-full flex items-center gap-3 p-4 rounded-lg border transition-all ${
                    selectedPatientId === patient.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    {patient.profileImage ? (
                      <Image
                        src={patient.profileImage}
                        alt={`${patient.firstName} ${patient.lastName}`}
                        width={40}
                        height={40}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <Users className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {patient.firstName} {patient.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {patient.appointmentsCount} consulta(s)
                    </p>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 flex-shrink-0 transition-colors ${
                      selectedPatientId === patient.id
                        ? 'text-primary'
                        : 'text-muted-foreground'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Patient Medical Records */}
          <div className="lg:col-span-2">
            {selectedPatientId ? (
              <PatientMedicalHistory
                patientId={selectedPatientId}
                patientName={
                  filteredPatients.find((p) => p.id === selectedPatientId)
                    ? `${filteredPatients.find((p) => p.id === selectedPatientId)!.firstName} ${
                        filteredPatients.find((p) => p.id === selectedPatientId)!.lastName
                      }`
                    : ''
                }
                onRecordClick={handleRecordClick}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] border border-dashed border-border rounded-xl">
                <FileText className="w-12 h-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  Selecciona un paciente para ver su historial
                </p>
              </div>
            )}
          </div>
        </div>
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

// Subcomponent for patient medical history
interface PatientMedicalHistoryProps {
  patientId: string;
  patientName: string;
  onRecordClick: (record: MedicalRecord) => void;
}

function PatientMedicalHistory({
  patientId,
  patientName,
  onRecordClick,
}: PatientMedicalHistoryProps) {
  const { records, isLoading, error } = usePatientMedicalRecords(patientId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Loader2 className="w-6 h-6 text-primary animate-spin mb-4" />
        <p className="text-sm text-muted-foreground">Cargando historial...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 border border-error/20 rounded-xl bg-error/5">
        <Activity className="w-12 h-12 text-error/50 mb-4" />
        <p className="text-sm text-error">Error al cargar historial médico</p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border rounded-xl">
        <FileText className="w-12 h-12 text-muted-foreground/50 mb-4" />
        <p className="text-sm text-muted-foreground">
          No hay expedientes médicos para {patientName}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        Historial de {patientName} ({records.length})
      </h2>
      <div className="space-y-4">
        {records.map((record) => (
          <MedicalRecordCard
            key={record.id}
            record={record}
            onClick={() => onRecordClick(record)}
            showDoctorInfo={false}
          />
        ))}
      </div>
    </div>
  );
}
