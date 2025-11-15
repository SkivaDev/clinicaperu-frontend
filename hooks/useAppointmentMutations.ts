import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface BookingFormData {
  slotId: string;
  reason: string;
  notes?: string;
  paymentMethod: 'SIMULATED_CARD' | 'CASH_AT_CLINIC';
}

interface DoctorBookingFormData extends BookingFormData {
  patientId: string;
}

interface ApiErrorResponse {
  message: string;
  statusCode: number;
  error?: string;
}

/**
 * Maneja errores de API con mensajes específicos según el código de estado
 */
function handleApiError(error: unknown, defaultMessage: string): string {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const data = error.response?.data as ApiErrorResponse | undefined;
    const message = data?.message;

    switch (status) {
      case 409:
        return message || 'El slot ya fue reservado por otro paciente. Por favor, selecciona otro horario.';
      case 400:
        return message || 'Los datos proporcionados no son válidos. Verifica la información e intenta nuevamente.';
      case 404:
        return message || 'El slot seleccionado no existe o ya no está disponible.';
      case 401:
        return 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
      case 403:
        return 'No tienes permisos para realizar esta acción.';
      case 500:
      case 502:
      case 503:
        return 'Error del servidor. Por favor, intenta de nuevo más tarde.';
      default:
        return message || defaultMessage;
    }
  }
  return defaultMessage;
}

export function useAppointmentMutations() {
  const queryClient = useQueryClient();

  // Patient books appointment
  const bookAppointment = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const response = await apiClient.post('/appointments', data);
      return response.data.data;
    },
    // Optimistic update: remove slot from cache immediately
    onMutate: async (newBooking) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['calendar'] });
      
      // Snapshot the previous value
      const previousCalendar = queryClient.getQueryData(['calendar']);
      
      // Optimistically update to remove the booked slot
      queryClient.setQueryData(['calendar'], (old: any) => {
        if (!old?.data?.slots) return old;
        return {
          ...old,
          data: {
            ...old.data,
            slots: old.data.slots.filter((slot: any) => slot.id !== newBooking.slotId),
          },
        };
      });
      
      // Return context with snapshot
      return { previousCalendar };
    },
    onSuccess: () => {
      toast.success('¡Cita reservada exitosamente! Recibirás un email de confirmación.');
      // Invalidate calendar, appointments and availability queries
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      queryClient.invalidateQueries({ queryKey: ['patient-availability-dashboard'] });
    },
    onError: (error: unknown, _variables, context) => {
      // Revert optimistic update on error
      if (context?.previousCalendar) {
        queryClient.setQueryData(['calendar'], context.previousCalendar);
      }
      const message = handleApiError(error, 'Error al reservar la cita');
      toast.error(message);
    },
  });

  // Doctor books for patient
  const doctorBookAppointment = useMutation({
    mutationFn: async (data: DoctorBookingFormData) => {
      const response = await apiClient.post('/appointments/doctor/appointments', data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success('Cita reservada para el paciente exitosamente');
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al reservar la cita para el paciente');
      toast.error(message);
    },
  });

  // Cancel appointment
  const cancelAppointment = useMutation({
    mutationFn: async (appointmentId: string) => {
      const response = await apiClient.delete(`/appointments/${appointmentId}`);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success('Cita cancelada exitosamente');
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al cancelar la cita');
      toast.error(message);
    },
  });

  // Reschedule appointment
  const rescheduleAppointment = useMutation({
    mutationFn: async ({ appointmentId, newSlotId }: { appointmentId: string; newSlotId: string }) => {                                                         
      const response = await apiClient.put(`/appointments/${appointmentId}/reschedule`, { newSlotId });                                                         
      return response.data.data;
    },
    onSuccess: () => {
      toast.success('Cita reprogramada exitosamente. Recibirás un email de confirmación.');                                                                     
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al reprogramar la cita');    
      toast.error(message);
    },
  });

  // Mark appointment as attended (Doctor only)
  const markAsAttended = useMutation({
    mutationFn: async (appointmentId: string) => {
      const response = await apiClient.patch(`/appointments/${appointmentId}/attend`);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success('Cita marcada como atendida exitosamente');
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: unknown) => {
      const message = handleApiError(error, 'Error al marcar la cita como atendida');
      toast.error(message);
    },
  });

  return {
    bookAppointment: bookAppointment.mutate,
    bookAppointmentAsync: bookAppointment.mutateAsync,
    isBooking: bookAppointment.isPending,

    doctorBookAppointment: doctorBookAppointment.mutate,
    doctorBookAppointmentAsync: doctorBookAppointment.mutateAsync,
    isDoctorBooking: doctorBookAppointment.isPending,

    cancelAppointment: cancelAppointment.mutate,
    cancelAppointmentAsync: cancelAppointment.mutateAsync,
    isCancelling: cancelAppointment.isPending,

    rescheduleAppointment: rescheduleAppointment.mutate,
    rescheduleAppointmentAsync: rescheduleAppointment.mutateAsync,
    isRescheduling: rescheduleAppointment.isPending,

    markAsAttended: markAsAttended.mutate,
    markAsAttendedAsync: markAsAttended.mutateAsync,
    isMarkingAttended: markAsAttended.isPending,
  };
}
