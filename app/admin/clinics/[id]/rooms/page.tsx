'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft,
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Bed,
  Building2,
  Users,
  AlertCircle,
  CheckCircle,
  Filter,
  SortAsc,
  SortDesc,
  MapPin,
  Clock
} from 'lucide-react';

//TODO: Implementar la logica con el backend

// Types
interface Room {
  id: string;
  name: string;
  roomNumber: string;
  roomType: 'CONSULTATION' | 'SURGERY' | 'EMERGENCY' | 'ICU' | 'LABORATORY' | 'RADIOLOGY';
  floor: number;
  capacity: number;
  isActive: boolean;
  equipment: string[];
  appointmentCount: number;
  createdAt: string;
  updatedAt: string;
}

interface Clinic {
  id: string;
  name: string;
  address: string;
  district: string;
  isActive: boolean;
}

interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

// Room type labels
const ROOM_TYPE_LABELS = {
  CONSULTATION: 'Consultorio',
  SURGERY: 'Quirófano',
  EMERGENCY: 'Emergencia',
  ICU: 'UCI',
  LABORATORY: 'Laboratorio',
  RADIOLOGY: 'Radiología'
};

const ROOM_TYPE_COLORS = {
  CONSULTATION: 'bg-blue-100 text-blue-800',
  SURGERY: 'bg-red-100 text-red-800',
  EMERGENCY: 'bg-orange-100 text-orange-800',
  ICU: 'bg-purple-100 text-purple-800',
  LABORATORY: 'bg-green-100 text-green-800',
  RADIOLOGY: 'bg-yellow-100 text-yellow-800'
};

// Mock API service - Replace with your actual API calls
const RoomService = {
  async getByClinicId(_clinicId: string): Promise<ApiResponse<{ rooms: Room[]; total: number }>> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    const mockRooms: Room[] = [
      {
        id: "1",
        name: "Consultorio Cardiología A",
        roomNumber: "101",
        roomType: 'CONSULTATION',
        floor: 1,
        capacity: 3,
        isActive: true,
        equipment: ['Electrocardiograma', 'Estetoscopio', 'Tensiómetro'],
        appointmentCount: 45,
        createdAt: "2024-01-15T10:00:00.000Z",
        updatedAt: "2024-01-20T14:30:00.000Z"
      },
      {
        id: "2",
        name: "Quirófano Principal",
        roomNumber: "201",
        roomType: 'SURGERY',
        floor: 2,
        capacity: 8,
        isActive: true,
        equipment: ['Mesa quirúrgica', 'Anestesia', 'Monitor vital', 'Electrocauterio'],
        appointmentCount: 23,
        createdAt: "2024-01-16T10:00:00.000Z",
        updatedAt: "2024-01-18T16:45:00.000Z"
      },
      {
        id: "3",
        name: "Sala de Emergencia 1",
        roomNumber: "001",
        roomType: 'EMERGENCY',
        floor: 0,
        capacity: 4,
        isActive: true,
        equipment: ['Desfibrilador', 'Monitor vital', 'Oxígeno', 'Camilla'],
        appointmentCount: 78,
        createdAt: "2024-01-10T10:00:00.000Z",
        updatedAt: "2024-01-22T11:20:00.000Z"
      },
      {
        id: "4",
        name: "UCI Cama 1",
        roomNumber: "301",
        roomType: 'ICU',
        floor: 3,
        capacity: 1,
        isActive: false,
        equipment: ['Ventilador', 'Monitor multiparamétrico', 'Bomba infusión'],
        appointmentCount: 12,
        createdAt: "2024-01-12T10:00:00.000Z",
        updatedAt: "2024-01-21T13:30:00.000Z"
      },
      {
        id: "5",
        name: "Laboratorio Central",
        roomNumber: "B01",
        roomType: 'LABORATORY',
        floor: -1,
        capacity: 6,
        isActive: true,
        equipment: ['Microscopio', 'Centrífuga', 'Analizador automático'],
        appointmentCount: 156,
        createdAt: "2024-01-08T10:00:00.000Z",
        updatedAt: "2024-01-19T09:15:00.000Z"
      }
    ];
    
    return {
      statusCode: 200,
      message: "Salas obtenidas correctamente",
      data: { rooms: mockRooms, total: mockRooms.length }
    };
  },

  async delete(id: string): Promise<ApiResponse<null>> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      statusCode: 200,
      message: "Sala eliminada correctamente",
      data: null
    };
  },

  async toggleStatus(id: string): Promise<ApiResponse<Room>> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      statusCode: 200,
      message: "Estado actualizado correctamente",
      data: {} as Room
    };
  }
};

const ClinicService = {
  async getById(id: string): Promise<ApiResponse<Clinic>> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      statusCode: 200,
      message: "Clínica obtenida correctamente",
      data: {
        id: id,
        name: "Clínica San Juan",
        address: "Av. Universitaria 1234",
        district: "San Miguel",
        isActive: true
      }
    };
  }
};

interface ClinicRoomsPageProps {
  params: { id: string };
}

export default function ClinicRoomsPage({ params }: ClinicRoomsPageProps) {
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'roomNumber' | 'floor' | 'capacity'>('roomNumber');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Load clinic and rooms
  useEffect(() => {
    loadData();
  }, [params.id]);

  // Filter and sort rooms
  useEffect(() => {
    const filtered = rooms.filter(room => {
      const matchesSearch = 
        room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        room.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = typeFilter === 'all' || room.roomType === typeFilter;
      
      const matchesStatus = statusFilter === 'all' || 
                           (statusFilter === 'active' && room.isActive) ||
                           (statusFilter === 'inactive' && !room.isActive);

      const matchesFloor = floorFilter === 'all' || room.floor.toString() === floorFilter;

      return matchesSearch && matchesType && matchesStatus && matchesFloor;
    });

    // Sort
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'roomNumber') {
        // Sort room numbers numerically when possible
        const aNum = parseInt(a.roomNumber);
        const bNum = parseInt(b.roomNumber);
        if (!isNaN(aNum) && !isNaN(bNum)) {
          aValue = aNum;
          bValue = bNum;
        }
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredRooms(filtered);
  }, [rooms, searchTerm, typeFilter, statusFilter, floorFilter, sortBy, sortOrder]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [clinicResponse, roomsResponse] = await Promise.all([
        ClinicService.getById(params.id),
        RoomService.getByClinicId(params.id)
      ]);
      
      setClinic(clinicResponse.data);
      setRooms(roomsResponse.data.rooms);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedRoom) return;

    try {
      setDeleteLoading(true);
      await RoomService.delete(selectedRoom.id);
      setRooms(prev => prev.filter(r => r.id !== selectedRoom.id));
      setDeleteModalOpen(false);
      setSelectedRoom(null);
    } catch (error) {
      console.error('Error deleting room:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleStatus = async (room: Room) => {
    try {
      await RoomService.toggleStatus(room.id);
      setRooms(prev => 
        prev.map(r => 
          r.id === room.id ? { ...r, isActive: !r.isActive } : r
        )
      );
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const getUniqueFloors = () => {
    const floors = [...new Set(rooms.map(room => room.floor))].sort((a, b) => a - b);
    return floors;
  };

  const getFloorLabel = (floor: number) => {
    if (floor === 0) return 'Planta Baja';
    if (floor < 0) return `Sótano ${Math.abs(floor)}`;
    return `Piso ${floor}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando salas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center space-x-4">
          <Link 
            href="/admin/clinics"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Clínicas
          </Link>
        </div>
        
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <Link href={`/admin/clinics/${params.id}`}>
            <button className="inline-flex items-center px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 focus:ring-4 focus:ring-gray-300 transition-colors">
              <Edit className="w-4 h-4 mr-2" />
              Editar Clínica
            </button>
          </Link>
          <Link href={`/admin/clinics/${params.id}/rooms/new`}>
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Sala
            </button>
          </Link>
        </div>
      </div>

      {/* Clinic Info Card */}
      {clinic && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-4">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">{clinic.name}</h1>
              <div className="flex items-center text-sm text-gray-600 mt-1">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{clinic.address}, {clinic.district}</span>
              </div>
            </div>
            <div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                clinic.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {clinic.isActive ? 'Activa' : 'Inactiva'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Bed className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Salas</p>
              <p className="text-2xl font-bold text-gray-900">{rooms.length}</p>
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
                {rooms.filter(r => r.isActive).length}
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
              <p className="text-sm font-medium text-gray-600">Capacidad Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {rooms.reduce((total, r) => total + r.capacity, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Citas Totales</p>
              <p className="text-2xl font-bold text-gray-900">
                {rooms.reduce((total, r) => total + r.appointmentCount, 0)}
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
              placeholder="Buscar salas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap gap-4">
            {/* Type Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos los tipos</option>
                {Object.entries(ROOM_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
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

            {/* Floor Filter */}
            <div>
              <select
                value={floorFilter}
                onChange={(e) => setFloorFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos los pisos</option>
                {getUniqueFloors().map(floor => (
                  <option key={floor} value={floor.toString()}>
                    {getFloorLabel(floor)}
                  </option>
                ))}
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
                onChange={(e) => setSortBy(e.target.value as 'roomNumber' | 'name' | 'floor' | 'capacity')}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="roomNumber">Número</option>
                <option value="name">Nombre</option>
                <option value="floor">Piso</option>
                <option value="capacity">Capacidad</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map((room) => (
          <div key={room.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="p-6">
              {/* Room Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg font-semibold text-gray-900">
                      #{room.roomNumber}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      ROOM_TYPE_COLORS[room.roomType]
                    }`}>
                      {ROOM_TYPE_LABELS[room.roomType]}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{room.name}</h3>
                  <p className="text-xs text-gray-500">{getFloorLabel(room.floor)}</p>
                </div>
                
                <div className="flex flex-col items-end space-y-2">
                  <button
                    onClick={() => handleToggleStatus(room)}
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      room.isActive
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-red-100 text-red-800 hover:bg-red-200'
                    } transition-colors`}
                  >
                    {room.isActive ? 'Activa' : 'Inactiva'}
                  </button>
                </div>
              </div>

              {/* Room Info */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Capacidad:</span>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 text-gray-400 mr-1" />
                    <span className="font-medium">{room.capacity} personas</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Citas:</span>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 text-gray-400 mr-1" />
                    <span className="font-medium">{room.appointmentCount}</span>
                  </div>
                </div>
              </div>

              {/* Equipment */}
              {room.equipment.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Equipamiento:</p>
                  <div className="flex flex-wrap gap-1">
                    {room.equipment.slice(0, 3).map((eq, index) => (
                      <span key={index} className="inline-block px-2 py-1 bg-gray-100 text-xs text-gray-700 rounded">
                        {eq}
                      </span>
                    ))}
                    {room.equipment.length > 3 && (
                      <span className="inline-block px-2 py-1 bg-gray-100 text-xs text-gray-500 rounded">
                        +{room.equipment.length - 3} más
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Creado: {formatDate(room.createdAt)}
                </p>
                
                <div className="flex items-center space-x-1">
                  <Link href={`/admin/clinics/${params.id}/rooms/${room.id}`}>
                    <button 
                      className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Editar sala"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </Link>
                  <button
                    onClick={() => {
                      setSelectedRoom(room);
                      setDeleteModalOpen(true);
                    }}
                    className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-colors"
                    title="Eliminar sala"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredRooms.length === 0 && (
        <div className="text-center py-12">
          <Bed className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-sm font-medium text-gray-900">No se encontraron salas</h3>
          <p className="text-sm text-gray-500 mb-4">
            {rooms.length === 0 
              ? 'Esta clínica aún no tiene salas registradas'
              : 'Intenta ajustar los filtros de búsqueda'
            }
          </p>
          {rooms.length === 0 && (
            <Link href={`/admin/clinics/${params.id}/rooms/new`}>
              <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                <Plus className="w-4 h-4 mr-2" />
                Crear Primera Sala
              </button>
            </Link>
          )}
        </div>
      )}

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div className="mt-4 text-center">
                <h3 className="text-lg font-medium text-gray-900">Eliminar Sala</h3>
                <p className="text-sm text-gray-500 mt-2">
                  ¿Estás seguro de que deseas eliminar la sala  &quot;{selectedRoom?.name}&quot;?
                  Esta acción cancelará todas las citas programadas y no se puede deshacer.
                </p>
                <div className="flex justify-center space-x-4 mt-6">
                  <button
                    onClick={() => setDeleteModalOpen(false)}
                    disabled={deleteLoading}
                    className="px-4 py-2 bg-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 flex items-center"
                  >
                    {deleteLoading && (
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