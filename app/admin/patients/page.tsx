"use client";

import React, { useState, useMemo } from "react";
import { UserPlus } from "lucide-react";
import { usePatients, useUpdatePatient } from "@/hooks/usePatients";
import { PatientStats } from "@/components/admin/patients/PatientStats";
import { PatientFilters } from "@/components/admin/patients/PatientFilters";
import { PatientTable } from "@/components/admin/patients/PatientTable";
import { CreatePatientModal } from "@/components/admin/patients/CreatePatientModal";
import { EditPatientModal } from "@/components/admin/patients/EditPatientModal";
import { DeletePatientDialog } from "@/components/admin/patients/DeletePatientDialog";
import { PatientListItem } from "@/types/patient";

export default function PatientsPage() {
  const { data: patients, isLoading, error } = usePatients();
  const updatePatient = useUpdatePatient();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientListItem | null>(null);

  // Filtros y ordenamiento
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [genderFilter, setGenderFilter] = useState<"all" | "MALE" | "FEMALE">("all");
  const [sortBy, setSortBy] = useState<string>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Filtrar y ordenar pacientes
  const filteredPatients = useMemo(() => {
    if (!patients) return [];

    const result = patients.filter((patient) => {
      const matchesSearch =
        patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.dni.includes(searchTerm) ||
        patient.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && patient.isActive) ||
        (statusFilter === "inactive" && !patient.isActive);

      const matchesGender =
        genderFilter === "all" || patient.gender === genderFilter;

      return matchesSearch && matchesStatus && matchesGender;
    });

    // Ordenar
    result.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortBy) {
        case "name":
          aValue = a.fullName.toLowerCase();
          bValue = b.fullName.toLowerCase();
          break;
        case "age":
          aValue = a.age;
          bValue = b.age;
          break;
        case "appointments":
          aValue = a.statistics.totalAppointments;
          bValue = b.statistics.totalAppointments;
          break;
        case "createdAt":
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        default:
          aValue = a.fullName.toLowerCase();
          bValue = b.fullName.toLowerCase();
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [patients, searchTerm, statusFilter, genderFilter, sortBy, sortOrder]);

  const handleToggleStatus = (patient: PatientListItem) => {
    updatePatient.mutate({
      id: patient.id,
      input: { isActive: !patient.isActive },
    });
  };

  const handleEdit = (patient: PatientListItem) => {
    setSelectedPatient(patient);
    setIsEditModalOpen(true);
  };

  const handleDelete = (patient: PatientListItem) => {
    setSelectedPatient(patient);
    setIsDeleteDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando pacientes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-error text-lg font-semibold">Error al cargar pacientes</p>
          <p className="text-muted-foreground mt-2">Por favor, intenta nuevamente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-background text-foreground">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between animate-slide-down">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Gestión de Pacientes
          </h1>
          <p className="text-muted-foreground mt-1">
            Administra los pacientes de la clínica
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 focus:ring-4 focus:ring-primary/30 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Nuevo Paciente
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {patients && <PatientStats patients={patients} />}

      {/* Filters */}
      <PatientFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        genderFilter={genderFilter}
        onGenderFilterChange={setGenderFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
      />

      {/* Patients Table */}
      <PatientTable
        patients={filteredPatients}
        onDelete={handleDelete}
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
      />

      {/* Pagination Info */}
      <div className="flex items-center justify-between bg-white dark:bg-[#131619] px-6 py-3 rounded-lg shadow">
        <div className="text-sm text-gray-700 dark:text-gray-100">
          Mostrando{" "}
          <span className="font-medium">{filteredPatients.length}</span> de{" "}
          <span className="font-medium">{patients?.length || 0}</span> pacientes
        </div>
      </div>

      {/* Modals */}
      <CreatePatientModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <EditPatientModal
        open={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedPatient(null);
        }}
        patient={selectedPatient}
      />

      <DeletePatientDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedPatient(null);
        }}
        patient={selectedPatient}
      />
    </div>
  );
}
