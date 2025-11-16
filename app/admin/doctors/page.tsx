"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  UserCheck,
  Stethoscope,
  Building2,
  Calendar,
  Users,
  AlertCircle,
  CheckCircle,
  Filter,
  SortAsc,
  SortDesc,
  Phone,
  Mail,
  Star,
  Badge,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  useDoctors,
  useDoctorCanDeactivate,
  type DoctorsFilters,
} from "@/hooks/useDoctors";
import { Doctor } from "@/types/doctor";
import { Card, CardContent } from "@/components/ui/card";
import { useDebounce } from "@/hooks/useDebounce";
import { useSpecialties } from "@/hooks/useSpecialties";
import { useClinics } from "@/hooks/useClinics";
import { DeactivateDoctorModal } from "@/components/admin/doctors/DeactivateDoctorModal";

function DoctorsPageContent() {
  const {
    doctors,
    stats,
    meta,
    isLoading,
    isError,
    error,
    updateDoctor,
    deactivateDoctor,
    isDeactivating,
    filters,
    updateFilters,
  } = useDoctors({ syncUrl: true });

  const { specialties } = useSpecialties();
  const { clinics } = useClinics();

  const [searchTerm, setSearchTerm] = useState(filters.search ?? "");
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const debouncedSearch = useDebounce(searchTerm, 400);

  const {
    data: canDeactivateData,
    refetch: refetchCanDeactivate,
    isFetching: isValidatingDeactivate,
    error: canDeactivateError,
  } = useDoctorCanDeactivate(selectedDoctor?.id, {
    enabled: Boolean(deactivateModalOpen && selectedDoctor?.id),
  });

  const validationError = useMemo(() => {
    if (!canDeactivateError) return null;
    return canDeactivateError instanceof Error
      ? canDeactivateError.message
      : "No se pudo validar la desactivación. Intenta nuevamente.";
  }, [canDeactivateError]);

  useEffect(() => {
    updateFilters({
      search: debouncedSearch || undefined,
      page: 1,
    });
  }, [debouncedSearch, updateFilters]);

  const handleFilterChange = <Key extends keyof DoctorsFilters>(
    key: Key,
    value: DoctorsFilters[Key] | undefined,
  ) => {
    const partial = { [key]: value } as Partial<DoctorsFilters>;

    if (key !== "page") {
      partial.page = 1;
    }

    // Normalizar valores vacíos a undefined para limpiar filtros
    if (partial[key] === "" || partial[key] === null) {
      partial[key] = undefined;
    }

    updateFilters(partial);
  };

  const specialtyOptions = useMemo(
    () =>
      specialties
        .map((specialty) => ({ id: specialty.id, name: specialty.name }))
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    [specialties],
  );

  const clinicOptions = useMemo(
    () =>
      clinics
        .map((clinic) => ({ id: clinic.id, name: clinic.name }))
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    [clinics],
  );

  // const handleDelete = async () => {
  //   if (!selectedDoctor) return;

  //   deleteDoctor(selectedDoctor.id, {
  //     onSuccess: () => {
  //       setDeleteModalOpen(false);
  //       setSelectedDoctor(null);
  //     },
  //   });
  // };
  const handleOpenDeactivateModal = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setDeactivateModalOpen(true);
  };

  const handleValidateDeactivate = () => {
    if (!selectedDoctor) return;
    refetchCanDeactivate();
  };

  const handleCloseDeactivateModal = () => {
    setDeactivateModalOpen(false);
    setSelectedDoctor(null);
  };

  const handleConfirmDeactivate = () => {
    if (!selectedDoctor) return;

    deactivateDoctor(selectedDoctor.id, {
      onSuccess: () => {
        handleCloseDeactivateModal();
      },
    });
  };

  const handleToggleStatus = async (doctor: Doctor) => {
    updateDoctor({
      id: doctor.id,
      data: { isActive: !doctor.isActive },
    });
  };

  // const formatDate = (dateString: string) => {
  //   return new Date(dateString).toLocaleDateString("es-ES", {
  //     year: "numeric",
  //     month: "short",
  //     day: "numeric",
  //   });
  // };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(price);
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating)
            ? "text-yellow-400 fill-current"
            : i < rating
            ? "text-yellow-400 fill-current opacity-50"
            : "text-gray-300"
        }`}
      />
    ));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando doctores...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error font-semibold">Error al cargar los doctores</p>
          <p className="text-muted-foreground mt-2">
            {error instanceof Error ? error.message : "Intenta de nuevo más tarde."}
          </p>
        </div>
      </div>
    );
  }

  const totalDoctors = meta?.total ?? doctors.length;
  const currentPage = meta?.page ?? filters.page ?? 1;
  const totalPages = meta?.totalPages ?? 1;

  return (
    <div className="space-y-6 bg-background text-foreground">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between animate-slide-down">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Doctores
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestiona los médicos especialistas del sistema
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/admin/doctors/new">
            <button className="inline-flex items-center px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 focus:ring-4 focus:ring-primary/30 transition-all duration-300 shadow-lg hover:shadow-xl">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Doctor
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
    <Card className="border-l-4 border-l-info hover:shadow-xl transition-all duration-300 animate-slide-up">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Doctores</p>
            <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.totalDoctors || 0}</p>
          </div>
          <div className="p-3 bg-info/10 rounded-lg">
            <UserCheck className="w-8 h-8 text-info" />
          </div>
        </div>
      </CardContent>
    </Card>

    <Card className="border-l-4 border-l-success hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.1s'}}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Activos</p>
            <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.activeDoctors || 0}</p>
          </div>
          <div className="p-3 bg-success/10 rounded-lg">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
        </div>
      </CardContent>
    </Card>

    <Card className="border-l-4 border-l-primary hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Pacientes</p>
            <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.totalPatients || 0}</p>
          </div>
          <div className="p-3 bg-primary/10 rounded-lg">
            <Users className="w-8 h-8 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>

    <Card className="border-l-4 border-l-warning hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Citas</p>
            <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.totalAppointments || 0}</p>
          </div>
          <div className="p-3 bg-warning/10 rounded-lg">
            <Calendar className="w-8 h-8 text-warning" />
          </div>
        </div>
      </CardContent>
    </Card>
  </div>

  {/* Filters and Search */}
  <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg shadow p-6 border border-card-border">
    <div className="flex flex-col space-y-4">
      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Buscar doctores..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-[#131619] dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap gap-4">
        {/* Specialty Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={filters.specialtyId ?? "all"}
            onChange={(e) =>
              handleFilterChange(
                "specialtyId",
                e.target.value === "all" ? undefined : e.target.value,
              )
            }
            className="bg-white dark:bg-[#0D0F10] dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todas las especialidades</option>
            {specialtyOptions.map((specialty) => (
              <option key={specialty.id} value={specialty.id}>
                {specialty.name}
              </option>
            ))}
          </select>
        </div>

        {/* Clinic Filter */}
        <div>
          <select
            value={filters.clinicId ?? "all"}
            onChange={(e) =>
              handleFilterChange(
                "clinicId",
                e.target.value === "all" ? undefined : e.target.value,
              )
            }
            className="bg-white dark:bg-[#0D0F10] dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todas las clínicas</option>
            {clinicOptions.map((clinic) => (
              <option key={clinic.id} value={clinic.id}>
                {clinic.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={
              typeof filters.isActive === "boolean"
                ? filters.isActive
                  ? "active"
                  : "inactive"
                : "all"
            }
            onChange={(e) => {
              if (e.target.value === "all") {
                handleFilterChange("isActive", undefined);
              } else {
                handleFilterChange("isActive", e.target.value === "active");
              }
            }}
            className="bg-white dark:bg-[#0D0F10] dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() =>
              handleFilterChange(
                "sortOrder",
                filters.sortOrder === "asc" ? "desc" : "asc",
              )
            }
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            {filters.sortOrder === "asc" ? (
              <SortAsc className="w-4 h-4" />
            ) : (
              <SortDesc className="w-4 h-4" />
            )}
          </button>
          <select
            value={filters.sortBy ?? "lastName"}
            onChange={(e) =>
              handleFilterChange(
                "sortBy",
                e.target.value as typeof filters.sortBy,
              )
            }
            className="bg-white dark:bg-[#0D0F10] dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="firstName">Nombre</option>
            <option value="lastName">Apellido</option>
            <option value="cmp">CMP</option>
            <option value="createdAt">Fecha creación</option>
            <option value="updatedAt">Última actualización</option>
          </select>
        </div>
      </div>
    </div>
  </div>

  {/* Doctors Table */}
  <div className="rounded-lg shadow overflow-hidden border border-card-border">
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-table-head-bg text-left text-xs text-muted-foreground uppercase font-medium">
          <tr>
            <th className="px-6 py-4 tracking-wider">
              Doctor
            </th>
            <th className="px-6 py-4 tracking-wider">
              Especialidad
            </th>
            <th className="px-6 py-4 tracking-wider">
              Clínica
            </th>
            <th className="px-6 py-4 tracking-wider">
              Contacto
            </th>
            <th className="px-6 py-4 tracking-wider">
              Performance
            </th>
            <th className="px-6 py-4 tracking-wider">
              Estado
            </th>
            <th className="px-6 py-4 text-right tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-[#131619] divide-y divide-gray-200 dark:divide-gray-700">
          {doctors.map((doctor, index) => (
            <tr 
              key={doctor.id} 
              className={`hover:bg-gray-50 dark:hover:bg-[#252a2e] transition-colors ${
                index % 2 === 0 ? 'dark:bg-[#131619]' : 'dark:bg-[#1C2023]'
              }`}
            >
              <td className="px-6 py-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10">
                    <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                      <Badge className="w-3 h-3 mr-1" />
                      CMP: {doctor.cmp}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">
                      {doctor.yearsOfExperience} años de experiencia
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center">
                  <Stethoscope className="w-4 h-4 text-gray-400 dark:text-gray-500 mr-2" />
                  <span className="text-sm text-gray-900 dark:text-gray-100">
                    {doctor.specialty?.name}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center">
                  <Building2 className="w-4 h-4 text-gray-400 dark:text-gray-500 mr-2" />
                  <span className="text-sm text-gray-900 dark:text-gray-100">
                    {doctor.clinic?.name}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="text-sm space-y-1">
                  <div className="flex items-center">
                    <Mail className="w-3 h-3 text-gray-400 dark:text-gray-500 mr-2" />
                    <span className="text-gray-900 dark:text-gray-100 truncate max-w-xs">
                      {doctor.user?.email}
                    </span>
                  </div>
                  {doctor.user?.phone && (
                    <div className="flex items-center">
                      <Phone className="w-3 h-3 text-gray-400 dark:text-gray-500 mr-2" />
                      <span className="text-gray-900 dark:text-gray-100">
                        {doctor.user?.phone}
                      </span>
                    </div>
                  )}
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="space-y-2">
                  <div className="flex items-center">
                    {getRatingStars(doctor.rating)}
                    <span className="ml-1 text-sm text-gray-600 dark:text-gray-400">
                      ({doctor.rating})
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                    <div className="flex justify-between">
                      <span>Citas:</span>
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {doctor.attendedAppointments}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pacientes:</span>
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {doctor.attendedPatients}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Consulta:</span>
                      <span className="font-medium text-green-600 dark:text-green-400">
                        {formatPrice(doctor.consultationPrice ?? 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <button
                  onClick={() => handleToggleStatus(doctor)}
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    doctor.isActive
                      ? "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800"
                      : "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800"
                  } transition-colors`}
                >
                  {doctor.isActive ? "Activo" : "Inactivo"}
                </button>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end space-x-2">
                  {/*TODO: <Link href={`/admin/doctors/${doctor.id}/schedule`}>
                    <button
                      className="p-2 text-purple-600 hover:text-purple-900 hover:bg-purple-100 dark:text-purple-400 dark:hover:text-purple-300 dark:hover:bg-purple-950 rounded-lg transition-colors"
                      title="Gestionar horarios"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                  </Link> */}
                  <Link href={`/admin/doctors/${doctor.id}`}>
                    <button
                      className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950 rounded-lg transition-colors"
                      title="Editar doctor"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </Link>
                  <button
                    onClick={() => handleOpenDeactivateModal(doctor)}
                    className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950 rounded-lg transition-colors"
                    title="Eliminar doctor"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {doctors.length === 0 && (
      <div className="text-center py-12">
        <UserCheck className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
          No se encontraron doctores
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {totalDoctors === 0
            ? "Comienza registrando tu primer doctor"
            : "Intenta ajustar los filtros de búsqueda"}
        </p>
      </div>
    )}
  </div>

  <DeactivateDoctorModal
    open={deactivateModalOpen}
    onClose={handleCloseDeactivateModal}
    doctor={selectedDoctor}
    validation={canDeactivateData ?? null}
    isValidating={isValidatingDeactivate}
    error={validationError}
    onValidate={handleValidateDeactivate}
    onConfirm={handleConfirmDeactivate}
    isConfirming={isDeactivating}
  />

  {/* Pagination */}
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gray-50 dark:bg-[#0D0F10] px-6 py-3 rounded-lg shadow border border-card-border">
    <div className="text-sm text-gray-700 dark:text-gray-300">
      Mostrando <span className="font-medium">{doctors.length}</span> de {" "}
      <span className="font-medium">{totalDoctors}</span> doctores
    </div>

    <div className="flex items-center gap-2">
      <select
        value={filters.limit ?? 10}
        onChange={(e) => handleFilterChange("limit", Number(e.target.value))}
        className="px-3 py-1 text-sm bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg"
      >
        {[10, 20, 50, 100].map((option) => (
          <option key={option} value={option}>
            {option} / página
          </option>
        ))}
      </select>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => handleFilterChange("page", Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          Anterior
        </button>
        <span className="text-sm text-gray-600 dark:text-gray-300">
          Página {currentPage} de {totalPages}
        </span>
        <button
          onClick={() => handleFilterChange("page", Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
        >
          Siguiente
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
</div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-96">
          <div className="text-center animate-fade-in">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando doctores...</p>
          </div>
        </div>
      }
    >
      <DoctorsPageContent />
    </Suspense>
  );
}
