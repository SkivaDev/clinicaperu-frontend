import { useQuery } from "@tanstack/react-query";
import { reportsApi, QueryReportsParams } from "@/lib/api/reports";
import { subMonths, format } from "date-fns";

// Default date range: last 30 days
const getDefaultDateRange = () => {
  const endDate = new Date();
  const startDate = subMonths(endDate, 1);

  return {
    startDate: format(startDate, "yyyy-MM-dd'T'00:00:00.000'Z'"),
    endDate: format(endDate, "yyyy-MM-dd'T'23:59:59.999'Z'"),
  };
};

export const useKPIs = (params?: Partial<QueryReportsParams>) => {
  const defaultRange = getDefaultDateRange();

  return useQuery({
    queryKey: ["reports", "kpis", params],
    queryFn: () =>
      reportsApi.getKPIs({
        ...defaultRange,
        ...params,
      } as QueryReportsParams),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    refetchOnWindowFocus: false,
  });
};

export const useRevenueChart = (
  params?: Partial<QueryReportsParams & { groupBy?: string }>
) => {
  const defaultRange = getDefaultDateRange();

  return useQuery({
    queryKey: ["reports", "revenue-chart", params],
    queryFn: () =>
      reportsApi.getRevenueChart({
        ...defaultRange,
        groupBy: "month",
        ...params,
      } as QueryReportsParams & { groupBy?: "day" | "week" | "month" }),
  });
};

export const useAppointmentStats = (params?: Partial<QueryReportsParams>) => {
  const defaultRange = getDefaultDateRange();

  return useQuery({
    queryKey: ["reports", "appointment-stats", params],
    queryFn: () =>
      reportsApi.getAppointmentStats({
        ...defaultRange,
        ...params,
      } as QueryReportsParams),
  });
};

export const useTopDoctors = (
  params?: Partial<QueryReportsParams & { limit?: number; sortBy?: string }>
) => {
  const defaultRange = getDefaultDateRange();

  return useQuery({
    queryKey: ["reports", "top-doctors", params],
    queryFn: () =>
      reportsApi.getTopDoctors({
        ...defaultRange,
        limit: 10,
        sortBy: "patients",
        ...params,
      } as QueryReportsParams & { limit?: number; sortBy?: "patients" | "revenue" | "rating" }),
  });
};

export const useRecentActivity = (params?: { limit?: number }) => {
  return useQuery({
    queryKey: ["reports", "recent-activity", params],
    queryFn: () =>
      reportsApi.getRecentActivity({
        limit: 10,
        ...params,
      }),
  });
};

export const useOperationalAnalytics = (
  params?: Partial<QueryReportsParams>
) => {
  const defaultRange = getDefaultDateRange();

  return useQuery({
    queryKey: ["reports", "operational", params],
    queryFn: () =>
      reportsApi.getOperationalAnalytics({
        ...defaultRange,
        ...params,
      } as QueryReportsParams),
  });
};

export const useFinancialAnalytics = (params?: Partial<QueryReportsParams>) => {
  const defaultRange = getDefaultDateRange();

  return useQuery({
    queryKey: ["reports", "financial", params],
    queryFn: () =>
      reportsApi.getFinancialAnalytics({
        ...defaultRange,
        ...params,
      } as QueryReportsParams),
  });
};

export const useMedicalAnalytics = (params?: Partial<QueryReportsParams>) => {
  const defaultRange = getDefaultDateRange();

  return useQuery({
    queryKey: ["reports", "medical", params],
    queryFn: () =>
      reportsApi.getMedicalAnalytics({
        ...defaultRange,
        ...params,
      } as QueryReportsParams),
  });
};

export const useFilterOptions = () => {
  return useQuery({
    queryKey: ["reports", "filter-options"],
    queryFn: () => reportsApi.getFilterOptions(),
  });
};
