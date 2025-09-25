'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Building2,
  MapPin,
  Users,
  Bed,
  AlertCircle,
  CheckCircle,
  Filter,
  SortAsc,
  SortDesc,
  Phone,
  Mail,
  Eye
} from 'lucide-react';
import { useClinics } from '@/hooks/useClinics';
import { Clinic } from '@/types/clinic';
import { format } from "date-fns";
import { es } from "date-fns/locale";
// Types
// interface Clinic {
//   id: string;
//   name: string;
//   address: string;
//   district: string;
//   province: string;
//   department: string;
//   phone?: string;
//   email?: string;
//   isActive: boolean;
//   doctorCount: number;
//   roomCount: number;
//   appointmentCount: number;
//   createdAt: string;
//   updatedAt: string;
// }

// interface ApiResponse<T> {
//   statusCode: number;
//   message: string;
//   data: T;
// }

// Mock API service - Replace with your actual API calls
// const ClinicService = {
//   async getAll(): Promise<ApiResponse<{ clinics: Clinic[]; total: number }>> {
//     // Simulate API call
//     await new Promise(resolve => setTimeout(resolve, 1000));
    
//     const mockData = {
//       statusCode: 200,
//       message: "Clínicas obtenidas correctamente",
//       data: {
//         clinics: [
//           {
//             id: "1",
//             name: "Clínica San Juan",
//             address: "Av. Universitaria 1234",
//             district: "San Miguel",
//             province: "Lima",
//             department: "Lima",
//             phone: "01-234-5678",
//             email: "contacto@clinicasanjuan.com",
//             isActive: true,
//             doctorCount: 45,
//             roomCount: 8,
//             appointmentCount: 1250,
//             createdAt: "2024-01-15T10:00:00.000Z",
//             updatedAt: "2024-01-20T14:30:00.000Z"
//           },
//           {
//             id: "2", 
//             name: "Centro Médico El Sol",
//             address: "Jr. Las Flores 567",
//             district: "Miraflores",
//             province: "Lima",
//             department: "Lima",
//             phone: "01-567-8901",
//             email: "info@centroelsol.com",
//             isActive: true,
//             doctorCount: 32,
//             roomCount: 6,
//             appointmentCount: 890,
//             createdAt: "2024-01-16T10:00:00.000Z",
//             updatedAt: "2024-01-18T16:45:00.000Z"
//           },
//           {
//             id: "3",
//             name: "Policlínico Norte",
//             address: "Av. Los Alisos 890",
//             district: "Los Olivos",
//             province: "Lima", 
//             department: "Lima",
//             phone: "01-789-0123",
//             email: "admin@policliniconorte.com",
//             isActive: false,
//             doctorCount: 15,
//             roomCount: 4,
//             appointmentCount: 345,
//             createdAt: "2024-01-17T10:00:00.000Z",
//             updatedAt: "2024-01-19T09:15:00.000Z"
//           },
//           {
//             id: "4",
//             name: "Clínica Internacional",
//             address: "Av. Guardia Civil 2345",
//             district: "San Borja",
//             province: "Lima",
//             department: "Lima", 
//             phone: "01-345-6789",
//             email: "contacto@internacional.com.pe",
//             isActive: true,
//             doctorCount: 78,
//             roomCount: 12,
//             appointmentCount: 2150,
//             createdAt: "2024-01-10T10:00:00.000Z",
//             updatedAt: "2024-01-22T11:20:00.000Z"
//           },
//           {
//             id: "5",
//             name: "Centro de Salud Esperanza",
//             address: "Jr. Esperanza 456",
//             district: "Villa El Salvador",
//             province: "Lima",
//             department: "Lima",
//             phone: "01-456-7890",
//             email: null,
//             isActive: true,
//             doctorCount: 22,
//             roomCount: 3,
//             appointmentCount: 567,
//             createdAt: "2024-01-12T10:00:00.000Z",
//             updatedAt: "2024-01-21T13:30:00.000Z"
//           }
//         ],
//         total: 5
//       }
//     };
    
//     return mockData;
//   },

//   async delete(id: string): Promise<ApiResponse<null>> {
//     await new Promise(resolve => setTimeout(resolve, 500));
//     return {
//       statusCode: 200,
//       message: "Clínica eliminada correctamente",
//       data: null
//     };
//   },

//   async toggleStatus(id: string): Promise<ApiResponse<Clinic>> {
//     await new Promise(resolve => setTimeout(resolve, 500));
//     return {
//       statusCode: 200,
//       message: "Estado actualizado correctamente",
//       data: {} as Clinic
//     };
//   }
// };

export default function ClinicsPage() {

  const { clinics, isLoading, error: fetchError, updateClinic, deleteClinic, isDeleting } = useClinics();

  // const [clinics, setClinics] = useState<Clinic[]>([]);
  // const [filteredClinics, setFilteredClinics] = useState<Clinic[]>([]);
  // const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'doctorCount' | 'roomCount' | 'createdAt'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  // const [deleteLoading, setDeleteLoading] = useState(false);

  // Load clinics
  // useEffect(() => {
  //   loadClinics();
  // }, []);

  // Filter and sort clinics
  // useEffect(() => {
  //   let filtered = clinics.filter(clinic => {
  //     const matchesSearch = 
  //       clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //       clinic.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //       clinic.district.toLowerCase().includes(searchTerm.toLowerCase());
      
  //     const matchesStatus = statusFilter === 'all' || 
  //                          (statusFilter === 'active' && clinic.isActive) ||
  //                          (statusFilter === 'inactive' && !clinic.isActive);

  //     return matchesSearch && matchesStatus;
  //   });

  //   // Sort
  //   filtered.sort((a, b) => {
  //     let aValue = a[sortBy];
  //     let bValue = b[sortBy];

  //     if (sortBy === 'createdAt') {
  //       aValue = new Date(a.createdAt).getTime();
  //       bValue = new Date(b.createdAt).getTime();
  //     }

  //     if (sortOrder === 'asc') {
  //       return aValue > bValue ? 1 : -1;
  //     } else {
  //       return aValue < bValue ? 1 : -1;
  //     }
  //   });

  //   setFilteredClinics(filtered);
  // }, [clinics, searchTerm, statusFilter, sortBy, sortOrder]);

  // const loadClinics = async () => {
  //   try {
  //     setLoading(true);
  //     const response = await ClinicService.getAll();
  //     setClinics(response.data.clinics);
  //   } catch (error) {
  //     console.error('Error loading clinics:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // 🔥 Lógica central en un useMemo
      const filteredClinics = useMemo(() => {
        if (!clinics) return [];
    
        // Filtrar
        const result = clinics.filter((clinic) => {
          const matchesSearch =
          clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          clinic.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
          clinic.ubigeoDist.toLowerCase().includes(searchTerm.toLowerCase());
    
          const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && clinic.isActive) ||
            (statusFilter === "inactive" && !clinic.isActive);
    
          return matchesSearch && matchesStatus;
        });


        // Ordenar
        const sortedResult = result.sort((a, b) => {
          let aValue = a[sortBy];
          let bValue = b[sortBy];

          if (sortBy === 'createdAt') {
            aValue = new Date(a.createdAt).getTime();
            bValue = new Date(b.createdAt).getTime();
          }

          if (sortOrder === 'asc') {
            return aValue > bValue ? 1 : -1;
          } else {
            return aValue < bValue ? 1 : -1;
          }
        });

        return sortedResult;
      }, [clinics, searchTerm, statusFilter, sortBy, sortOrder]);

  const handleDelete = async () => {
    if (!selectedClinic) return;

    deleteClinic(selectedClinic.id, {
      onSuccess: () => {
        setDeleteModalOpen(false);
        setSelectedClinic(null);
      },
    });
  };

  const handleToggleStatus = async (clinic: Clinic) => {
    updateClinic({
      id: clinic.id,
      data: { isActive: !clinic.isActive },
    });
  };

  const formatDate = (dateString: string) => {
        return format(new Date(dateString), "dd/MM/yyyy", { locale: es });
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
          <h1 className="text-2xl font-bold text-gray-900">Clínicas</h1>
          <p className="text-sm text-gray-600">
            Gestiona las clínicas y centros médicos del sistema
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/admin/clinics/new">
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Clínica
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Clínicas</p>
              <p className="text-2xl font-bold text-gray-900">{clinics.length ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Activas</p>
              <p className="text-2xl font-bold text-gray-900">
                {clinics.filter(c => c.isActive).length ?? 0}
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
              <p className="text-sm font-medium text-gray-600">Total Doctores</p>
              <p className="text-2xl font-bold text-gray-900">
                {/* {clinics.reduce((total, c) => total + c.doctorCount, 0)} */}
                0
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Bed className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Salas</p>
              <p className="text-2xl font-bold text-gray-900">
              {clinics?.reduce((total, c) => total + (c.rooms?.length || 0), 0) ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar clínicas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            {/* Status Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos los estados</option>
                <option value="active">Activas</option>
                <option value="inactive">Inactivas</option>
              </select>
            </div>

            {/* Sort */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
              </button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'doctorCount' | 'roomCount' | 'createdAt')}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="name">Nombre</option>
                <option value="doctorCount">Doctores</option>
                <option value="roomCount">Salas</option>
                <option value="createdAt">Fecha creación</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Clinics Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Clínica
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ubicación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Recursos
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClinics.map((clinic) => (
                <tr key={clinic.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{clinic.name}</div>
                      <div className="text-sm text-gray-500">
                        Creado: {formatDate(clinic.createdAt)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      <div className="flex items-center mb-1">
                        <MapPin className="w-4 h-4 text-gray-400 mr-1" />
                        <span className="truncate max-w-xs">{clinic.address}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {clinic.ubigeoDist}, {clinic.ubigeoProv}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm space-y-1">
                      {clinic.phone && (
                        <div className="flex items-center">
                          <Phone className="w-3 h-3 text-gray-400 mr-2" />
                          <span className="text-gray-900">{clinic.phone}</span>
                        </div>
                      )}
                      {clinic.email && (
                        <div className="flex items-center">
                          <Mail className="w-3 h-3 text-gray-400 mr-2" />
                          <span className="text-gray-900 truncate max-w-xs">{clinic.email}</span>
                        </div>
                      )}
                      {!clinic.phone && !clinic.email && (
                        <span className="text-gray-400 text-xs">Sin contacto</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleStatus(clinic)}
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        clinic.isActive
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      } transition-colors`}
                    >
                      {clinic.isActive ? 'Activa' : 'Inactiva'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4 text-sm text-gray-900">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 text-gray-400 mr-1" />
                        {/* <span>{clinic.doctorCount}</span> */}
                        <span>0</span>
                      </div>
                      <div className="flex items-center">
                        <Bed className="w-4 h-4 text-gray-400 mr-1" />
                        <span>{clinic.rooms?.length ?? 0}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link href={`/admin/clinics/${clinic.id}/rooms`}>
                        <button 
                          className="p-2 text-purple-600 hover:text-purple-900 hover:bg-purple-100 rounded-lg transition-colors"
                          title="Ver salas"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </Link>
                      <Link href={`/admin/clinics/${clinic.id}`}>
                        <button 
                          className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Editar clínica"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </Link>
                      <button
                        onClick={() => {
                          setSelectedClinic(clinic);
                          setDeleteModalOpen(true);
                        }}
                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-colors"
                        title="Eliminar clínica"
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

        {filteredClinics.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-sm font-medium text-gray-900">No se encontraron clínicas</h3>
            <p className="text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all'
                ? 'Intenta ajustar los filtros de búsqueda'
                : 'Comienza creando tu primera clínica'
              }
            </p>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div className="mt-4 text-center">
                <h3 className="text-lg font-medium text-gray-900">Eliminar Clínica</h3>
                <p className="text-sm text-gray-500 mt-2">
                  ¿Estás seguro de que deseas eliminar la clínica &quot;{selectedClinic?.name}&quot;?
                  Esta acción eliminará también todas las salas asociadas y no se puede deshacer.
                </p>
                <div className="flex justify-center space-x-4 mt-6">
                  <button
                    onClick={() => setDeleteModalOpen(false)}
                    disabled={isDeleting}
                    className="px-4 py-2 bg-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 flex items-center"
                  >
                    {isDeleting && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    )}
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}