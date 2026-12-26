// hooks/public/usePatientAvailability.ts

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { AvailabilityDashboard, AvailabilityFilters } from "@/types/availability";

const BASE_KEY = "patient-availability-dashboard";

/**
 * Hook para obtener el dashboard de disponibilidad del paciente
 * Reemplaza los 3 hooks separados (usePublicSpecialties, usePublicDoctors, useCalendar)
 * 
 * Backend: GET /public/availability/dashboard
 * - Cache: 60 segundos
 * - Queries paralelas optimizadas
 * - Datos consolidados listos para renderizar
 * 
 * Modo Dashboard General (sin doctorId):
 * - Retorna specialties, doctors, stats
 * 
 * Modo Calendario (con doctorId):
 * - Retorna doctor, slots (TODOS en el rango), dateRange
 */
export const usePatientAvailability = (filters?: AvailabilityFilters) => {
  const params = new URLSearchParams();

  // Filtros dashboard general
  if (filters?.specialtyId) params.append('specialtyId', filters.specialtyId);
  if (filters?.clinicId) params.append('clinicId', filters.clinicId);
  if (filters?.startDate) params.append('startDate', filters.startDate);
  
  // Filtros modo calendario
  if (filters?.doctorId) params.append('doctorId', filters.doctorId);
  if (filters?.view) params.append('view', filters.view);

  const queryString = params.toString();

  const availabilityQuery = useQuery({
    queryKey: [BASE_KEY, filters],
    queryFn: async (): Promise<AvailabilityDashboard> => {
      const url = queryString
        ? `/public/availability/dashboard?${queryString}`
        : '/public/availability/dashboard';

      const { data } = await apiClient.get(url);
      return data.data as AvailabilityDashboard;
    },
    staleTime: 60 * 1000, // 1 minuto (sincronizado con cache del backend)
    // Al cambiar de mes en el calendario de un mismo doctor no se vuelve al
    // estado de carga, que desmontaba el calendario y lo regresaba a hoy
    placeholderData: (previousData, previousQuery) => {
      const previous = previousQuery?.queryKey[1] as AvailabilityFilters | undefined;
      return filters?.doctorId && previous?.doctorId === filters.doctorId
        ? previousData
        : undefined;
    },
    refetchOnWindowFocus: true, // Refetch cuando el usuario vuelve a la ventana
  });

  return {
    // Datos dashboard general
    dashboard: availabilityQuery.data,
    specialties: availabilityQuery.data?.specialties ?? [],
    doctors: availabilityQuery.data?.doctors ?? [],
    stats: availabilityQuery.data?.stats,
    
    // Datos modo calendario
    doctor: availabilityQuery.data?.doctor,
    slots: availabilityQuery.data?.slots ?? [],
    dateRange: availabilityQuery.data?.dateRange,
    
    // Estados
    isLoading: availabilityQuery.isLoading,
    isFetching: availabilityQuery.isFetching,
    isError: availabilityQuery.isError,
    error: availabilityQuery.error,
    
    // Funciones
    refetch: availabilityQuery.refetch,
  };
};
