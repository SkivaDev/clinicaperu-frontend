import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

interface BookingFormData {
  slotId: string;
  reason: string;
  notes?: string;
}

interface DoctorBookingFormData extends BookingFormData {
  patientId: string;
}

export function useAppointmentMutations() {
  const queryClient = useQueryClient();

  // Patient books appointment
  const bookAppointment = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const response = await apiClient.post('/appointments', data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success('Cita reservada exitosamente');
      // Invalidate calendar and appointments queries
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al reservar la cita';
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
      toast.success('Cita reservada para el paciente');
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al reservar la cita';
      toast.error(message);
    },
  });

  // Cancel appointment
  const cancelAppointment = useMutation({
    mutationFn: async (appointmentId: string) => {
      const response = await apiClient.patch(`/appointments/${appointmentId}/cancel`);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success('Cita cancelada exitosamente');
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al cancelar la cita';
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
  };
}
