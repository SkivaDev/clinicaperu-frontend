"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  Stethoscope,
  Filter,
  SortAsc,
  SortDesc,
  CheckCircle,
} from "lucide-react";
import { useSpecialties } from "@/hooks/useSpecialties";
import { Specialty } from "@/types/specialty";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { DeactivateSpecialtyModal } from "@/components/admin/specialties/DeactivateSpecialtyModal"; 

export default function SpecialtiesPage() {
  const {
    specialties,
    stats,
    // meta,
    isLoading,
    // error: fetchError,
    deactivateSpecialty,
    isDeactivating,
  } = useSpecialties();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [sortBy, setSortBy] = useState<"name" | "doctorCount" | "createdAt">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | null>(null);

  // Filtrado y ordenamiento
  const filteredSpecialties = useMemo(() => {
    if (!specialties) return [];

    const result = specialties.filter((specialty) => {
      const matchesSearch =
        specialty.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        specialty?.description?.toLowerCase()?.includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && specialty.isActive) ||
        (statusFilter === "inactive" && !specialty.isActive);

      return matchesSearch && matchesStatus;
    });

    const sortedResult = result.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      if (sortBy === "createdAt") {
        aValue = new Date(a.createdAt).getTime();
        bValue = new Date(b.createdAt).getTime();
      } else if (sortBy === "doctorCount") {
        aValue = a.doctorsCount ?? 0;
        bValue = b.doctorsCount ?? 0;
      } else {
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return sortedResult;
  }, [specialties, searchTerm, statusFilter, sortBy, sortOrder]);

  // Manejar desactivación
  const handleDeactivateClick = (specialty: Specialty) => {
    // Solo abrir modal si está activa
    if (specialty.isActive) {
      setSelectedSpecialty(specialty);
      setDeactivateModalOpen(true);
    }
  };

  const handleConfirmDeactivate = () => {
    if (!selectedSpecialty) return;

    deactivateSpecialty(selectedSpecialty.id, {
      onSuccess: () => {
        setDeactivateModalOpen(false);
        setSelectedSpecialty(null);
      },
    });
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd/MM/yyyy", { locale: es });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Especialidades Médicas
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestiona las especialidades médicas disponibles en el sistema
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/admin/specialties/new">
            <button className="inline-flex items-center px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/80 focus:ring-4 focus:ring-blue-300 transition-colors">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Especialidad
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Stethoscope className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-foreground">Total Especialidades</p>
              <p className="text-2xl font-bold text-info mt-1">
                {stats?.totalSpecialties ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div
          className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-foreground">Activas</p>
              <p className="text-2xl font-bold text-success mt-1">
                {stats?.activeSpecialties ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div
          className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-foreground">Total Doctores</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                {stats?.totalDoctors ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg shadow p-6 border border-card-border">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar especialidades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-[#131619] border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
            />
          </div>

          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            {/* Status Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
                className="bg-white dark:bg-[#131619] border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
              >
                <option value="all">Todos los estados</option>
                <option value="active">Activas</option>
                <option value="inactive">Inactivas</option>
              </select>
            </div>

            {/* Sort */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {sortOrder === "asc" ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
              </button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "name" | "doctorCount" | "createdAt")}
                className="bg-white dark:bg-[#131619] border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
              >
                <option value="name">Nombre</option>
                <option value="doctorCount">Cantidad de doctores</option>
                <option value="createdAt">Fecha de creación</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Specialties Table */}
      <div className="rounded-lg shadow overflow-hidden border border-card-border">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-table-head-bg text-left text-xs text-muted-foreground uppercase font-medium">
              <tr>
                <th className="px-6 py-4 tracking-wider">Especialidad</th>
                <th className="px-6 py-4 tracking-wider">Estado</th>
                <th className="px-6 py-4 tracking-wider">Doctores</th>
                <th className="px-6 py-4 tracking-wider">Creado</th>
                <th className="px-6 py-4 text-right tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-[#131619] divide-y divide-gray-200 dark:divide-gray-700">
              {filteredSpecialties.map((specialty, index) => (
                <tr
                  key={specialty.id}
                  className={`hover:bg-gray-50 dark:hover:bg-[#252a2e] transition-colors ${
                    index % 2 === 0 ? "dark:bg-[#131619]" : "dark:bg-[#1C2023]"
                  }`}
                >
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {specialty.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate">
                        {specialty.description}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        specialty.isActive
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                      }`}
                    >
                      {specialty.isActive ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 text-gray-400 dark:text-gray-500 mr-1" />
                      <span className="text-sm text-gray-900 dark:text-gray-100">
                        {specialty.doctorsCount}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(specialty.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link href={`/admin/specialties/${specialty.id}`}>
                        <button className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                      </Link>
                      {specialty.isActive && (
                        <button
                          onClick={() => handleDeactivateClick(specialty)}
                          className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950 rounded-lg transition-colors"
                          title="Desactivar especialidad"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSpecialties.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-[#131619]">
            <Stethoscope className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
              No se encontraron especialidades
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {searchTerm || statusFilter !== "all"
                ? "Intenta ajustar los filtros de búsqueda"
                : "Comienza creando tu primera especialidad médica"}
            </p>
          </div>
        )}
      </div>

      {/* Deactivate Modal */}
      <DeactivateSpecialtyModal
        open={deactivateModalOpen}
        onClose={() => {
          setDeactivateModalOpen(false);
          setSelectedSpecialty(null);
        }}
        specialty={selectedSpecialty || null}
        onConfirm={handleConfirmDeactivate}
        isLoading={isDeactivating}
      />
    </div>
  );
}