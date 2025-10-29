import { DoctorUnavailability, CreateUnavailabilityRequest, UpdateUnavailabilityRequest } from "@/types/unavailability";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { toast } from 'sonner';
import { AxiosError } from 'axios';

const BASE_KEY = "unavailability";

interface ApiErrorResponse {
  message: string;
  statusCode: number;
  error?: string;
  details?: Record<string, any>;
}

function handleApiError(error: unknown, defaultMessage: string): string {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const data = error.response?.data as ApiErrorResponse | undefined;
    const message = data?.message;

    switch (status) {
      case 409:
        if (data?.error === 'CONFIRMED_APPOINTMENTS_EXIST') {
          const count = data?.details?.appointmentCount || 0;
          return `No se puede crear/eliminar: existen ${count} cita(s) confirmada(s) en este período`;
        }
        return message || 'Conflicto al procesar la indisponibilidad';
      case 400:
        return message || 'Los datos proporcionados no son válidos';
      case 403:
        return 'No tienes permisos para realizar esta acción';
      case 404:
        return message || 'El registro no fue encontrado';
      default:
        return message || defaultMessage;
    }
  }
  return defaultMessage;
}

export const useUnavailability = (doctorId?: string) => {
  const queryClient = useQueryClient();

  /* ----------- GET FUTURE UNAVAILABILITY PERIODS ----------- */
  const unavailabilityQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<DoctorUnavailability[]> => {
      const { data } = await apiClient.get(`/doctor/unavailability`);
      return data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- GET ALL UNAVAILABILITY PERIODS (INCLUDING PAST) ----------- */
  const allUnavailabilityQuery = useQuery({
    queryKey: [BASE_KEY, 'all'],
    queryFn: async (): Promise<DoctorUnavailability[]> => {
      const { data } = await apiClient.get(`/doctor/unavailability/all`);
      return data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- CREATE UNAVAILABILITY PERIOD ----------- */
  const createUnavailabilityMutation = useMutation({
    mutationFn: async (payload: CreateUnavailabilityRequest): Promise<DoctorUnavailability> => {
      const { data } = await apiClient.post(`/doctor/unavailability`, payload);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Período de no disponibilidad creado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['slots'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al crear el período de no disponibilidad');
      toast.error(message);
    },
  });

  /* ----------- UPDATE UNAVAILABILITY PERIOD ----------- */
  const updateUnavailabilityMutation = useMutation({
    mutationFn: async ({ 
      unavailabilityId, 
      payload 
    }: { 
      unavailabilityId: string; 
      payload: UpdateUnavailabilityRequest 
    }): Promise<DoctorUnavailability> => {
      const { data } = await apiClient.put(`/doctor/unavailability/${unavailabilityId}`, payload);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Período actualizado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['slots'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al actualizar el período');
      toast.error(message);
    },
  });

  /* ----------- DELETE UNAVAILABILITY PERIOD ----------- */
  const deleteUnavailabilityMutation = useMutation({
    mutationFn: async (unavailabilityId: string): Promise<void> => {
      await apiClient.delete(`/doctor/unavailability/${unavailabilityId}`);
    },
    onSuccess: () => {
      toast.success('Período eliminado exitosamente');
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['slots'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al eliminar el período');
      toast.error(message);
    },
  });

  return {
    // Queries
    unavailabilityPeriods: unavailabilityQuery.data ?? [],
    allPeriods: allUnavailabilityQuery.data ?? [],
    isLoading: unavailabilityQuery.isLoading,
    isError: unavailabilityQuery.isError,
    error: unavailabilityQuery.error,

    // Mutations
    createUnavailability: createUnavailabilityMutation.mutate,
    createUnavailabilityAsync: createUnavailabilityMutation.mutateAsync,
    updateUnavailability: updateUnavailabilityMutation.mutate,
    updateUnavailabilityAsync: updateUnavailabilityMutation.mutateAsync,
    deleteUnavailability: deleteUnavailabilityMutation.mutate,
    deleteUnavailabilityAsync: deleteUnavailabilityMutation.mutateAsync,

    // Loading states
    isCreating: createUnavailabilityMutation.isPending,
    isUpdating: updateUnavailabilityMutation.isPending,
    isDeleting: deleteUnavailabilityMutation.isPending,

    // Success states
    isCreated: createUnavailabilityMutation.isSuccess,
    isUpdated: updateUnavailabilityMutation.isSuccess,
    isDeleted: deleteUnavailabilityMutation.isSuccess,

    // Errors
    createError: createUnavailabilityMutation.error,
    updateError: updateUnavailabilityMutation.error,
    deleteError: deleteUnavailabilityMutation.error,

    // Refetch function
    refetch: unavailabilityQuery.refetch,
  };
};
