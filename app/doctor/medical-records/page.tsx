'use client';

import { useState } from 'react';
import { useAppointments } from '@/hooks/useAppointments';
import { CreateMedicalRecordModal } from '@/components/medical-records/CreateMedicalRecordModal';
// import { AttachmentUploader } from '@/components/medical-records/AttachmentUploader';
import { Appointment } from '@/types/appointment';
import { 
  FileText, 
  Calendar, 
  User, 
  Clock,
  Loader2,
  CheckCircle,
  FileCheck,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Image from 'next/image';

export default function DoctorMedicalRecordsPage() {
  const { appointments, isLoading } = useAppointments();
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Filter attended appointments without medical record
  const attendedAppointments = appointments.filter(
    (apt) => apt.status === 'ATTENDED' && !apt.medicalRecord
  );

  const handleCreateRecord = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setCreateModalOpen(true);
  };

  const handleSuccess = () => {
    setSelectedAppointment(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Expedientes Médicos
          </h1>
          <p className="text-muted-foreground mt-1">
            Crea expedientes médicos para consultas atendidas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-4 py-2 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Pendientes:</span>
            <span className="text-lg font-bold text-warning ml-2">
              {attendedAppointments.length}
            </span>
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-info/10 border border-info/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <FileCheck className="w-5 h-5 text-info flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-info mb-1">
              Importante
            </p>
            <p className="text-sm text-foreground">
              Crea expedientes médicos para todas las consultas atendidas. Los pacientes
              recibirán una notificación por email cuando su expediente esté disponible.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Cargando citas atendidas...</p>
        </div>
      ) : attendedAppointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border rounded-xl">
          <CheckCircle className="w-16 h-16 text-success/50 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            No hay citas pendientes
          </h3>
          <p className="text-muted-foreground text-center">
            Todas las citas atendidas ya tienen su expediente médico
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {attendedAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onCreateRecord={() => handleCreateRecord(appointment)}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <CreateMedicalRecordModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        appointment={selectedAppointment}
        onSuccess={handleSuccess}
      />
    </div>
  );
}

// Subcomponent for appointment card
interface AppointmentCardProps {
  appointment: Appointment;
  onCreateRecord: () => void;
}

function AppointmentCard({ appointment, onCreateRecord }: AppointmentCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 hover:shadow-md transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            {appointment.user?.profileImage ? (
              <Image
                src={appointment.user.profileImage}
                alt={`${appointment.user.firstName} ${appointment.user.lastName}`}
                width={48}
                height={48}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="w-6 h-6 text-primary" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-lg">
              {appointment.user?.firstName} {appointment.user?.lastName}
            </h3>
            <p className="text-sm text-muted-foreground">
              {appointment.user?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Appointment Details */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-3 text-sm">
          <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <span className="text-foreground font-medium">
            {appointment.slot && format(new Date(appointment.slot.startAt), 'PPP', { locale: es })}
          </span>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <span className="text-foreground">
            {appointment.slot && format(new Date(appointment.slot.startAt), 'p', { locale: es })}
          </span>
        </div>

        {appointment.reason && (
          <div className="flex items-start gap-3 text-sm">
            <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <p className="text-muted-foreground">{appointment.reason}</p>
          </div>
        )}
      </div>

      {/* Status Badge */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border bg-success/10 text-success border-success/20">
          <CheckCircle className="w-3.5 h-3.5 mr-1" />
          Atendida
        </span>

        <Button
          onClick={onCreateRecord}
          className="gap-2"
          size="sm"
        >
          <Plus className="w-4 h-4" />
          Crear Expediente
        </Button>
      </div>
    </div>
  );
}
