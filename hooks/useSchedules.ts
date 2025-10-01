// hooks/useSchedules.ts
import { Schedule, CreateScheduleRequest, UpdateScheduleRequest } from "@/types/schedule";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";

const BASE_KEY = "schedules";

export const useSchedules = (doctorId?: string) => {
  const queryClient = useQueryClient();

  /* ----------- GET ALL SCHEDULES FOR DOCTOR ----------- */
  const schedulesQuery = useQuery({
    queryKey: [BASE_KEY, doctorId],
    queryFn: async (): Promise<Schedule[]> => {
      const { data } = await apiClient.get(`/admin/doctors/${doctorId}/schedules`);
      return data.data; // { statusCode, message, data: ScheduleResponseDto[] }
    },
    enabled: !!doctorId, // Solo se ejecuta si hay un doctorId
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- UPDATE SCHEDULES (BULK) ------------ */
  const updateSchedulesMutation = useMutation({
    mutationFn: async (payload: UpdateScheduleRequest): Promise<Schedule[]> => {
      const { data } = await apiClient.patch(`/admin/doctors/${doctorId}/schedules`, payload);
      return data.data;
    },
    onSuccess: () => {
      // Invalidar la query de schedules del doctor
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      // También podrías invalidar queries del doctor si es necesario
      queryClient.invalidateQueries({ queryKey: ["doctors", doctorId] });
    },
  });

  /* ----------- CREATE SINGLE SCHEDULE ------------ */
  const createScheduleMutation = useMutation({
    mutationFn: async (payload: CreateScheduleRequest): Promise<Schedule> => {
      const { data } = await apiClient.post(`/admin/doctors/${doctorId}/schedules`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
    },
  });

  /* ----------- DELETE SCHEDULE ------------ */
  const deleteScheduleMutation = useMutation({
    mutationFn: async (scheduleId: string): Promise<void> => {
      await apiClient.delete(`/admin/doctors/${doctorId}/schedules/${scheduleId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
    },
  });

  return {
    // Queries
    schedules: schedulesQuery.data ?? [],
    isLoading: schedulesQuery.isLoading,
    isError: schedulesQuery.isError,
    error: schedulesQuery.error,

    // Mutations
    updateSchedules: updateSchedulesMutation.mutate,
    createSchedule: createScheduleMutation.mutate,
    deleteSchedule: deleteScheduleMutation.mutate,

    // Loading states
    isUpdating: updateSchedulesMutation.isPending,
    isCreating: createScheduleMutation.isPending,
    isDeleting: deleteScheduleMutation.isPending,

    // Success states
    isUpdated: updateSchedulesMutation.isSuccess,
    isCreated: createScheduleMutation.isSuccess,
    isDeleted: deleteScheduleMutation.isSuccess,

    // Errors
    updateError: updateSchedulesMutation.error,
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