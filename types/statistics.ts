export interface MonthlyData {
  month: string;
  count: number;
}

export interface MonthlyNoShowRate {
  month: string;
  rate: number;
}

export interface UpcomingAppointment {
  id: string;
  patientName: string;
  date: string;
  time: string;
  reason: string | null;
}

export interface DoctorStatistics {
  // Este mes
  thisMonth: {
    attended: number;
    cancelled: number;
    noShows: number;
    occupationRate: number;
    estimatedRevenue: number;
  };
  
  // Últimos 6 meses
  lastSixMonths: {
    attendedByMonth: MonthlyData[];
    noShowRateByMonth: MonthlyNoShowRate[];
  };
  
  // Generales
  general: {
    totalUniquePatients: number;
    averageRating: number;
    upcomingAppointments: UpcomingAppointment[];
  };
}

export type DateRange = 'THIS_MONTH' | 'LAST_3_MONTHS' | 'LAST_6_MONTHS';

export interface StatisticsQueryParams {
  dateRange?: DateRange;
}

// Backend response types
export interface BackendUpcomingAppointment {
  id: string;
  startAt: string;
  endAt: string;
  patientName: string;
  reason: string | null;
}

export interface BackendStatisticsResponse {
  currentMonth: {
    totalAttended: number;
    totalCancelled: number;
    totalNoShows: number;
    occupancyRate: number;
    estimatedRevenue: number;
    variationVsPreviousMonth: number;
  };
  historical: {
    attendedByMonth: MonthlyData[];
    noShowRateByMonth: MonthlyNoShowRate[];
  };
  general: {
    totalUniquePatientsAttended: number;
    averageRating: number;
    upcomingAppointments: BackendUpcomingAppointment[];
  };
  generatedAt: string;
}
