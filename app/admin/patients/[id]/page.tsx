"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { usePatient, useUpdatePatient } from "@/hooks/usePatients";
import { PatientDetailCard } from "@/components/admin/patients/PatientDetailCard";
import { PatientAppointments } from "@/components/admin/patients/PatientAppointments";
import { EditPatientModal } from "@/components/admin/patients/EditPatientModal";
import { PatientListItem } from "@/types/patient";
import { Card, CardContent } from "@/components/ui/card";

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.id as string;

  const { data: patient, isLoading, error } = usePatient(patientId);
  const updatePatient = useUpdatePatient();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleToggleStatus = () => {
    if (!patient) return;

    updatePatient.mutate({
      id: patient.id,
      input: { isActive: !patient.isActive },
    });
  };

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96 bg-white dark:bg-[#0D0F10]">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary dark:border-primary/70 mx-auto mb-4"></div>
          <p className="text-muted-foreground dark:text-gray-300">Cargando paciente...</p>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="flex items-center justify-center h-96 bg-white dark:bg-[#0D0F10]">
        <div className="text-center bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg px-8 py-10">
          <p className="text-error dark:text-red-400 text-lg font-semibold">
            Error al cargar el paciente
          </p>
          <p className="text-muted-foreground dark:text-gray-300 mt-2">Por favor, intenta nuevamente</p>
          <button
            onClick={() => router.push("/admin/patients")}
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 dark:bg-primary/80 dark:hover:bg-primary/70 transition-all duration-300"
          >
            Volver a la lista
          </button>
        </div>
      </div>
    );
  }

  // Convertir PatientDetail a PatientListItem para el modal de edición
  const patientForEdit: PatientListItem = {
    id: patient.id,
    dni: patient.dni,
    firstName: patient.firstName,
    lastName: patient.lastName,
    fullName: `${patient.firstName} ${patient.lastName}`,
    email: patient.email,
    phone: patient.phone,
    gender: patient.gender,
    dayOfBirth: patient.dayOfBirth,
    age: patient.age,
    profileImage: patient.profileImage,
    role: patient.role,
    isActive: patient.isActive,
    createdAt: patient.createdAt,
    statistics: {
      totalAppointments: patient.statistics.totalAppointments,
      confirmedAppointments: patient.statistics.confirmedAppointments,
      attendedAppointments: patient.statistics.attendedAppointments,
      cancelledAppointments: patient.statistics.cancelledAppointments,
      lastAppointmentDate: patient.appointments.length > 0 
        ? patient.appointments[0].startAt 
        : null,
    },
  };

  return (
    <div className="space-y-6 bg-background text-foreground">
      {/* Header */}
      <div className="flex items-center space-x-4 animate-slide-down">
        <button
          onClick={() => router.push("/admin/patients")}
          className="p-2 hover:bg-muted dark:hover:bg-muted/40 rounded-lg transition-all duration-300"
        >
          <ArrowLeft className="w-5 h-5 text-muted-foreground dark:text-gray-300" />
        </button>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Detalle del Paciente
          </h1>
          <p className="text-muted-foreground dark:text-gray-300 mt-1">
            Información completa y historial de citas
          </p>
        </div>
      </div>

      {/* Patient Info Card */}
      <PatientDetailCard
        patient={patient}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-info dark:border-l-info/70 hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 animate-slide-up">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Total de Citas</p>
                <p className="text-3xl font-bold text-card-foreground dark:text-gray-100 mt-2">
                  {patient.statistics.totalAppointments}
                </p>
              </div>
              <div className="p-3 bg-info/10 dark:bg-info/20 rounded-lg">
                <Calendar className="w-8 h-8 text-info dark:text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success dark:border-l-green-500/70 hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.1s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Atendidas</p>
                <p className="text-3xl font-bold text-card-foreground dark:text-gray-100 mt-2">
                  {patient.statistics.attendedAppointments}
                </p>
              </div>
              <div className="p-3 bg-success/10 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="w-8 h-8 text-success dark:text-green-300" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-warning dark:border-l-yellow-500/70 hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Pendientes</p>
                <p className="text-3xl font-bold text-card-foreground dark:text-gray-100 mt-2">
                  {patient.statistics.pendingAppointments}
                </p>
              </div>
              <div className="p-3 bg-warning/10 dark:bg-yellow-900/30 rounded-lg">
                <Clock className="w-8 h-8 text-warning dark:text-yellow-300" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary dark:border-l-blue-500/70 hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Confirmadas</p>
                <p className="text-3xl font-bold text-card-foreground dark:text-gray-100 mt-2">
                  {patient.statistics.confirmedAppointments}
                </p>
              </div>
              <div className="p-3 bg-primary/10 dark:bg-blue-900/30 rounded-lg">
                <CheckCircle className="w-8 h-8 text-primary dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-error dark:border-l-red-500/70 hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.4s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">Canceladas</p>
                <p className="text-3xl font-bold text-card-foreground dark:text-gray-100 mt-2">
                  {patient.statistics.cancelledAppointments}
                </p>
              </div>
              <div className="p-3 bg-error/10 dark:bg-red-900/30 rounded-lg">
                <XCircle className="w-8 h-8 text-error dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-muted dark:border-l-gray-500/70 hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.5s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground dark:text-gray-400">No Asistió</p>
                <p className="text-3xl font-bold text-card-foreground dark:text-gray-100 mt-2">
                  {patient.statistics.noShowAppointments}
                </p>
              </div>
              <div className="p-3 bg-muted/10 dark:bg-muted/20 rounded-lg">
                <AlertCircle className="w-8 h-8 text-muted-foreground dark:text-gray-300" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments History */}
      <PatientAppointments appointments={patient.appointments} />

      {/* Edit Modal */}
      <EditPatientModal
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        patient={patientForEdit}
      />
    </div>
  );
}
