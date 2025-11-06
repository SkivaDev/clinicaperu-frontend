"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import { usePatient, useUpdatePatient } from "@/hooks/usePatients";
import { PatientDetailCard } from "@/components/admin/patients/PatientDetailCard";
import { PatientAppointments } from "@/components/admin/patients/PatientAppointments";
import { EditPatientModal } from "@/components/admin/patients/EditPatientModal";
import { PatientListItem } from "@/types/patient";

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
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-red-600 text-lg font-semibold">
            Error al cargar el paciente
          </p>
          <p className="text-gray-500 mt-2">Por favor, intenta nuevamente</p>
          <button
            onClick={() => router.push("/admin/patients")}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => router.push("/admin/patients")}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Detalle del Paciente
          </h1>
          <p className="text-muted-foreground mt-1">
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
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total de Citas</p>
              <p className="text-2xl font-bold text-gray-900">
                {patient.statistics.totalAppointments}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Atendidas</p>
              <p className="text-2xl font-bold text-gray-900">
                {patient.statistics.attendedAppointments}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pendientes</p>
              <p className="text-2xl font-bold text-gray-900">
                {patient.statistics.pendingAppointments}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Confirmadas</p>
              <p className="text-2xl font-bold text-gray-900">
                {patient.statistics.confirmedAppointments}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Canceladas</p>
              <p className="text-2xl font-bold text-gray-900">
                {patient.statistics.cancelledAppointments}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <AlertCircle className="w-6 h-6 text-gray-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">No Asistió</p>
              <p className="text-2xl font-bold text-gray-900">
                {patient.statistics.noShowAppointments}
              </p>
            </div>
          </div>
        </div>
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
