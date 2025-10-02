import { apiClient } from "@/lib/api";
import { Appointment } from "@/types/appointment";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const BASE_KEY = "appointments";

export const useAppointments = () => {
  const queryClient = useQueryClient();

  /* ----------- GET ALL ----------- */
  const appointmentsQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<Appointment[]> => {
      const { data } = await apiClient.get("/appointments");
      return data.data; // { statusCode, message, data: Appointment[] }
    },
    staleTime: 5 * 60 * 1000,
  });

  return {
    // Queries
    appointments: appointmentsQuery.data ?? [],
    isLoading: appointmentsQuery.isLoading,
    isError: appointmentsQuery.isError,
    error: appointmentsQuery.error,

    // // Mutations
    // createAppointment: createAppointmentMutation.mutate,
    // updateAppointment: updateAppointmentMutation.mutate,
    // deleteAppointment: deleteAppointmentMutation.mutate,

    // // Loading states
    // isCreating: createAppointmentMutation.isPending,
    // isUpdating: updateAppointmentMutation.isPending,
    // isDeleting: deleteAppointmentMutation.isPending,

    // // Success states
    // isCreated: createAppointmentMutation.isSuccess,
    // isUpdated: updateAppointmentMutation.isSuccess,
    // isDeleted: deleteAppointmentMutation.isSuccess,

    // // Errors
    // createError: createAppointmentMutation.error,
    // updateError: updateAppointmentMutation.error,
    // deleteError: deleteAppointmentMutation.error,
  };
}