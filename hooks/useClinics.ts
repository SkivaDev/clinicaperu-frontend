import {
  CanDeactivateResponse,
  Clinic,
  CreateClinicRequest,
  UpdateClinicRequest,
} from "@/types/clinics/clinic";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  stats: ClinicStats;
  meta?: ApiMeta;
  error?: string;
  timestamp: string;
}

export interface ApiMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ClinicStats {
  totalClinics: number;
  activeClinics: number;
  inactiveClinics: number;
  totalDoctors: number;
  totalRooms: number;
}

export enum ClinicSortBy {
  NAME = "name",
  CREATED_AT = "createdAt",
  UPDATED_AT = "updatedAt",
}

export interface ClinicsFilters {
  search?: string;
  ubigeoDept?: string;
  ubigeoProv?: string;
  ubigeoDist?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sortBy?: ClinicSortBy;
  sortOrder?: "asc" | "desc";
}

const DEFAULT_LIMIT = 10;

const BASE_KEY = "clinics";

export const useClinics = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const queryParams = useSearchParams();

  /* ----------- GET ALL ----------- */
  const clinicsQuery = useQuery({
    queryKey: [BASE_KEY, Object.fromEntries(queryParams.entries())],
    queryFn: async (): Promise<ApiResponse<Clinic[]>> => {
      const url = queryParams.toString()
        ? `/admin/clinics?${queryParams.toString()}`
        : "/admin/clinics";
      const response = await apiClient.get(url);
      return response.data; // { statusCode, message, data: Clinic[], stats: ClinicStats, meta: ApiMeta }
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- CREATE ------------ */
  const createClinicMutation = useMutation({
    mutationFn: async (payload: CreateClinicRequest): Promise<Clinic> => {
      const { data } = await apiClient.post("/admin/clinics", payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      setTimeout(() => router.push("/admin/clinics"), 2000);
    },
  });

  /* ----------- UPDATE ------------ */
  const updateClinicMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateClinicRequest;
    }): Promise<Clinic> => {
      const res = await apiClient.patch(`/admin/clinics/${id}`, data);
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, id] });
      setTimeout(() => router.push("/admin/clinics"), 2000);
    },
  });

  /* ----------- DEACTIVATE ------------ */
  const deactivateClinicMutation = useMutation({
    mutationFn: async (id: string): Promise<ApiResponse<{ message: string }>> => {
      const response = await apiClient.patch(`/admin/clinics/${id}/deactivate`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      toast.success(data.message || "Clínica desactivada exitosamente");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Error al desactivar la clínica";
      toast.error(message);
    },
  });

  return {
    // Queries
    clinics: clinicsQuery.data?.data ?? [],
    stats: clinicsQuery.data?.stats,
    meta: clinicsQuery.data?.meta,
    isLoading: clinicsQuery.isLoading,
    isError: clinicsQuery.isError,
    error: clinicsQuery.error,

    // Mutations
    createClinic: createClinicMutation.mutate,
    updateClinic: updateClinicMutation.mutate,
    deactivateClinic: deactivateClinicMutation.mutate,

    // Loading states
    isCreating: createClinicMutation.isPending,
    isUpdating: updateClinicMutation.isPending,
    isDeactivating: deactivateClinicMutation.isPending,

    // Success states
    isCreated: createClinicMutation.isSuccess,
    isUpdated: updateClinicMutation.isSuccess,
    isDeactivated: deactivateClinicMutation.isSuccess,

    // Errors
    createError: createClinicMutation.error,
    updateError: updateClinicMutation.error,
    deactivateError: deactivateClinicMutation.error,
  };
};


export interface ClinicQueryResult {
  clinic: Clinic;
  stats: {
    activeDoctors: number;
    activeRooms: number;
    totalActiveAppointments: number;
  };
};

export const useClinic = (id: string | undefined) => {
  return useQuery({
    queryKey: [BASE_KEY, id],
    queryFn: async (): Promise<ClinicQueryResult> => {
      const response = await apiClient.get(`/admin/clinics/${id}`);
      return {
        clinic: response.data.data,   // la clínica
        stats: response.data.stats, // estadísticas
      };
    },
    enabled: !!id, // Solo se ejecuta si hay un ID
    staleTime: 5 * 60 * 1000,
  });
};

interface UseCanDeactivateClinicOptions {
  enabled?: boolean;
}

export const useCanDeactivateClinic = (
  id: string | undefined,
  options?: UseCanDeactivateClinicOptions,
) => {
  return useQuery({
    queryKey: [BASE_KEY, id ?? "unknown", "can-deactivate"],
    queryFn: async (): Promise<CanDeactivateResponse> => {
      if (!id) {
        throw new Error("No se pudo determinar la clínica para validar la desactivación.");
      }
      const response = await apiClient.get(
        `/admin/clinics/${id}/can-deactivate`
      );
      return response.data.data;
    },
    enabled: options?.enabled ?? Boolean(id),
    staleTime: 1 * 60 * 1000,
    retry: false,
  });
};
