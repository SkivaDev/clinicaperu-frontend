"use client";

import React, { useState, useMemo } from "react";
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
  MapPin,
  Clock,
  Star,
  Badge,
} from "lucide-react";
import { useDoctors } from "@/hooks/useDoctors";
import { Doctor } from "@/types/doctor";

export default function DoctorsPage() {
  const {
    doctors,
    isLoading,
    error: fetchError,
    updateDoctor,
    isUpdating,
  } = useDoctors();

  const [searchTerm, setSearchTerm] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("all");
  const [clinicFilter, setClinicFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortBy, setSortBy] = useState<
    "name" | "specialty" | "experience" | "rating" | "appointments"
  >("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // 🔥 Lógica central en un useMemo
  const filteredDoctors = useMemo(() => {
    if (!doctors) return [];

    const result = doctors.filter((doctor) => {
      const matchesSearch =
        doctor.user?.firstName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        doctor.user?.lastName
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        doctor.cmp.toString().includes(searchTerm) ||
        doctor.user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialty?.name.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesSpecialty =
        specialtyFilter === "all" || doctor.specialty?.name === specialtyFilter;
      const matchesClinic =
        clinicFilter === "all" || doctor.clinic?.name === clinicFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && doctor.isActive) ||
        (statusFilter === "inactive" && !doctor.isActive);

      return (
        matchesSearch && matchesSpecialty && matchesClinic && matchesStatus
      );
    });

    const sortedResult = result.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return sortedResult;
  }, [
    doctors,
    searchTerm,
    specialtyFilter,
    clinicFilter,
    statusFilter,
    sortBy,
    sortOrder,
  ]);

  // const handleDelete = async () => {
  //   if (!selectedDoctor) return;

  //   deleteDoctor(selectedDoctor.id, {
  //     onSuccess: () => {
  //       setDeleteModalOpen(false);
  //       setSelectedDoctor(null);
  //     },
  //   });
  // };
  const handleDisable = async () => {
    if (!selectedDoctor) return;

    await updateDoctor({
      id: selectedDoctor.id,
      data: { isActive: false },
    });
    setDeleteModalOpen(false);
    setSelectedDoctor(null);
  };

  const handleToggleStatus = async (doctor: Doctor) => {
    updateDoctor({
      id: doctor.id,
      data: { isActive: !doctor.isActive },
    });
  };

  const getUniqueSpecialties = () => {
    return [...new Set(doctors.map((doctor) => doctor.specialty?.name))].sort();
  };

  const getUniqueClinics = () => {
    return [...new Set(doctors.map((doctor) => doctor.clinic?.name))].sort();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">Doctores</h1>
          <p className="text-muted-foreground mt-1">
            Gestiona los médicos especialistas del sistema
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/admin/doctors/new">
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Doctor
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <UserCheck className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Doctores
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {doctors.length}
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
              <p className="text-sm font-medium text-gray-600">Activos</p>
              <p className="text-2xl font-bold text-gray-900">
                {doctors.filter((d) => d.isActive).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Pacientes
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {doctors.reduce((total, d) => total + d.attendedPatients, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Citas</p>
              <p className="text-2xl font-bold text-gray-900">
                {doctors.reduce(
                  (total, d) => total + d.attendedAppointments,
                  0
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col space-y-4">
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar doctores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap gap-4">
            {/* Specialty Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todas las especialidades</option>
                {getUniqueSpecialties().map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
              </select>
            </div>

            {/* Clinic Filter */}
            <div>
              <select
                value={clinicFilter}
                onChange={(e) => setClinicFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todas las clínicas</option>
                {getUniqueClinics().map((clinic) => (
                  <option key={clinic} value={clinic}>
                    {clinic}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "all" | "active" | "inactive"
                  )
                }
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                }
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                {sortOrder === "asc" ? (
                  <SortAsc className="w-4 h-4" />
                ) : (
                  <SortDesc className="w-4 h-4" />
                )}
              </button>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "name"
                      | "specialty"
                      | "experience"
                      | "rating"
                      | "appointments"
                  )
                }
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="name">Nombre</option>
                <option value="specialty">Especialidad</option>
                <option value="experience">Experiencia</option>
                <option value="rating">Calificación</option>
                <option value="appointments">Citas</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Especialidad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Clínica
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDoctors.map((doctor) => (
                <tr key={doctor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <UserCheck className="h-5 w-5 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <Badge className="w-3 h-3 mr-1" />
                          CMP: {doctor.cmp}
                        </div>
                        <div className="text-xs text-gray-400">
                          {doctor.yearsOfExperience} años de experiencia
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Stethoscope className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">
                        {doctor.specialty?.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">
                        {doctor.clinic?.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm space-y-1">
                      <div className="flex items-center">
                        <Mail className="w-3 h-3 text-gray-400 mr-2" />
                        <span className="text-gray-900 truncate max-w-xs">
                          {doctor.user?.email}
                        </span>
                      </div>
                      {doctor.user?.phone && (
                        <div className="flex items-center">
                          <Phone className="w-3 h-3 text-gray-400 mr-2" />
                          <span className="text-gray-900">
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
                        <span className="ml-1 text-sm text-gray-600">
                          ({doctor.rating})
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex justify-between">
                          <span>Citas:</span>
                          <span className="font-medium">
                            {doctor.attendedAppointments}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Pacientes:</span>
                          <span className="font-medium">
                            {doctor.attendedPatients}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Consulta:</span>
                          <span className="font-medium text-green-600">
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
                          ? "bg-green-100 text-green-800 hover:bg-green-200"
                          : "bg-red-100 text-red-800 hover:bg-red-200"
                      } transition-colors`}
                    >
                      {doctor.isActive ? "Activo" : "Inactivo"}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link href={`/admin/doctors/${doctor.id}/schedule`}>
                        <button
                          className="p-2 text-purple-600 hover:text-purple-900 hover:bg-purple-100 rounded-lg transition-colors"
                          title="Gestionar horarios"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                      </Link>
                      <Link href={`/admin/doctors/${doctor.id}`}>
                        <button
                          className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Editar doctor"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </Link>
                      <button
                        onClick={() => {
                          setSelectedDoctor(doctor);
                          setDeleteModalOpen(true);
                        }}
                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-colors"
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

        {filteredDoctors.length === 0 && (
          <div className="text-center py-12">
            <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-sm font-medium text-gray-900">
              No se encontraron doctores
            </h3>
            <p className="text-sm text-gray-500">
              {doctors.length === 0
                ? "Comienza registrando tu primer doctor"
                : "Intenta ajustar los filtros de búsqueda"}
            </p>
          </div>
        )}
      </div>

      {/* Inhabilitar Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-yellow-100 rounded-full">
                <AlertCircle className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="mt-4 text-center">
                <h3 className="text-lg font-medium text-gray-900">
                  Inhabilitar Doctor
                </h3>
                <p className="text-sm text-gray-500 mt-2">
                  Por motivos de{" "}
                  <strong>auditoría, historial médico y trazabilidad</strong>,
                  no es posible eliminar a un doctor del sistema.
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  En su lugar, puedes <strong>inhabilitar</strong> al Dr.{" "}
                  {selectedDoctor?.user?.firstName}{" "}
                  {selectedDoctor?.user?.lastName}. Esto impedirá que reciba
                  nuevas citas, pero su historial y registros se mantendrán
                  intactos.
                </p>
              </div>
              <div className="flex justify-center space-x-4 mt-8">
                <button
                  onClick={() => setDeleteModalOpen(false)}
                  disabled={isUpdating}
                  className="px-4 py-2 bg-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-400 focus:ring-4 focus:ring-gray-200 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDisable}
                  disabled={isUpdating}
                  className="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 focus:ring-4 focus:ring-yellow-300 transition-colors disabled:opacity-50 flex items-center"
                >
                  {isUpdating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Inhabilitando...
                    </>
                  ) : (
                    "Inhabilitar Doctor"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pagination (para cuando se implemente) */}
      <div className="flex items-center justify-between bg-white px-6 py-3 rounded-lg shadow">
        <div className="text-sm text-gray-700">
          Mostrando{" "}
          <span className="font-medium">{filteredDoctors.length}</span> de{" "}
          <span className="font-medium">{doctors.length}</span> doctores
        </div>

        {/* Espacio para futura paginación */}
        <div className="flex space-x-2">
          <button
            disabled
            className="px-3 py-1 text-sm bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed"
          >
            Anterior
          </button>
          <button
            disabled
            className="px-3 py-1 text-sm bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
