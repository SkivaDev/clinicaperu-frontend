import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { 
  DoctorStatistics, 
  DateRange, 
  StatisticsQueryParams,
  BackendStatisticsResponse,
  UpcomingAppointment
} from "@/types/statistics";
import { format, parseISO } from "date-fns";

const BASE_KEY = "doctor-statistics";

// Adaptador para transformar la respuesta del backend al formato del frontend
function adaptBackendResponse(backendData: BackendStatisticsResponse): DoctorStatistics {
  // Transformar upcoming appointments
  const upcomingAppointments: UpcomingAppointment[] = backendData.general.upcomingAppointments.map(apt => {
    const startDate = parseISO(apt.startAt);
    return {
      id: apt.id,
      patientName: apt.patientName,
      date: apt.startAt,
      time: format(startDate, "HH:mm"),
      reason: apt.reason,
    };
  });

  return {
    thisMonth: {
      attended: backendData.currentMonth.totalAttended,
      cancelled: backendData.currentMonth.totalCancelled,
      noShows: backendData.currentMonth.totalNoShows,
      occupationRate: backendData.currentMonth.occupancyRate,
      estimatedRevenue: backendData.currentMonth.estimatedRevenue,
    },
    lastSixMonths: {
      attendedByMonth: backendData.historical.attendedByMonth,
      noShowRateByMonth: backendData.historical.noShowRateByMonth,
    },
    general: {
      totalUniquePatients: backendData.general.totalUniquePatientsAttended,
      averageRating: backendData.general.averageRating,
      upcomingAppointments,
    },
  };
}

export function useDoctorStatistics(params?: StatisticsQueryParams) {
  const query = useQuery({
    queryKey: [BASE_KEY, params?.dateRange],
    queryFn: async (): Promise<DoctorStatistics> => {
      const queryParams: Record<string, string> = {};
      
      if (params?.dateRange) {
        queryParams.dateRange = params.dateRange;
      }
      
      const { data } = await apiClient.get("/doctors/statistics", {
        params: queryParams,
      });
      
      // Transformar la respuesta del backend al formato esperado
      const backendData = data.data as BackendStatisticsResponse;
      return adaptBackendResponse(backendData);
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchInterval: 5 * 60 * 1000, // Auto-refresh cada 5 minutos
    refetchIntervalInBackground: false,
  });

  return {
    statistics: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
