import { useQuery } from "@tanstack/react-query";
import { doctorDashboardApi } from "@/lib/api/doctor-dashboard";

/**
 * Hook para obtener las estadísticas del dashboard del doctor
 */
export const useDoctorDashboardStats = () => {
  return useQuery({
    queryKey: ["doctor-dashboard-stats"],
    queryFn: () => doctorDashboardApi.getStats(),
    staleTime: 60000, // 1 minuto
    refetchInterval: 60000, // Refetch cada 1 minuto
  });
};

/**
 * Hook para obtener las citas de hoy del doctor
 */
export const useTodayAppointments = () => {
  return useQuery({
    queryKey: ["doctor-today-appointments"],
    queryFn: () => doctorDashboardApi.getTodayAppointments(),
    staleTime: 30000, // 30 segundos
    refetchInterval: 30000, // Refetch cada 30 segundos
  });
};

/**
 * Hook para obtener los pacientes recientes del doctor
 */
export const useRecentPatients = () => {
  return useQuery({
    queryKey: ["doctor-recent-patients"],
    queryFn: () => doctorDashboardApi.getRecentPatients(),
    staleTime: 300000, // 5 minutos
  });
};
