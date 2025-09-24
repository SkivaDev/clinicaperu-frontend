'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Users, 
  Stethoscope,
  AlertCircle,
  CheckCircle,
  Filter,
  SortAsc,
  SortDesc
} from 'lucide-react';
import { useSpecialties } from '@/hooks/useSpecialties';
import { Specialty } from '@/types/specialty';
import { format } from "date-fns";
import { es } from "date-fns/locale";

// // Types
// interface Specialty {
//   id: string;
//   name: string;
//   description: string;
//   isActive: boolean;
//   doctorCount: number;
//   createdAt: string;
//   updatedAt: string;
// }

// interface ApiResponse<T> {
//   statusCode: number;
//   message: string;
//   data: T;
// }

// Mock API service - Replace with your actual API calls
// const SpecialtyService = {
//   async getAll(): Promise<ApiResponse<{ specialties: Specialty[]; total: number }>> {
//     // Simulate API call
//     await new Promise(resolve => setTimeout(resolve, 1000));
    
//     const mockData = {
//       statusCode: 200,
//       message: "Especialidades obtenidas correctamente",
//       data: {
//         specialties: [
//           {
//             id: "1",
//             name: "Cardiología",
//             description: "Especialidad médica que se ocupa del diagnóstico y tratamiento de enfermedades del corazón",
//             isActive: true,
//             doctorCount: 15,
//             createdAt: "2024-01-15T10:00:00.000Z",
//             updatedAt: "2024-01-15T10:00:00.000Z"
//           },
//           {
//             id: "2",
//             name: "Neurología",
//             description: "Especialidad médica que trata los trastornos del sistema nervioso",
//             isActive: true,
//             doctorCount: 8,
//             createdAt: "2024-01-16T10:00:00.000Z",
//             updatedAt: "2024-01-16T10:00:00.000Z"
//           },
//           {
//             id: "3",
//             name: "Pediatría",
//             description: "Especialidad médica que atiende la salud de bebés, niños y adolescentes",
//             isActive: true,
//             doctorCount: 12,
//             createdAt: "2024-01-17T10:00:00.000Z",
//             updatedAt: "2024-01-17T10:00:00.000Z"
//           },
//           {
//             id: "4",
//             name: "Dermatología",
//             description: "Especialidad médica dedicada al estudio de la piel y sus enfermedades",
//             isActive: false,
//             doctorCount: 3,
//             createdAt: "2024-01-18T10:00:00.000Z",
//             updatedAt: "2024-01-18T10:00:00.000Z"
//           },
//           {
//             id: "5",
//             name: "Traumatología",
//             description: "Especialidad quirúrgica que se dedica al estudio de las lesiones del aparato locomotor",
//             isActive: true,
//             doctorCount: 10,
//             createdAt: "2024-01-19T10:00:00.000Z",
//             updatedAt: "2024-01-19T10:00:00.000Z"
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
//       message: "Especialidad eliminada correctamente",
//       data: null
//     };
//   },

//   async toggleStatus(id: string): Promise<ApiResponse<Specialty>> {
//     await new Promise(resolve => setTimeout(resolve, 500));
//     return {
//       statusCode: 200,
//       message: "Estado actualizado correctamente",
//       data: {} as Specialty
//     };
//   }
// };

export default function SpecialtiesPage() {

  const { specialties, isLoading, error: fetchError, updateSpecialty, deleteSpecialty, isDeleting } = useSpecialties();

  // const [specialties, setSpecialties] = useState<Specialty[]>([]);
  // const [filteredSpecialties, setFilteredSpecialties] = useState<Specialty[]>([]);
  // const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'doctorCount' | 'createdAt'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | null>(null);
  // const [deleteLoading, setDeleteLoading] = useState(false);

  // // Load specialties
  // useEffect(() => {
  //   loadSpecialties();
  // }, []);

  // Filter and sort specialties
  // useEffect(() => {
  //   const filtered = specialties?.filter(specialty => {
  //     const matchesSearch = specialty.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //                          specialty?.description?.toLowerCase().includes(searchTerm.toLowerCase());
      
  //     const matchesStatus = statusFilter === 'all' || 
  //                          (statusFilter === 'active' && specialty.isActive) ||
  //                          (statusFilter === 'inactive' && !specialty.isActive);

  //     return matchesSearch && matchesStatus;
  //   });

  //   // Sort
  //   filtered?.sort((a, b) => {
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

  //   setFilteredSpecialties(filtered);
  // }, [specialties, searchTerm, statusFilter, sortBy, sortOrder]);

    // 🔥 Lógica central en un useMemo
    const filteredSpecialties = useMemo(() => {
      if (!specialties) return [];
  
      // Filtrar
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
  
      // Ordenar
      const sortedResult = result.sort((a, b) => {
        let aValue: any = a[sortBy];
        let bValue: any = b[sortBy];
  
        if (sortBy === "createdAt") {
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
        }
  
        if (sortOrder === "asc") {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
  
      return sortedResult;
    }, [specialties, searchTerm, statusFilter, sortBy, sortOrder]);

    // 🔥 Manejar el toggle de estado
    const handleToggleStatus = (specialty: Specialty) => {
      updateSpecialty({
        id: specialty.id,
        data: { isActive: !specialty.isActive },
      });
    };

    // dentro del modal al confirmar:
    const handleDelete = () => {
      if (!selectedSpecialty) return;
  
      deleteSpecialty(selectedSpecialty.id, {
        onSuccess: () => {
          setDeleteModalOpen(false);
          setSelectedSpecialty(null);
        },
      });
    };

    const formatDate = (dateString: string) => {
      return format(new Date(dateString), "dd/MM/yyyy", { locale: es });
    };



  // const loadSpecialties = async () => {
  //   try {
  //     setLoading(true);
  //     const response = await SpecialtyService.getAll();
  //     setSpecialties(response.data.specialties);
  //   } catch (error) {
  //     console.error('Error loading specialties:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const handleDelete = async () => {
  //   if (!selectedSpecialty) return;

  //   try {
  //     setDeleteLoading(true);
  //     await SpecialtyService.delete(selectedSpecialty.id);
  //     setSpecialties(prev => prev.filter(s => s.id !== selectedSpecialty.id));
  //     setDeleteModalOpen(false);
  //     setSelectedSpecialty(null);
  //   } catch (error) {
  //     console.error('Error deleting specialty:', error);
  //   } finally {
  //     setDeleteLoading(false);
  //   }
  // };

  // const handleToggleStatus = async (specialty: Specialty) => {
  //   try {
  //     await SpecialtyService.toggleStatus(specialty.id);
  //     setSpecialties(prev => 
  //       prev.map(s => 
  //         s.id === specialty.id ? { ...s, isActive: !s.isActive } : s
  //       )
  //     );
  //   } catch (error) {
  //     console.error('Error toggling status:', error);
  //   }
  // };

  // const formatDate = (dateString: string) => {
  //   return new Date(dateString).toLocaleDateString('es-ES', {
  //     year: 'numeric',
  //     month: 'short',
  //     day: 'numeric',
  //   });
  // };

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
          <h1 className="text-2xl font-bold text-gray-900">Especialidades Médicas</h1>
          <p className="text-sm text-gray-600">
            Gestiona las especialidades médicas disponibles en el sistema
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/admin/specialties/new">
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Especialidad
            </button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Stethoscope className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Especialidades</p>
              <p className="text-2xl font-bold text-gray-900">{specialties?.length ?? 0}</p>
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
                {specialties?.filter(s => s.isActive).length ?? 0}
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
              {specialties?.reduce((total, s) => total + (s.doctors?.length || 0), 0) ?? 0}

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
              placeholder="Buscar especialidades..."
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
                onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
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
                onChange={(e) => setSortBy(e.target.value as "name" | "doctorCount" | "createdAt")}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Especialidad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctores
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Creado
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSpecialties.map((specialty) => (
                <tr key={specialty.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{specialty.name}</div>
                      <div className="text-sm text-gray-500 max-w-xs truncate">
                        {specialty.description}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleStatus(specialty)}
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        specialty.isActive
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      } transition-colors`}
                    >
                      {specialty.isActive ? 'Activa' : 'Inactiva'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-900">{specialty.doctors?.length ?? 0}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(specialty.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Link href={`/admin/specialties/${specialty.id}`}>
                        <button className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                      </Link>
                      <button
                        onClick={() => {
                          setSelectedSpecialty(specialty);
                          setDeleteModalOpen(true);
                        }}
                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-colors"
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

        {filteredSpecialties.length === 0 && (
          <div className="text-center py-12">
            <Stethoscope className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-sm font-medium text-gray-900">No se encontraron especialidades</h3>
            <p className="text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all'
                ? 'Intenta ajustar los filtros de búsqueda'
                : 'Comienza creando tu primera especialidad médica'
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
                <h3 className="text-lg font-medium text-gray-900">Eliminar Especialidad</h3>
                <p className="text-sm text-gray-500 mt-2">
                  ¿Estás seguro de que deseas eliminar la especialidad &quot;{selectedSpecialty?.name}&quot;?
                  Esta acción no se puede deshacer.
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