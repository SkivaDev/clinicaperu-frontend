// hooks/useDoctorSchedules.ts
import { Schedule, CreateScheduleRequest } from "@/types/schedule";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { toast } from 'sonner';
import { getFriendlyErrorMessage, extractWarnings } from '@/lib/error-messages';

const BASE_KEY = "doctor-schedules";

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
    onSuccess: (data: any) => {
      toast.success('Horario creado exitosamente');
      
      // Mostrar advertencias si existen
      const warnings = extractWarnings(data);
      if (warnings.length > 0) {
        warnings.forEach(warning => toast.warning(warning));
      }
      
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = getFriendlyErrorMessage(error);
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
      payload: Omit<CreateScheduleRequest, 'doctorId'>
    }): Promise<{
      oldScheduleDeactivated: boolean;
      newScheduleCreated: boolean;
      oldSchedule: {
        id: string;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
      };
      newSchedule: any;
      slotsDeactivated: number;
      slotsGenerated: number;
      futureBookedCount: number;
      bookedSlotsWithin24h: number;
      bookedSlotsAfter24h: number;
      warnings: string[];
      errors: string[];
    }> => {
      const { data } = await apiClient.put(`/doctor/schedules/${scheduleId}`, payload);
      return data.data;
    },
    onSuccess: (data) => {
      toast.success('Horario editado exitosamente');
      
      if (data.warnings && data.warnings.length > 0) {
        data.warnings.forEach(warning => toast.warning(warning));
      }
      
      if (data.futureBookedCount > 0) {
        toast.info(
          `${data.futureBookedCount} cita(s) futura(s) permanecen en el horario anterior. ` +
          `${data.slotsGenerated} nuevos slots fueron generados.`
        );
      }
      
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = getFriendlyErrorMessage(error);
      toast.error(message);
    },
  });

  /* ----------- DELETE/DEACTIVATE SCHEDULE ------------ */
  const deleteScheduleMutation = useMutation({
    mutationFn: async (scheduleId: string): Promise<{
      scheduleDeactivated: boolean;
      slotsDeactivated: number;
      slotsPreserved: number;
      futureBookedCount: number;
      bookedSlotsWithin24h: number;
      bookedSlotsAfter24h: number;
      errors: string[];
      warnings: string[];
    }> => {
      const { data } = await apiClient.delete(`/doctor/schedules/${scheduleId}`);
      return data.data;
    },
    onSuccess: (data) => {
      toast.success('Horario desactivado exitosamente');
      
      if (data.warnings && data.warnings.length > 0) {
        data.warnings.forEach(warning => toast.warning(warning));
      }
      
      if (data.futureBookedCount > 0) {
        toast.info(`${data.futureBookedCount} cita(s) futura(s) se mantendrán activas`);
      }
      
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
    onError: (error: unknown) => {
      const message = getFriendlyErrorMessage(error);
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
