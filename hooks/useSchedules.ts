// hooks/useSchedules.ts
/**
 * @deprecated Este hook usa los endpoints legacy de schedules.
 * 
 * Para nuevas implementaciones, usar:
 * - `useDoctorSchedules` para panel de doctores (sin doctorId)
 * - `useAdminDoctorSchedules` para panel de administradores (con doctorId en URL)
 * 
 * Este hook se mantendrá temporalmente para compatibilidad pero será eliminado
 * en futuras versiones.
 * 
 * Ver: MIGRATION_SCHEDULES.md para más detalles
 */
import { Schedule, CreateScheduleRequest } from "@/types/schedule";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { toast } from 'sonner';
import { AxiosError } from 'axios';

const BASE_KEY = "schedules";

interface ApiErrorResponse {
  message: string;
  statusCode: number;
  error?: string;
}

function handleApiError(error: unknown, defaultMessage: string): string {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const data = error.response?.data as ApiErrorResponse | undefined;
    const message = data?.message;

    switch (status) {
      case 409:
        if (data?.error === 'SCHEDULE_OVERLAP') {
          return 'El horario se solapa con uno existente';
        }
        if (data?.error === 'SCHEDULE_HAS_SLOTS') {
          return 'No se puede editar un horario que ya tiene slots generados';
        }
        return message || 'Conflicto al procesar el horario';
      case 400:
        return message || 'Los datos proporcionados no son válidos';
      case 403:
        return 'No tienes permisos para realizar esta acción';
      case 404:
        return message || 'El horario no fue encontrado';
      default:
        return message || defaultMessage;
    }
  }
  return defaultMessage;
}

export const useSchedules = (doctorId?: string, isActive: boolean = true) => {
  const queryClient = useQueryClient();

  /* ----------- GET ALL SCHEDULES FOR DOCTOR ----------- */
  const schedulesQuery = useQuery({
    queryKey: [BASE_KEY, doctorId, isActive],
    queryFn: async (): Promise<Schedule[]> => {
      const params = new URLSearchParams();
      if (doctorId) params.append('doctorId', doctorId);
      params.append('isActive', isActive.toString());
      
      const { data } = await apiClient.get(`/schedules?${params.toString()}`);
      return data.data;
    },
    enabled: !!doctorId,
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- CREATE SCHEDULE ------------ */
  const createScheduleMutation = useMutation({
    mutationFn: async (payload: CreateScheduleRequest & { doctorId: string }): Promise<Schedule> => {
      const { data} = await apiClient.post(`/schedules`, payload);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Horario creado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al crear el horario');
      toast.error(message);
    },
  });

  /* ----------- UPDATE SCHEDULE ------------ */
  const updateScheduleMutation = useMutation({
    mutationFn: async ({ scheduleId, payload }: { scheduleId: string; payload: Partial<CreateScheduleRequest> }): Promise<Schedule> => {
      const { data } = await apiClient.put(`/schedules/${scheduleId}`, payload);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Horario actualizado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al actualizar el horario');
      toast.error(message);
    },
  });

  /* ----------- DELETE/DEACTIVATE SCHEDULE ------------ */
  const deleteScheduleMutation = useMutation({
    mutationFn: async (scheduleId: string): Promise<void> => {
      await apiClient.delete(`/schedules/${scheduleId}`);
    },
    onSuccess: () => {
      toast.success('Horario desactivado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al desactivar el horario');
      toast.error(message);
    },
  });

  return {
    // Queries
    schedules: schedulesQuery.data ?? [],
    isLoading: schedulesQuery.isLoading,
    isError: schedulesQuery.isError,
    error: schedulesQuery.error,

    // Mutations
    updateSchedule: updateScheduleMutation.mutate,
    updateScheduleAsync: updateScheduleMutation.mutateAsync,
    createSchedule: createScheduleMutation.mutate,
    createScheduleAsync: createScheduleMutation.mutateAsync,
    deleteSchedule: deleteScheduleMutation.mutate,
    deleteScheduleAsync: deleteScheduleMutation.mutateAsync,

    // Loading states
    isUpdating: updateScheduleMutation.isPending,
    isCreating: createScheduleMutation.isPending,
    isDeleting: deleteScheduleMutation.isPending,

    // Success states
    isUpdated: updateScheduleMutation.isSuccess,
    isCreated: createScheduleMutation.isSuccess,
    isDeleted: deleteScheduleMutation.isSuccess,

    // Errors
    updateError: updateScheduleMutation.error,
    createError: createScheduleMutation.error,
    deleteError: deleteScheduleMutation.error,

    // Refetch function
    refetch: schedulesQuery.refetch,
  };
};

// Hook específico para un schedule individual (si lo necesitas)
export const useSchedule = (doctorId?: string, scheduleId?: string) => {
  return useQuery({
    queryKey: [BASE_KEY, doctorId, scheduleId],
    queryFn: async (): Promise<Schedule> => {
      // Asumiendo que tienes un endpoint para obtener un schedule específico
      const response = await apiClient.get(`/admin/doctors/${doctorId}/schedules/${scheduleId}`);
      return response.data.data;
    },
    enabled: !!doctorId && !!scheduleId,
    staleTime: 5 * 60 * 1000,
  });
};