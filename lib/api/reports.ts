import { apiClient } from "@/lib/api";

export interface QueryReportsParams {
  startDate: string;
  endDate: string;
  doctorId?: string;
  specialtyId?: string;
  clinicId?: string;
  status?: string;
  paymentMethod?: string;
}

export interface KPIMetric {
  value: number;
  growth: number;
  isPositive: boolean;
  description?: string;
}

export interface KPIResponse {
  totalRevenue: KPIMetric;
  totalAppointments: KPIMetric;
  occupancyRate: KPIMetric;
  newPatients: KPIMetric;
  avgWaitTime: KPIMetric;
  cancellationRate: KPIMetric;
  retentionRate: KPIMetric;
  activePatients: KPIMetric;
}

export interface RevenueChartData {
  name: string;
  total: number;
  [key: string]: string | number;
}

export interface AppointmentStatsData {
  name: string;
  value: number;
  color: string;
  [key: string]: string | number; // Index signature for Recharts compatibility
}

export interface TopDoctor {
  id: string;
  name: string;
  specialty: string;
  patientsCount: number;
  rating: number;
  profileImage?: string;
  initials: string;
}

export interface Activity {
  user: string;
  action: string;
  target?: string;
  timestamp: Date;
  avatar?: string;
  initials: string;
}

export interface HeatmapData {
  hour: string;
  mon: number;
  tue: number;
  wed: number;
  thu: number;
  fri: number;
  sat: number;
  [key: string]: string | number;
}

export interface FunnelData {
  stage: string;
  count: number;
  fill: string;
  [key: string]: string | number;
}

export interface CancellationTrend {
  day: string;
  count: number;
  [key: string]: string | number;
}

export interface PaymentMethodData {
  name: string;
  value: number;
  amount: number;
  color: string;
  [key: string]: string | number;
}

export interface RevenueBySpecialty {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface ProjectionData {
  month: string;
  actual: number | null;
  projected: number;
  [key: string]: string | number | null;
}

export interface DiagnosisData {
  name: string;
  count: number;
  [key: string]: string | number;
}

export interface ConsultationTypeData {
  subject: string;
  A: number;
  fullMark: number;
  [key: string]: string | number;
}

export interface FilterOption {
  id: string;
  name: string;
}

export interface FilterOptions {
  doctors: FilterOption[];
  specialties: FilterOption[];
  appointmentStatuses: string[];
  paymentMethods: string[];
}

export const reportsApi = {
  // Get all KPIs
  getKPIs: async (params: QueryReportsParams): Promise<KPIResponse> => {
    const response = await apiClient.get("/reports/kpis", { params });
    return response.data;
  },

  // Get revenue chart
  getRevenueChart: async (
    params: QueryReportsParams & { groupBy?: "day" | "week" | "month" }
  ): Promise<{ data: RevenueChartData[] }> => {
    const response = await apiClient.get("/reports/revenue/chart", { params });
    return response.data;
  },

  // Get appointment stats
  getAppointmentStats: async (
    params: QueryReportsParams
  ): Promise<{ data: AppointmentStatsData[]; total: number }> => {
    const response = await apiClient.get("/reports/appointments/stats", {
      params,
    });
    return response.data;
  },

  // Get top doctors
  getTopDoctors: async (
    params: QueryReportsParams & {
      limit?: number;
      sortBy?: "patients" | "revenue" | "rating";
    }
  ): Promise<{ doctors: TopDoctor[] }> => {
    const response = await apiClient.get("/reports/doctors/top", { params });
    return response.data;
  },

  // Get recent activity
  getRecentActivity: async (params: {
    limit?: number;
  }): Promise<{ activities: Activity[] }> => {
    const response = await apiClient.get("/reports/activity/recent", {
      params,
    });
    return response.data;
  },

  // Get operational analytics
  getOperationalAnalytics: async (
    params: QueryReportsParams
  ): Promise<{
    heatmap: HeatmapData[];
    funnel: FunnelData[];
    cancellations: CancellationTrend[];
  }> => {
    const response = await apiClient.get("/reports/operational", { params });
    return response.data;
  },

  // Get financial analytics
  getFinancialAnalytics: async (
    params: QueryReportsParams
  ): Promise<{
    paymentMethods: PaymentMethodData[];
    revenueBySpecialty: RevenueBySpecialty[];
    topDoctorsByRevenue: { name: string; value: number }[];
    projection: ProjectionData[];
  }> => {
    const response = await apiClient.get("/reports/financial", { params });
    return response.data;
  },

  // Get medical analytics
  getMedicalAnalytics: async (
    params: QueryReportsParams
  ): Promise<{
    topDiagnoses: DiagnosisData[];
    consultationTypes: ConsultationTypeData[];
    appointmentsBySpecialty: { name: string; count: number }[];
  }> => {
    const response = await apiClient.get("/reports/medical", { params });
    return response.data;
  },

  // Get filter options
  getFilterOptions: async (): Promise<FilterOptions> => {
    const response = await apiClient.get("/reports/filters/options");
    return response.data;
  },

  // Export reports
  exportReports: async (
    params: QueryReportsParams & { format?: "csv" | "excel" }
  ): Promise<Blob> => {
    const response = await apiClient.get("/reports/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },
};
