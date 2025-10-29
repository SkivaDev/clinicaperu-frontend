"use client";

import { useState } from 'react';
import { useDoctorSchedules } from '@/hooks/useDoctorSchedules';
import { Button } from '@/components/ui/button';
import { Plus, AlertCircle } from 'lucide-react';
import { ScheduleList } from '@/components/doctor/ScheduleList';
import { CreateScheduleModal } from '@/components/doctor/CreateScheduleModal';
import { EditScheduleModal } from '@/components/doctor/EditScheduleModal';
import { DeactivateScheduleModal } from '@/components/doctor/DeactivateScheduleModal';
import { Schedule } from '@/types/schedule';
import { ScheduleFormData } from '@/lib/validations/schedule';

export default function DoctorAvailabilityPage() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);

  const {
    schedules,
    isLoading,
    isError,
    createSchedule,
    isCreating,
    updateSchedule,
    isUpdating,
    deleteSchedule,
    isDeleting,
  } = useDoctorSchedules();

  const handleCreateSchedule = (data: ScheduleFormData) => {
    createSchedule(
      data,
      {
        onSuccess: () => {
          setCreateModalOpen(false);
        },
      }
    );
  };

  const handleEditSchedule = (scheduleId: string, data: ScheduleFormData) => {
    updateSchedule(
      { scheduleId, payload: data },
      {
        onSuccess: () => {
          setEditModalOpen(false);
          setSelectedSchedule(null);
        },
      }
    );
  };

  const handleDeactivateSchedule = () => {
    if (selectedSchedule) {
      deleteSchedule(selectedSchedule.id, {
        onSuccess: () => {
          setDeactivateModalOpen(false);
          setSelectedSchedule(null);
        },
      });
    }
  };

  const handleEditClick = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setEditModalOpen(true);
  };

  const handleDeactivateClick = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setDeactivateModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando horarios...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error font-semibold">Error al cargar los horarios</p>
          <p className="text-muted-foreground mt-2">Por favor, intenta de nuevo más tarde</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-background text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between animate-slide-down">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Gestión de Horarios
          </h1>
          <p className="text-muted-foreground mt-1">
            Define tu disponibilidad semanal para recibir citas
          </p>
        </div>
        <Button onClick={() => setCreateModalOpen(true)} className="gap-2 text-white">
          <Plus className="w-4 h-4" />
          Agregar nuevo horario
        </Button>
      </div>

      {/* Lista de horarios */}
      <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <ScheduleList
          schedules={schedules}
          onEdit={handleEditClick}
          onDeactivate={handleDeactivateClick}
        />
      </div>

      {/* Modals */}
      <CreateScheduleModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateSchedule}
        isLoading={isCreating}
      />

      <EditScheduleModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        schedule={selectedSchedule}
        onSubmit={handleEditSchedule}
        isLoading={isUpdating}
      />

      <DeactivateScheduleModal
        open={deactivateModalOpen}
        onOpenChange={setDeactivateModalOpen}
        schedule={selectedSchedule}
        onConfirm={handleDeactivateSchedule}
        isLoading={isDeleting}
      />
    </div>
  );
}
