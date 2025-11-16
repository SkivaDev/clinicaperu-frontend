'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft,
  Clock, 
  Save,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Calendar,
  UserCheck,
  Building2,
  Stethoscope
} from 'lucide-react';
import { useDoctor } from '@/hooks/useDoctors';
import { useAdminDoctorSchedules } from '@/hooks/useAdminDoctorSchedules';
import { CreateScheduleRequest } from '@/types/schedule';

// Day names in Spanish
const DAYS = [
  { key: 0, name: 'Domingo', short: 'D' },
  { key: 1, name: 'Lunes', short: 'L' },
  { key: 2, name: 'Martes', short: 'M' },
  { key: 3, name: 'Miércoles', short: 'X' },
  { key: 4, name: 'Jueves', short: 'J' },
  { key: 5, name: 'Viernes', short: 'V' },
  { key: 6, name: 'Sábado', short: 'S' },
];

// Time options for dropdowns
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';
  const time = `${hour.toString().padStart(2, '0')}:${minute}`;
  return { value: time, label: time };
});

// Slot duration options
const SLOT_DURATION_OPTIONS = [
  { value: 15, label: '15 minutos' },
  { value: 20, label: '20 minutos' },
  { value: 30, label: '30 minutos' },
  { value: 45, label: '45 minutos' },
  { value: 60, label: '1 hora' },
];

interface ScheduleInput {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  isActive: boolean;
  effectiveFrom?: string;
  effectiveTo?: string;
}

interface DoctorSchedulePageProps {
  params: Promise<{ id: string }>;
}

export default function DoctorSchedulePage({ params }: DoctorSchedulePageProps) {
  // Hooks para datos reales del backend
  const { id: doctorId } = React.use(params);
  const { data: doctor, isLoading: isLoadingDoctor, isError: isErrorDoctor, error: doctorError } = useDoctor(doctorId);
  const { 
    schedules: backendSchedules, 
    isLoading: isLoadingSchedules, 
    isError: isErrorSchedules,
    createSchedule,
    updateSchedule: updateScheduleMutation,
    // isCreating,
    isUpdating,
    // isDeleting,
    // createError,
    updateError,
    // deleteError
  } = useAdminDoctorSchedules(doctorId);

  // Estados locales para el formulario
  const [schedules, setSchedules] = useState<ScheduleInput[]>([]);
  const [originalSchedules, setOriginalSchedules] = useState<ScheduleInput[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Sincronizar schedules del backend con el estado local
  useEffect(() => {
    if (backendSchedules && backendSchedules.length > 0) {
      const scheduleInputs = backendSchedules.map(schedule => ({
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        slotMinutes: schedule.slotMinutes,
        isActive: schedule.isActive,
        effectiveFrom: schedule.effectiveFrom?.toString() || undefined,
        effectiveTo: schedule.effectiveTo?.toString() || undefined
      }));
      setSchedules(scheduleInputs);
      setOriginalSchedules(scheduleInputs);
    } else if (backendSchedules) {
      // Si no hay horarios, inicializar array vacío
      setSchedules([]);
      setOriginalSchedules([]);
    }
  }, [backendSchedules]);

  // Detectar cambios
  useEffect(() => {
    const hasChanged = JSON.stringify(schedules) !== JSON.stringify(originalSchedules);
    setHasChanges(hasChanged);
  }, [schedules, originalSchedules]);

  // Sincronizar errores del hook
  useEffect(() => {
    if (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Error al guardar los horarios');
    }
  }, [updateError]);

  const handleSave = async () => {
    if (!hasChanges) return;
    
    try {
      setError(null);
      
      // Procesar cada horario individualmente
      // Comparar con los originales para determinar qué hacer
      const promises = schedules.map(async (schedule, index) => {
        const original = originalSchedules[index];
        const scheduleData: Omit<CreateScheduleRequest, 'doctorId'> = {
          dayOfWeek: schedule.dayOfWeek,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          slotMinutes: schedule.slotMinutes,
          isActive: schedule.isActive,
          effectiveFrom: schedule.effectiveFrom ? new Date(schedule.effectiveFrom) : undefined,
          effectiveTo: schedule.effectiveTo ? new Date(schedule.effectiveTo) : undefined
        };

        // Si es un horario nuevo (no existe en backendSchedules)
        const existingSchedule = backendSchedules.find(
          s => s.dayOfWeek === schedule.dayOfWeek && 
               s.startTime === schedule.startTime && 
               s.endTime === schedule.endTime
        );

        if (!existingSchedule) {
          // Crear nuevo horario
          await createSchedule(scheduleData);
        } else if (original && JSON.stringify(schedule) !== JSON.stringify(original)) {
          // Actualizar horario existente
          await updateScheduleMutation({ scheduleId: existingSchedule.id, payload: scheduleData });
        }
      });

      await Promise.all(promises);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar los horarios');
    }
  };

  const addSchedule = (dayOfWeek: number) => {
    const newSchedule: ScheduleInput = {
      dayOfWeek,
      startTime: "09:00",
      endTime: "17:00",
      slotMinutes: 30,
      isActive: true
    };
    setSchedules(prev => [...prev, newSchedule]);
  };

  const removeSchedule = (index: number) => {
    setSchedules(prev => prev.filter((_, i) => i !== index));
  };

  // const updateSchedule = (index: number, field: keyof ScheduleInput, value: any) => {
  const updateSchedule = (index: number, field: keyof ScheduleInput, value: string | number | boolean) => {
    setSchedules(prev => prev.map((schedule, i) => 
      i === index ? { ...schedule, [field]: value } : schedule
    ));
  };

  const handleReset = () => {
    setSchedules([...originalSchedules]);
    setError(null);
  };

  const getTotalHoursPerWeek = () => {
    let totalMinutes = 0;
    
    schedules.filter(s => s.isActive).forEach(schedule => {
      const startMinutes = parseInt(schedule.startTime.split(':')[0]) * 60 + parseInt(schedule.startTime.split(':')[1]);
      const endMinutes = parseInt(schedule.endTime.split(':')[0]) * 60 + parseInt(schedule.endTime.split(':')[1]);
      totalMinutes += endMinutes - startMinutes;
    });
    
    return Math.round(totalMinutes / 60 * 10) / 10;
  };

  const getActiveDaysCount = () => {
    const activeDays = new Set(schedules.filter(s => s.isActive).map(s => s.dayOfWeek));
    return activeDays.size;
  };

  const getSchedulesByDay = (dayOfWeek: number) => {
    return schedules
      .map((schedule, index) => ({ ...schedule, originalIndex: index }))
      .filter(schedule => schedule.dayOfWeek === dayOfWeek)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(price);
  };

  const loading = isLoadingDoctor || isLoadingSchedules;
  const errorState = (isErrorDoctor && doctorError) || (isErrorSchedules && !doctor);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando horarios del doctor...</p>
        </div>
      </div>
    );
  }

  if (errorState) {
    const errorMessage = isErrorDoctor ? 
      (doctorError instanceof Error ? doctorError.message : 'Error al cargar el doctor') :
      'Error al cargar los horarios';
    
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar</h1>
          <p className="text-gray-600 mb-6">{errorMessage}</p>
          <Link href="/admin/doctors">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Volver a Doctores
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link 
            href="/admin/doctors"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Doctores
          </Link>
        </div>
        
        {hasChanges && (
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
            <p className="text-green-700 font-medium">¡Horarios actualizados correctamente!</p>
          </div>
        </div>
      )}

      {/* Doctor Info Card */}
      {doctor && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0 h-12 w-12">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <UserCheck className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">
                  Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                </h1>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                  <div className="flex items-center">
                    <Stethoscope className="w-4 h-4 mr-1" />
                    <span>{doctor.specialty?.name}</span>
                  </div>
                  <div className="flex items-center">
                    <Building2 className="w-4 h-4 mr-1" />
                    <span>{doctor.clinic?.name}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium">CMP: {doctor.cmp}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-sm text-gray-500">Precio consulta</div>
              <div className="text-lg font-bold text-green-600">
                {formatPrice(doctor.consultationPrice || 0)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Horas por Semana</p>
              <p className="text-2xl font-bold text-gray-900">{getTotalHoursPerWeek()}h</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Días Activos</p>
              <p className="text-2xl font-bold text-gray-900">{getActiveDaysCount()}/7</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <UserCheck className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Experiencia</p>
              <p className="text-2xl font-bold text-gray-900">{doctor?.yearsOfExperience || 0} años</p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Schedule Management */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Horarios de Atención</h2>
              <p className="text-sm text-gray-600">
                Configura los horarios y duración de citas del doctor
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {hasChanges && (
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Descartar Cambios
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={!hasChanges || isUpdating}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  hasChanges && !isUpdating
                    ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Guardar Horarios
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            {DAYS.map(({ key: dayOfWeek, name }) => {
              const daySchedules = getSchedulesByDay(dayOfWeek);

              return (
                <div key={dayOfWeek} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-medium text-gray-900 mr-4">{name}</h3>
                      <span className="text-sm text-gray-600">
                        {daySchedules.filter(s => s.isActive).length} horario(s) activo(s)
                      </span>
                    </div>
                    
                    <button
                      onClick={() => addSchedule(dayOfWeek)}
                      className="inline-flex items-center px-3 py-1 text-sm font-medium text-blue-600 bg-blue-100 rounded-lg hover:bg-blue-200 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Agregar Horario
                    </button>
                  </div>

                  <div className="space-y-3">
                    {daySchedules.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No hay horarios configurados para este día</p>
                      </div>
                    ) : (
                      daySchedules.map((schedule) => (
                        <div key={schedule.originalIndex} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center space-x-4 mb-3">
                            <button
                              onClick={() => updateSchedule(schedule.originalIndex, 'isActive', !schedule.isActive)}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                schedule.isActive ? 'bg-blue-600' : 'bg-gray-200'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  schedule.isActive ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                            <span className="text-sm font-medium text-gray-700">
                              {schedule.isActive ? 'Activo' : 'Inactivo'}
                            </span>
                            
                            <button
                              onClick={() => removeSchedule(schedule.originalIndex)}
                              className="ml-auto p-1 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-colors"
                              title="Eliminar horario"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Hora inicio
                              </label>
                              <select
                                value={schedule.startTime}
                                onChange={(e) => updateSchedule(schedule.originalIndex, 'startTime', e.target.value)}
                                disabled={!schedule.isActive}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                              >
                                {TIME_OPTIONS.map(option => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Hora fin
                              </label>
                              <select
                                value={schedule.endTime}
                                onChange={(e) => updateSchedule(schedule.originalIndex, 'endTime', e.target.value)}
                                disabled={!schedule.isActive}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                              >
                                {TIME_OPTIONS.map(option => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Duración cita
                              </label>
                              <select
                                value={schedule.slotMinutes}
                                onChange={(e) => updateSchedule(schedule.originalIndex, 'slotMinutes', parseInt(e.target.value))}
                                disabled={!schedule.isActive}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                              >
                                {SLOT_DURATION_OPTIONS.map(option => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex items-end">
                              <div className="text-sm text-gray-600">
                                <div className="font-medium">
                                  Citas disponibles:
                                </div>
                                <div className="text-lg font-bold text-blue-600">
                                  {schedule.isActive ? Math.floor((
                                    (parseInt(schedule.endTime.split(':')[0]) * 60 + parseInt(schedule.endTime.split(':')[1])) -
                                    (parseInt(schedule.startTime.split(':')[0]) * 60 + parseInt(schedule.startTime.split(':')[1]))
                                  ) / schedule.slotMinutes) : 0}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Help Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-blue-100 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 mb-1">Consejos para gestionar horarios</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Cada horario representa un bloque de atención con citas de duración fija</li>
              <li>• Los horarios del mismo día no pueden solaparse</li>
              <li>• La duración de la cita determina cuántas citas caben en cada horario</li>
              <li>• Los cambios afectarán la disponibilidad para nuevas citas</li>
              <li>• El doctor debe tener al menos un horario activo</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}