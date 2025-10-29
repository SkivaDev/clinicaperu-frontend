// hooks/useDoctorSchedules.ts
import { Schedule, CreateScheduleRequest } from "@/types/schedule";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { toast } from 'sonner';
import { AxiosError } from 'axios';

const BASE_KEY = "doctor-schedules";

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

/**
 * Hook para que los doctores gestionen su propia agenda
 * No requiere doctorId - se obtiene automáticamente del token JWT
 */
export const useDoctorSchedules = () => {
  const queryClient = useQueryClient();

  /* ----------- GET ALL SCHEDULES FOR AUTHENTICATED DOCTOR ----------- */
  const schedulesQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<Schedule[]> => {
      const { data } = await apiClient.get('/doctor/schedules');
      return data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- GET SINGLE SCHEDULE ----------- */
  const getSchedule = (scheduleId: string) => {
    return useQuery({
      queryKey: [BASE_KEY, scheduleId],
      queryFn: async (): Promise<Schedule> => {
        const { data } = await apiClient.get(`/doctor/schedules/${scheduleId}`);
        return data.data;
      },
      enabled: !!scheduleId,
      staleTime: 5 * 60 * 1000,
    });
  };

  /* ----------- CREATE SCHEDULE ------------ */
  const createScheduleMutation = useMutation({
    mutationFn: async (payload: Omit<CreateScheduleRequest, 'doctorId'>): Promise<Schedule> => {
      const { data } = await apiClient.post('/doctor/schedules', payload);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Horario creado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al crear el horario');
      toast.error(message);
    },
  });

  /* ----------- UPDATE SCHEDULE ------------ */
  const updateScheduleMutation = useMutation({
    mutationFn: async ({ 
      scheduleId, 
      payload 
    }: { 
      scheduleId: string; 
      payload: Partial<Omit<CreateScheduleRequest, 'doctorId'>>
    }): Promise<Schedule> => {
      const { data } = await apiClient.put(`/doctor/schedules/${scheduleId}`, payload);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Horario actualizado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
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
      await apiClient.delete(`/doctor/schedules/${scheduleId}`);
    },
    onSuccess: () => {
      toast.success('Horario desactivado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al desactivar el horario');
      toast.error(message);
    },
  });

  /* ----------- GET STATISTICS ------------ */
  const statisticsQuery = useQuery({
    queryKey: [BASE_KEY, 'statistics'],
    queryFn: async () => {
      const { data } = await apiClient.get('/doctor/schedules/statistics/summary');
      return data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  return {
    // Queries
    schedules: schedulesQuery.data ?? [],
    isLoading: schedulesQuery.isLoading,
    isError: schedulesQuery.isError,
    error: schedulesQuery.error,
    
    // Statistics
    statistics: statisticsQuery.data,
    isLoadingStatistics: statisticsQuery.isLoading,

    // Mutations
    createSchedule: createScheduleMutation.mutate,
    createScheduleAsync: createScheduleMutation.mutateAsync,
    updateSchedule: updateScheduleMutation.mutate,
    updateScheduleAsync: updateScheduleMutation.mutateAsync,
    deleteSchedule: deleteScheduleMutation.mutate,
    deleteScheduleAsync: deleteScheduleMutation.mutateAsync,

    // Loading states
    isCreating: createScheduleMutation.isPending,
    isUpdating: updateScheduleMutation.isPending,
    isDeleting: deleteScheduleMutation.isPending,

    // Success states
    isCreated: createScheduleMutation.isSuccess,
    isUpdated: updateScheduleMutation.isSuccess,
    isDeleted: deleteScheduleMutation.isSuccess,

    // Errors
    createError: createScheduleMutation.error,
    updateError: updateScheduleMutation.error,
    deleteError: deleteScheduleMutation.error,

    // Refetch function
    refetch: schedulesQuery.refetch,
    
    // Helper for single schedule
    getSchedule,
  };
};
