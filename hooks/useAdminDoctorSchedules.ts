// hooks/useAdminDoctorSchedules.ts
import { Schedule, CreateScheduleRequest } from "@/types/schedule";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";
import { getFriendlyErrorMessage, extractWarnings } from "@/lib/error-messages";

const BASE_KEY = "admin-schedules";

/**
 * Hook para que los administradores gestionen la agenda de cualquier doctor
 * Requiere doctorId explícito en la URL
 */
export const useAdminDoctorSchedules = (doctorId: string) => {
  const queryClient = useQueryClient();

  /* ----------- GET ALL SCHEDULES FOR A SPECIFIC DOCTOR ----------- */
  const schedulesQuery = useQuery({
    queryKey: [BASE_KEY, doctorId],
    queryFn: async (): Promise<Schedule[]> => {
      // Fetch all schedules (active and inactive)
      const { data } = await apiClient.get(
        `/admin/doctors/${doctorId}/schedules/all`
      );
      return data.data;
    },
    enabled: !!doctorId,
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- GET CLINIC CONFIG ----------- */
  const configQuery = useQuery({
    queryKey: ["clinic-config"],
    queryFn: async () => {
      const { data } = await apiClient.get("/config");
      return data.data;
    },
    staleTime: 60 * 60 * 1000, // Cache for 1 hour
  });

  /* ----------- GET SINGLE SCHEDULE ----------- */
  const getSchedule = (scheduleId: string) => {
    return useQuery({
      queryKey: [BASE_KEY, doctorId, scheduleId],
      queryFn: async (): Promise<Schedule> => {
        const { data } = await apiClient.get(
          `/admin/doctors/${doctorId}/schedules/${scheduleId}`
        );
        return data.data;
      },
      enabled: !!doctorId && !!scheduleId,
      staleTime: 5 * 60 * 1000,
    });
  };

  /* ----------- CREATE SCHEDULE ------------ */
  const createScheduleMutation = useMutation({
    mutationFn: async (
      payload: Omit<CreateScheduleRequest, "doctorId">
    ): Promise<Schedule> => {
      const { data } = await apiClient.post(
        `/admin/doctors/${doctorId}/schedules`,
        payload
      );
      return data.data;
    },
    onSuccess: () => {
      toast.success("Horario creado exitosamente");
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
    onError: (error: unknown) => {
      const message = getFriendlyErrorMessage(error);
      toast.error(message);
    },
  });

  /* ----------- BULK UPDATE SCHEDULES ------------ */
  const updateSchedulesBulkMutation = useMutation({
    mutationFn: async (payload: {
      schedules: Omit<CreateScheduleRequest, "doctorId">[];
    }): Promise<Schedule[]> => {
      const { data } = await apiClient.patch(
        `/admin/doctors/${doctorId}/schedules`,
        payload
      );
      return data.data;
    },
    onSuccess: () => {
      toast.success("Horarios actualizados exitosamente");
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
    onError: (error: unknown) => {
      const message = getFriendlyErrorMessage(error);
      toast.error(message);
    },
  });

  /* ----------- DELETE/DEACTIVATE SCHEDULE ------------ */
  const deleteScheduleMutation = useMutation({
    mutationFn: async ({
      scheduleId,
      force = false,
    }: {
      scheduleId: string;
      force?: boolean;
    }): Promise<{
      scheduleDeactivated: boolean;
      slotsDeactivated: number;
      slotsPreserved: number;
      futureBookedCount: number;
      bookedSlotsWithin24h: number;
      bookedSlotsAfter24h: number;
      errors: string[];
      warnings: string[];
    }> => {
      const url = force
        ? `/admin/doctors/${doctorId}/schedules/${scheduleId}?force=true`
        : `/admin/doctors/${doctorId}/schedules/${scheduleId}`;
      const { data } = await apiClient.delete(url);
      return data.data;
    },
    onSuccess: (data) => {
      toast.success("Horario desactivado exitosamente");

      if (data.warnings && data.warnings.length > 0) {
        data.warnings.forEach((warning) => toast.warning(warning));
      }

      if (data.futureBookedCount > 0) {
        toast.info(
          `${data.futureBookedCount} cita(s) futura(s) se mantendrán activas`
        );
      }

      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
    onError: (error: unknown) => {
      // Don't show error toast here if we want to handle it in the component (e.g. for preview)
      // But for now, let's keep it consistent or allow component to handle it
      const message = getFriendlyErrorMessage(error);
      toast.error(message);
    },
  });

  /* ----------- GET DEACTIVATION PREVIEW ----------- */
  const getDeactivationPreview = async (scheduleId: string) => {
    const { data } = await apiClient.get(
      `/admin/doctors/${doctorId}/schedules/${scheduleId}/deactivation-preview`
    );
    return data.data;
  };

  /* ----------- REACTIVATE SCHEDULE ------------ */
  const reactivateScheduleMutation = useMutation({
    mutationFn: async (
      scheduleId: string
    ): Promise<{
      scheduleReactivated: boolean;
      slotsReactivated: number;
      slotsGenerated: number;
      errors: string[];
    }> => {
      const { data } = await apiClient.post(
        `/admin/doctors/${doctorId}/schedules/${scheduleId}/reactivate`
      );
      return data.data;
    },
    onSuccess: () => {
      toast.success("Horario reactivado exitosamente");
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
    onError: (error: unknown) => {
      const message = getFriendlyErrorMessage(error);
      toast.error(message);
    },
  });

  /* ----------- REGENERATE SLOTS ------------ */
  const regenerateSlotsMutation = useMutation({
    mutationFn: async (): Promise<void> => {
      const { data } = await apiClient.post(
        `/admin/doctors/${doctorId}/schedules/regenerate/slots`
      );
      return data.data;
    },
    onSuccess: () => {
      toast.success("Slots regenerados exitosamente");
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, doctorId] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
    onError: (error: unknown) => {
      const message = getFriendlyErrorMessage(error);
      toast.error(message);
    },
  });

  /* ----------- GET STATISTICS ------------ */
  const statisticsQuery = useQuery({
    queryKey: [BASE_KEY, doctorId, "statistics"],
    queryFn: async () => {
      const { data } = await apiClient.get(
        `/admin/doctors/${doctorId}/schedules/statistics/summary`
      );
      return data.data;
    },
    enabled: !!doctorId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    // Queries
    schedules: schedulesQuery.data ?? [],
    isLoading: schedulesQuery.isLoading,
    isError: schedulesQuery.isError,
    error: schedulesQuery.error,

    // Config
    clinicConfig: configQuery.data,
    isLoadingConfig: configQuery.isLoading,

    // Statistics
    statistics: statisticsQuery.data,
    isLoadingStatistics: statisticsQuery.isLoading,

    // Mutations
    createSchedule: createScheduleMutation.mutate,
    createScheduleAsync: createScheduleMutation.mutateAsync,
    updateSchedulesBulk: updateSchedulesBulkMutation.mutate,
    updateSchedulesBulkAsync: updateSchedulesBulkMutation.mutateAsync,
    deleteSchedule: deleteScheduleMutation.mutate,
    deleteScheduleAsync: deleteScheduleMutation.mutateAsync,
    reactivateSchedule: reactivateScheduleMutation.mutate,
    reactivateScheduleAsync: reactivateScheduleMutation.mutateAsync,
    regenerateSlots: regenerateSlotsMutation.mutate,
    regenerateSlotsAsync: regenerateSlotsMutation.mutateAsync,

    // Helper functions
    getDeactivationPreview,

    // Loading states
    isCreating: createScheduleMutation.isPending,
    isUpdating: updateSchedulesBulkMutation.isPending,
    isDeleting: deleteScheduleMutation.isPending,
    isReactivating: reactivateScheduleMutation.isPending,
    isRegeneratingSlots: regenerateSlotsMutation.isPending,

    // Success states
    isCreated: createScheduleMutation.isSuccess,
    isUpdated: updateSchedulesBulkMutation.isSuccess,
    isDeleted: deleteScheduleMutation.isSuccess,
    isReactivated: reactivateScheduleMutation.isSuccess,
    isSlotsRegenerated: regenerateSlotsMutation.isSuccess,

    // Errors
    createError: createScheduleMutation.error,
    updateError: updateSchedulesBulkMutation.error,
    deleteError: deleteScheduleMutation.error,
    reactivateError: reactivateScheduleMutation.error,
    regenerateSlotsError: regenerateSlotsMutation.error,

    // Refetch function
    refetch: schedulesQuery.refetch,

    // Helper for single schedule
    getSchedule,
  };
};

/**
 * Hook para listar todos los horarios (vista general de admin)
 */
export const useAdminSchedulesGeneral = (filters?: {
  doctorId?: string;
  isActive?: boolean;
  dayOfWeek?: number;
}) => {
  const queryClient = useQueryClient();

  const schedulesQuery = useQuery({
    queryKey: ["admin-schedules-general", filters],
    queryFn: async (): Promise<Schedule[]> => {
      const params = new URLSearchParams();
      if (filters?.doctorId) params.append("doctorId", filters.doctorId);
      if (filters?.isActive !== undefined)
        params.append("isActive", filters.isActive.toString());
      if (filters?.dayOfWeek !== undefined)
        params.append("dayOfWeek", filters.dayOfWeek.toString());

      const { data } = await apiClient.get(
        `/admin/schedules?${params.toString()}`
      );
      return data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  return {
    schedules: schedulesQuery.data ?? [],
    isLoading: schedulesQuery.isLoading,
    isError: schedulesQuery.isError,
    error: schedulesQuery.error,
    refetch: schedulesQuery.refetch,
  };
};
