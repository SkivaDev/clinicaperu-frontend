"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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
  Stethoscope,
  Eye,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { useDoctor } from "@/hooks/useDoctors";
import { useAdminDoctorSchedules } from "@/hooks/useAdminDoctorSchedules";
import { CreateScheduleRequest, DeactivationPreview } from "@/types/schedule";
import { toast } from "sonner";

// Day names in Spanish
const DAYS = [
  { key: 0, name: "Domingo", short: "D" },
  { key: 1, name: "Lunes", short: "L" },
  { key: 2, name: "Martes", short: "M" },
  { key: 3, name: "Miércoles", short: "X" },
  { key: 4, name: "Jueves", short: "J" },
  { key: 5, name: "Viernes", short: "V" },
  { key: 6, name: "Sábado", short: "S" },
];

// Time options for dropdowns
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  const time = `${hour.toString().padStart(2, "0")}:${minute}`;
  return { value: time, label: time };
});

// Slot duration options
const SLOT_DURATION_OPTIONS = [
  { value: 15, label: "15 minutos" },
  { value: 20, label: "20 minutos" },
  { value: 30, label: "30 minutos" },
  { value: 45, label: "45 minutos" },
  { value: 60, label: "1 hora" },
];

interface ScheduleInput {
  id?: string; // Added ID to track existing schedules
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

export default function DoctorSchedulePage({
  params,
}: DoctorSchedulePageProps) {
  // Hooks para datos reales del backend
  const { id: doctorId } = React.use(params);
  const {
    data: doctor,
    isLoading: isLoadingDoctor,
    isError: isErrorDoctor,
    error: doctorError,
  } = useDoctor(doctorId);
  const {
    schedules: backendSchedules,
    clinicConfig,
    statistics,
    isLoading: isLoadingSchedules,
    isError: isErrorSchedules,
    updateSchedulesBulkAsync,
    deleteScheduleAsync,
    reactivateScheduleAsync,
    getDeactivationPreview,
    isUpdating,
    isDeleting,
    isReactivating,
    updateError,
    refetch,
  } = useAdminDoctorSchedules(doctorId);

  // Estados locales para el formulario
  const [schedules, setSchedules] = useState<ScheduleInput[]>([]);
  const [originalSchedules, setOriginalSchedules] = useState<ScheduleInput[]>(
    []
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showInactive, setShowInactive] = useState(false);

  // Modal states
  const [previewData, setPreviewData] = useState<DeactivationPreview | null>(
    null
  );
  const [scheduleToDelete, setScheduleToDelete] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Sincronizar schedules del backend con el estado local
  useEffect(() => {
    if (backendSchedules) {
      const scheduleInputs = backendSchedules.map((schedule) => ({
        id: schedule.id,
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        slotMinutes: schedule.slotMinutes,
        isActive: schedule.isActive,
        effectiveFrom: schedule.effectiveFrom?.toString() || undefined,
        effectiveTo: schedule.effectiveTo?.toString() || undefined,
      }));
      setSchedules(scheduleInputs);
      setOriginalSchedules(scheduleInputs);
    }
  }, [backendSchedules]);

  // Detectar cambios
  useEffect(() => {
    const hasChanged =
      JSON.stringify(schedules) !== JSON.stringify(originalSchedules);
    setHasChanges(hasChanged);
  }, [schedules, originalSchedules]);

  // Sincronizar errores del hook
  useEffect(() => {
    if (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Error al guardar los horarios"
      );
    }
  }, [updateError]);

  const validateSchedules = (): boolean => {
    // 1. Validate Clinic Hours
    if (clinicConfig) {
      const clinicOpen = parseInt(clinicConfig.openTime.replace(":", ""));
      const clinicClose = parseInt(clinicConfig.closeTime.replace(":", ""));

      for (const schedule of schedules) {
        if (!schedule.isActive) continue;

        const start = parseInt(schedule.startTime.replace(":", ""));
        const end = parseInt(schedule.endTime.replace(":", ""));

        if (start < clinicOpen || end > clinicClose) {
          setError(
            `El horario del ${DAYS[schedule.dayOfWeek].name} (${
              schedule.startTime
            } - ${schedule.endTime}) está fuera del horario de la clínica (${
              clinicConfig.openTime
            } - ${clinicConfig.closeTime})`
          );
          return false;
        }
      }
    }

    // 2. Validate Overlaps
    for (let i = 0; i < schedules.length; i++) {
      for (let j = i + 1; j < schedules.length; j++) {
        const s1 = schedules[i];
        const s2 = schedules[j];

        if (s1.isActive && s2.isActive && s1.dayOfWeek === s2.dayOfWeek) {
          const start1 = parseInt(s1.startTime.replace(":", ""));
          const end1 = parseInt(s1.endTime.replace(":", ""));
          const start2 = parseInt(s2.startTime.replace(":", ""));
          const end2 = parseInt(s2.endTime.replace(":", ""));

          if (start1 < end2 && end1 > start2) {
            setError(
              `Hay solapamiento de horarios en el ${DAYS[s1.dayOfWeek].name}`
            );
            return false;
          }
        }
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!hasChanges) return;
    if (!validateSchedules()) return;

    try {
      setError(null);

      // Prepare payload for bulk update
      const payload = {
        schedules: schedules.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          slotMinutes: s.slotMinutes,
          isActive: s.isActive,
          effectiveFrom: s.effectiveFrom
            ? new Date(s.effectiveFrom)
            : undefined,
          effectiveTo: s.effectiveTo ? new Date(s.effectiveTo) : undefined,
        })),
      };

      await updateSchedulesBulkAsync(payload);

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al guardar los horarios"
      );
    }
  };

  const handleDeleteClick = async (scheduleId: string) => {
    try {
      setScheduleToDelete(scheduleId);
      const preview = await getDeactivationPreview(scheduleId);
      setPreviewData(preview);
      setShowDeleteModal(true);
    } catch (err) {
      toast.error("Error al obtener vista previa de desactivación");
    }
  };

  const confirmDelete = async (force: boolean = false) => {
    if (!scheduleToDelete) return;

    try {
      await deleteScheduleAsync({ scheduleId: scheduleToDelete, force });
      setShowDeleteModal(false);
      setScheduleToDelete(null);
      setPreviewData(null);
    } catch (err) {
      // Error handled by mutation
    }
  };

  const handleReactivate = async (scheduleId: string) => {
    try {
      await reactivateScheduleAsync(scheduleId);
    } catch (err) {
      // Error handled by mutation
    }
  };

  const addSchedule = (dayOfWeek: number) => {
    const newSchedule: ScheduleInput = {
      dayOfWeek,
      startTime: "09:00",
      endTime: "17:00",
      slotMinutes: 30,
      isActive: true,
    };
    setSchedules((prev) => [...prev, newSchedule]);
  };

  const removeSchedule = (index: number) => {
    // If it's a new schedule (no ID), just remove from state
    // If it has ID, we should use the delete flow
    const schedule = schedules[index];
    if (schedule.id) {
      handleDeleteClick(schedule.id);
    } else {
      setSchedules((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const updateSchedule = (
    index: number,
    field: keyof ScheduleInput,
    value: string | number | boolean
  ) => {
    setSchedules((prev) =>
      prev.map((schedule, i) =>
        i === index ? { ...schedule, [field]: value } : schedule
      )
    );
  };

  const handleReset = () => {
    setSchedules([...originalSchedules]);
    setError(null);
  };

  const getTotalHoursPerWeek = () => {
    let totalMinutes = 0;

    schedules
      .filter((s) => s.isActive)
      .forEach((schedule) => {
        const startMinutes =
          parseInt(schedule.startTime.split(":")[0]) * 60 +
          parseInt(schedule.startTime.split(":")[1]);
        const endMinutes =
          parseInt(schedule.endTime.split(":")[0]) * 60 +
          parseInt(schedule.endTime.split(":")[1]);
        totalMinutes += endMinutes - startMinutes;
      });

    return Math.round((totalMinutes / 60) * 10) / 10;
  };

  const getActiveDaysCount = () => {
    const activeDays = new Set(
      schedules.filter((s) => s.isActive).map((s) => s.dayOfWeek)
    );
    return activeDays.size;
  };

  const getSchedulesByDay = (dayOfWeek: number) => {
    return schedules
      .map((schedule, index) => ({ ...schedule, originalIndex: index }))
      .filter((schedule) => schedule.dayOfWeek === dayOfWeek)
      .filter((schedule) => showInactive || schedule.isActive) // Filter based on toggle
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(price);
  };

  const loading = isLoadingDoctor || isLoadingSchedules;
  const errorState =
    (isErrorDoctor && doctorError) || (isErrorSchedules && !doctor);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando horarios del doctor...</p>
        </div>
      </div>
    );
  }

  if (errorState) {
    const errorMessage = isErrorDoctor
      ? doctorError instanceof Error
        ? doctorError.message
        : "Error al cargar el doctor"
      : "Error al cargar los horarios";

    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-card rounded-lg shadow-lg p-8 text-center border border-card-border">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-error/15 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-4">
            Error al cargar
          </h1>
          <p className="text-muted-foreground mb-6">{errorMessage}</p>
          <Link href="/admin/doctors">
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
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
            className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Doctores
          </Link>
        </div>

        {hasChanges && (
          <div className="flex items-center text-warning bg-warning/15 px-3 py-2 rounded-lg border border-warning/30">
            <AlertCircle className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">
              Tienes cambios sin guardar
            </span>
          </div>
        )}
      </div>

      {/* Success Alert */}
      {success && (
        <div className="bg-success/15 border border-success/30 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-success mr-3" />
            <p className="text-success font-medium">
              ¡Horarios actualizados correctamente!
            </p>
          </div>
        </div>
      )}

      {/* Doctor Info Card */}
      {doctor && (
        <div className="bg-card rounded-lg shadow-lg p-6 border border-card-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0 h-12 w-12">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <UserCheck className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-foreground">
                  Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                </h1>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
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
              <div className="text-sm text-muted-foreground">Precio consulta</div>
              <div className="text-lg font-bold text-success">
                {formatPrice(doctor.consultationPrice || 0)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card rounded-lg shadow p-6 border border-card-border">
          <div className="flex items-center">
            <div className="p-2 bg-info/10 rounded-lg">
              <Clock className="w-6 h-6 text-info" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">
                Horas por Semana
              </p>
              <p className="text-2xl font-bold text-foreground">
                {getTotalHoursPerWeek()}h
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg shadow p-6 border border-card-border">
          <div className="flex items-center">
            <div className="p-2 bg-success/10 rounded-lg">
              <Calendar className="w-6 h-6 text-success" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Días Activos</p>
              <p className="text-2xl font-bold text-foreground">
                {getActiveDaysCount()}/7
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg shadow p-6 border border-card-border">
          <div className="flex items-center">
            <div className="p-2 bg-primary/10 rounded-lg">
              <UserCheck className="w-6 h-6 text-primary" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Ocupación</p>
              <p className="text-2xl font-bold text-foreground">
                {statistics?.occupancyRate || 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-error/15 border border-error/30 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-error mr-3" />
            <p className="text-error font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Schedule Management */}
      <div className="bg-card rounded-lg shadow-lg border border-card-border">
        <div className="px-6 py-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  Horarios de Atención
                </h2>
                <p className="text-sm text-muted-foreground">
                  Configura los horarios y duración de citas del doctor
                </p>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={showInactive}
                    onChange={(e) => setShowInactive(e.target.checked)}
                  />
                  <div className="relative w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-[3px] peer-focus:ring-ring/50 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-border after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-background after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  <span className="ms-3 text-sm font-medium text-muted-foreground">
                    Mostrar inactivos
                  </span>
                </label>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {hasChanges && (
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-medium text-foreground bg-background border border-input rounded-lg hover:bg-muted transition-colors"
                >
                  Descartar Cambios
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={!hasChanges || isUpdating}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  hasChanges && !isUpdating
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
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
                <div
                  key={dayOfWeek}
                  className="border border-border rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-medium text-foreground mr-4">
                        {name}
                      </h3>
                      <span className="text-sm text-muted-foreground">
                        {daySchedules.filter((s) => s.isActive).length}{" "}
                        horario(s) activo(s)
                      </span>
                    </div>

                    <button
                      onClick={() => addSchedule(dayOfWeek)}
                      className="inline-flex items-center px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Agregar Horario
                    </button>
                  </div>

                  <div className="space-y-3">
                    {daySchedules.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No hay horarios configurados para este día</p>
                      </div>
                    ) : (
                      daySchedules.map((schedule) => (
                        <div
                          key={schedule.originalIndex}
                          className={`p-4 rounded-lg ${
                            schedule.isActive
                              ? "bg-muted/20"
                              : "bg-muted/35 opacity-75"
                          }`}
                        >
                          <div className="flex items-center space-x-4 mb-3">
                            <button
                              onClick={() =>
                                updateSchedule(
                                  schedule.originalIndex,
                                  "isActive",
                                  !schedule.isActive
                                )
                              }
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-[3px] focus:ring-ring/50 ${
                                schedule.isActive ? "bg-primary" : "bg-muted"
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                                  schedule.isActive
                                    ? "translate-x-6"
                                    : "translate-x-1"
                                }`}
                              />
                            </button>
                            <span className="text-sm font-medium text-foreground">
                              {schedule.isActive ? "Activo" : "Inactivo"}
                            </span>

                            {!schedule.isActive && schedule.id && (
                              <button
                                onClick={() => handleReactivate(schedule.id!)}
                                className="inline-flex items-center px-2 py-1 text-xs font-medium text-success bg-success/15 rounded hover:bg-success/25 transition-colors"
                              >
                                <RefreshCw className="w-3 h-3 mr-1" />
                                Reactivar
                              </button>
                            )}

                            <button
                              onClick={() =>
                                removeSchedule(schedule.originalIndex)
                              }
                              className="ml-auto p-1 text-error hover:bg-error/10 rounded-lg transition-colors"
                              title="Eliminar horario"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-muted-foreground mb-1">
                                Hora inicio
                              </label>
                              <select
                                value={schedule.startTime}
                                onChange={(e) =>
                                  updateSchedule(
                                    schedule.originalIndex,
                                    "startTime",
                                    e.target.value
                                  )
                                }
                                disabled={!schedule.isActive}
                                className="w-full border border-input bg-input-background text-input-text rounded-md px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:bg-muted disabled:text-muted-foreground"
                              >
                                {TIME_OPTIONS.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-muted-foreground mb-1">
                                Hora fin
                              </label>
                              <select
                                value={schedule.endTime}
                                onChange={(e) =>
                                  updateSchedule(
                                    schedule.originalIndex,
                                    "endTime",
                                    e.target.value
                                  )
                                }
                                disabled={!schedule.isActive}
                                className="w-full border border-input bg-input-background text-input-text rounded-md px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:bg-muted disabled:text-muted-foreground"
                              >
                                {TIME_OPTIONS.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-muted-foreground mb-1">
                                Duración cita
                              </label>
                              <select
                                value={schedule.slotMinutes}
                                onChange={(e) =>
                                  updateSchedule(
                                    schedule.originalIndex,
                                    "slotMinutes",
                                    parseInt(e.target.value)
                                  )
                                }
                                disabled={!schedule.isActive}
                                className="w-full border border-input bg-input-background text-input-text rounded-md px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:bg-muted disabled:text-muted-foreground"
                              >
                                {SLOT_DURATION_OPTIONS.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="flex items-end">
                              <div className="text-sm text-muted-foreground">
                                <div className="font-medium">
                                  Citas disponibles:
                                </div>
                                <div className="text-lg font-bold text-primary">
                                  {schedule.isActive
                                    ? Math.floor(
                                        (parseInt(
                                          schedule.endTime.split(":")[0]
                                        ) *
                                          60 +
                                          parseInt(
                                            schedule.endTime.split(":")[1]
                                          ) -
                                          (parseInt(
                                            schedule.startTime.split(":")[0]
                                          ) *
                                            60 +
                                            parseInt(
                                              schedule.startTime.split(":")[1]
                                            ))) /
                                          schedule.slotMinutes
                                      )
                                    : 0}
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
      <div className="bg-info/15 border border-info/30 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-info/10 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-info" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground mb-1">
              Consejos para gestionar horarios
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                • Cada horario representa un bloque de atención con citas de
                duración fija
              </li>
              <li>• Los horarios del mismo día no pueden solaparse</li>
              <li>
                • La duración de la cita determina cuántas citas caben en cada
                horario
              </li>
              <li>
                • Los cambios afectarán la disponibilidad para nuevas citas
              </li>
              <li>• El doctor debe tener al menos un horario activo</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && previewData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-card-border rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Confirmar Desactivación
            </h3>

            <div className="mb-4">
              <p className="text-muted-foreground mb-2">
                {previewData.willDeactivate
                  ? "El horario será desactivado permanentemente."
                  : "Se intentará desactivar el horario."}
              </p>

              {previewData.affectedAppointments > 0 && (
                <div className="bg-warning/15 border border-warning/30 rounded p-3 mb-3">
                  <div className="flex items-center text-warning font-medium mb-1">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    {previewData.affectedAppointments} citas afectadas
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Hay citas futuras programadas en este horario.
                  </p>
                </div>
              )}

              {previewData.policyViolation && (
                <div className="bg-error/15 border border-error/30 rounded p-3">
                  <div className="flex items-center text-error font-medium mb-1">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Violación de Política 24h
                  </div>
                  <p className="text-sm text-muted-foreground">
                    No se puede desactivar porque hay citas en las próximas 24
                    horas.
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg"
              >
                Cancelar
              </button>
              {previewData.policyViolation ? (
                <button
                  onClick={() => confirmDelete(true)}
                  className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90"
                >
                  Forzar Desactivación
                </button>
              ) : (
                <button
                  onClick={() => confirmDelete(false)}
                  className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90"
                >
                  Desactivar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
