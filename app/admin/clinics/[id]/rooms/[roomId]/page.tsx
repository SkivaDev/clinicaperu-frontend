'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle, 
  CheckCircle, 
  Bed,
  Building2,
  Users,
  Calendar,
  History,
  Plus,
  X,
  MapPin,
  RotateCcw,
  Eye,
  EyeOff
} from 'lucide-react';
import { SubmitHandler, useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from 'zod';

// Types
type RoomType = 'CONSULTATION' | 'SURGERY' | 'EMERGENCY' | 'ICU' | 'LABORATORY' | 'RADIOLOGY';

interface Room {
  id: string;
  clinicId: string;
  name: string;
  roomNumber: string;
  roomType: RoomType;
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
}

// Validation schema
const updateRoomSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres"),
  roomNumber: z
    .string()
    .min(1, "El número de sala es requerido")
    .max(20, "El número no puede exceder 20 caracteres"),
  roomType: z.enum(['CONSULTATION', 'SURGERY', 'EMERGENCY', 'ICU', 'LABORATORY', 'RADIOLOGY']),
  floor: z
    .number()
    .int()
    .min(-5, "Máximo 5 sótanos")
    .max(50, "Máximo 50 pisos"),
  capacity: z
    .number()
    .int()
    .min(1, "La capacidad debe ser al menos 1")
    .max(100, "La capacidad no puede exceder 100"),
  isActive: z.boolean(),
  equipment: z.array(z.object({
    name: z.string().min(1, "Nombre del equipo requerido")
  })),
});

type UpdateRoomPayload = z.infer<typeof updateRoomSchema>;

// Room type options
const ROOM_TYPES = [
  { value: 'CONSULTATION', label: 'Consultorio', color: 'bg-blue-100 text-blue-800' },
  { value: 'SURGERY', label: 'Quirófano', color: 'bg-red-100 text-red-800' },
  { value: 'EMERGENCY', label: 'Emergencia', color: 'bg-orange-100 text-orange-800' },
  { value: 'ICU', label: 'UCI', color: 'bg-purple-100 text-purple-800' },
  { value: 'LABORATORY', label: 'Laboratorio', color: 'bg-green-100 text-green-800' },
  { value: 'RADIOLOGY', label: 'Radiología', color: 'bg-yellow-100 text-yellow-800' },
];

// Mock API services
const RoomService = {
  async getById(clinicId: string, roomId: string): Promise<Room> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    if (roomId === 'not-found') {
      throw new Error('Sala no encontrada');
    }
    
    return {
      id: roomId,
      clinicId: clinicId,
      name: "Consultorio Cardiología A",
      roomNumber: "101",
      roomType: 'CONSULTATION',
      floor: 1,
      capacity: 3,
      isActive: true,
      equipment: ['Electrocardiograma', 'Estetoscopio', 'Tensiómetro', 'Mesa de exploración'],
      appointmentCount: 45,
      createdAt: "2024-01-15T10:00:00.000Z",
      updatedAt: "2024-01-20T14:30:00.000Z"
    };
  },

  async update(clinicId: string, roomId: string, data: UpdateRoomPayload): Promise<Room> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (data.roomNumber === '999') {
      throw new Error('Número de sala ya existe en esta clínica');
    }
    
    return {
      id: roomId,
      clinicId: clinicId,
      name: data.name,
      roomNumber: data.roomNumber,
      roomType: data.roomType,
      floor: data.floor,
      capacity: data.capacity,
      isActive: data.isActive,
      equipment: data.equipment?.map((eq: { name: string }) => eq.name) || [],
      appointmentCount: 45,
      createdAt: "2024-01-15T10:00:00.000Z",
      updatedAt: new Date().toISOString()
    };
  }
};

const ClinicService = {
  async getById(id: string): Promise<Clinic> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      id: id,
      name: "Clínica San Juan",
      address: "Av. Universitaria 1234",
      district: "San Miguel"
    };
  }
};

interface EditRoomPageProps {
  params: { id: string; roomId: string };
}

export default function EditRoomPage({ params }: EditRoomPageProps) {
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors, isValid, isDirty, isSubmitting },
  } = useForm<UpdateRoomPayload>({
    resolver: zodResolver(updateRoomSchema),
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "equipment",
  });

  // Watch form values
  const name = watch('name') || '';
  const roomNumber = watch('roomNumber') || '';
  const roomType = watch('roomType');
  const floor = watch('floor') || 0;
  const capacity = watch('capacity') || 1;
  const isActive = watch('isActive') ?? true;

  // Load data
  useEffect(() => {
    loadData();
  }, [params.id, params.roomId]);

  // Reset form when room data is loaded
  useEffect(() => {
    if (room) {
      reset({
        name: room.name,
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        floor: room.floor,
        capacity: room.capacity,
        isActive: room.isActive,
        equipment: room.equipment.map(eq => ({ name: eq })),
      });
    }
  }, [room, reset]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [clinicData, roomData] = await Promise.all([
        ClinicService.getById(params.id),
        RoomService.getById(params.id, params.roomId)
      ]);
      
      setClinic(clinicData);
      setRoom(roomData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<UpdateRoomPayload> = async (data) => {
    if (!room) return;
    
    try {
      setError(null);
      
      const updatedRoom = await RoomService.update(params.id, params.roomId, {
        ...data,
        // equipment: data.equipment.filter(eq => eq.name.trim() !== '')
        equipment: data.equipment.map(eq => ({ name: eq.name })).filter(eq => eq.name.trim() !== '')
      });
      
      setRoom(updatedRoom);
      setSuccess(true);
      
      setTimeout(() => setSuccess(false), 3000);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar la sala');
    }
  };

  const handleReset = () => {
    if (room) {
      reset({
        name: room.name,
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        floor: room.floor,
        capacity: room.capacity,
        isActive: room.isActive,
        equipment: room.equipment.map(eq => ({ name: eq })),
      });
    }
  };

  const addEquipment = () => {
    append({ name: '' });
  };

  const getFloorLabel = (floor: number) => {
    if (floor === 0) return 'Planta Baja';
    if (floor < 0) return `Sótano ${Math.abs(floor)}`;
    return `Piso ${floor}`;
  };

  const getRoomTypeInfo = (type: RoomType) => {
    return ROOM_TYPES.find(rt => rt.value === type);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando sala...</p>
        </div>
      </div>
    );
  }

  if (error && !room) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link href={`/admin/clinics/${params.id}/rooms`}>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Volver a Salas
            </button>
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            ¡Sala Actualizada!
          </h1>
          <p className="text-gray-600 mb-6">
            Los cambios han sido guardados exitosamente.
          </p>
          <Link href={`/admin/clinics/${params.id}/rooms`}>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Volver a Salas
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link 
            href={`/admin/clinics/${params.id}/rooms`}
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Salas
          </Link>
        </div>
        
        {isDirty && (
          <div className="flex items-center text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
            <AlertCircle className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">Tienes cambios sin guardar</span>
          </div>
        )}
      </div>

      {/* Success Alert */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <p className="text-green-700 font-medium">¡Sala actualizada correctamente!</p>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Clinic Info Card */}
      {clinic && (
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg mr-3">
              <Building2 className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{clinic.name}</h3>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin className="w-3 h-3 mr-1" />
                {clinic.address}, {clinic.district}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Section */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Editar Sala</h2>
              <p className="text-sm text-gray-600 mt-1">
                Actualiza la información de la sala
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la Sala *
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.name ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Ej: Consultorio Cardiología A"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número de Sala *
                  </label>
                  <input
                    type="text"
                    {...register('roomNumber')}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.roomNumber ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Ej: 101"
                  />
                  {errors.roomNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.roomNumber.message}</p>
                  )}
                </div>
              </div>

              {/* Room Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Sala *
                </label>
                <select
                  {...register('roomType')}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.roomType ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  {ROOM_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {errors.roomType && (
                  <p className="mt-1 text-sm text-red-600">{errors.roomType.message}</p>
                )}
              </div>

              {/* Floor and Capacity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Piso *
                  </label>
                  <input
                    type="number"
                    {...register('floor', { valueAsNumber: true })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.floor ? 'border-red-300' : 'border-gray-300'
                    }`}
                    min="-5"
                    max="50"
                  />
                  {errors.floor && (
                    <p className="mt-1 text-sm text-red-600">{errors.floor.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Actual: {getFloorLabel(floor)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Capacidad *
                  </label>
                  <input
                    type="number"
                    {...register('capacity', { valueAsNumber: true })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.capacity ? 'border-red-300' : 'border-gray-300'
                    }`}
                    min="1"
                    max="100"
                  />
                  {errors.capacity && (
                    <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>
                  )}
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('isActive')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    Sala activa
                  </span>
                </label>
                <p className="mt-1 text-xs text-gray-500">
                  Las salas inactivas no aparecerán en el sistema de reservas
                </p>
              </div>

              {/* Equipment */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Equipamiento
                  </label>
                  <button
                    type="button"
                    onClick={addEquipment}
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Agregar
                  </button>
                </div>

                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center space-x-2">
                      <input
                        {...register(`equipment.${index}.name`)}
                        className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          errors.equipment?.[index]?.name ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Nombre del equipo"
                      />
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  
                  {fields.length === 0 && (
                    <p className="text-sm text-gray-500 italic">
                      No hay equipamiento registrado
                    </p>
                  )}
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!isDirty}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Deshacer Cambios
                </button>

                <button
                  type="submit"
                  disabled={!isDirty || !isValid || isSubmitting}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Guardar Cambios
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Current Room Info */}
          {room && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Información Actual
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <Bed className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{room.name}</p>
                    <p className="text-xs text-gray-500">Sala #{room.roomNumber}</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <div className="w-5 h-5 mr-3 flex items-center justify-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRoomTypeInfo(room.roomType)?.color}`}>
                      {getRoomTypeInfo(room.roomType)?.label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-900">{getFloorLabel(room.floor)}</p>
                    <p className="text-xs text-gray-500">Ubicación</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Users className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-900">{room.capacity} personas</p>
                    <p className="text-xs text-gray-500">Capacidad máxima</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-900">{room.appointmentCount} citas</p>
                    <p className="text-xs text-gray-500">Total programadas</p>
                  </div>
                </div>

                <div className="flex items-center">
                  {room.isActive ? (
                    <Eye className="w-5 h-5 text-green-500 mr-3" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-gray-400 mr-3" />
                  )}
                  <div>
                    <p className="text-sm text-gray-900">
                      {room.isActive ? 'Activa' : 'Inactiva'}
                    </p>
                    <p className="text-xs text-gray-500">Estado actual</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* History Card */}
          {room && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center mb-4">
                <History className="w-5 h-5 text-gray-400 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Historial
                </h3>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Creada:</span>
                  <span className="text-gray-900">{formatDate(room.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Modificada:</span>
                  <span className="text-gray-900">{formatDate(room.updatedAt)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Equipment Preview */}
          {room && room.equipment.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Equipamiento Actual
              </h3>
              
              <div className="space-y-2">
                {room.equipment.map((equipment, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                    <span className="text-sm text-gray-700">{equipment}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}