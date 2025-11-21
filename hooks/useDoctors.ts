// hooks/useDoctors.ts

import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/api";
import {
  Doctor,
  CreateDoctorRequest,
  UpdateDoctorRequest,
  CanDeactivateDoctorResponse,
} from "@/types/doctor";

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  stats: DoctorStats;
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

export interface DoctorStats {
  totalDoctors: number;
  activeDoctors: number;
  inactiveDoctors: number;
  totalPatients: number;
  totalAppointments: number;
}

const BASE_KEY = "doctors";

export interface DoctorsFilters {
  search?: string;
  specialtyId?: string;
  clinicId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sortBy?: "firstName" | "lastName" | "cmp" | "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
}

const DEFAULT_LIMIT = 10;

export interface UseDoctorsOptions {
  syncUrl?: boolean;
}

export const useDoctors = (options?: UseDoctorsOptions) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const syncUrl = options?.syncUrl ?? false;

  const [filters, setFilters] = useState<DoctorsFilters>(() => {
    if (!syncUrl) {
      return {
        page: 1,
        limit: DEFAULT_LIMIT,
        sortBy: "lastName",
        sortOrder: "asc",
      };
    }

    return {
      search: searchParams.get("search") || undefined,
      specialtyId: searchParams.get("specialtyId") || undefined,
      clinicId: searchParams.get("clinicId") || undefined,
      isActive:
        searchParams.get("isActive") !== null
          ? searchParams.get("isActive") === "true"
          : undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: searchParams.get("limit")
        ? Number(searchParams.get("limit"))
        : DEFAULT_LIMIT,
      sortBy:
        (searchParams.get("sortBy") as DoctorsFilters["sortBy"]) || "lastName",
      sortOrder:
        (searchParams.get("sortOrder") as DoctorsFilters["sortOrder"]) || "asc",
    };
  });

  const queryParams = useMemo(() => {
    const params = new URLSearchParams();

    if (filters.search) params.set("search", filters.search);
    if (filters.specialtyId) params.set("specialtyId", filters.specialtyId);
    if (filters.clinicId) params.set("clinicId", filters.clinicId);
    if (typeof filters.isActive === "boolean")
      params.set("isActive", String(filters.isActive));
    if (filters.page) params.set("page", String(filters.page));
    if (filters.limit) params.set("limit", String(filters.limit));
    if (filters.sortBy) params.set("sortBy", filters.sortBy);
    if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);

    return params;
  }, [filters]);

  const queryString = useMemo(() => queryParams.toString(), [queryParams]);

  useEffect(() => {
    if (!syncUrl) return;

    const currentQuery = searchParams.toString();

    if (queryString !== currentQuery) {
      router.replace(
        queryString ? `/admin/doctors?${queryString}` : "/admin/doctors",
        {
          scroll: false,
        }
      );
    }
  }, [syncUrl, queryString, router, searchParams]);

  /* ----------- GET ALL ----------- */
  const doctorsQuery = useQuery({
    queryKey: [BASE_KEY, Object.fromEntries(queryParams.entries())],
    queryFn: async (): Promise<ApiResponse<Doctor[]>> => {
      const url = queryParams.toString()
        ? `/admin/doctors?${queryParams.toString()}`
        : "/admin/doctors";

      const response = await apiClient.get(url);
      return response.data; // { statusCode, message, data: Doctor[] }
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- CREATE ------------ */
  const createDoctorMutation = useMutation({
    mutationFn: async (payload: CreateDoctorRequest): Promise<Doctor> => {
      const { data } = await apiClient.post("/admin/doctors", payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      setTimeout(() => router.push("/admin/doctors"), 2000);
    },
  });

  /* ----------- UPDATE ------------ */
  const updateDoctorMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateDoctorRequest;
    }): Promise<Doctor> => {
      const res = await apiClient.patch(`/admin/doctors/${id}`, data);
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, id] });
      setTimeout(() => router.push("/admin/doctors"), 2000);
    },
  });

  /* ----------- DELETE ------------ */
  const deleteDoctorMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/admin/doctors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
    },
  });

  /* ----------- DEACTIVATE ----------- */
  const deactivateDoctorMutation = useMutation({
    mutationFn: async (id: string): Promise<ApiResponse<Doctor>> => {
      const response = await apiClient.patch(`/admin/doctors/${id}/deactivate`);
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      queryClient.invalidateQueries({ queryKey: [BASE_KEY, id] });
    },
  });

  const updateFilters = useCallback(
    (
      updater:
        | Partial<DoctorsFilters>
        | ((prev: DoctorsFilters) => DoctorsFilters)
    ) => {
      setFilters((prev) => {
        const next =
          typeof updater === "function"
            ? updater(prev)
            : { ...prev, ...updater };

        const isEqual = Object.entries(next).every(
          ([key, value]) => prev[key as keyof DoctorsFilters] === value
        );

        return isEqual ? prev : next;
      });
    },
    []
  );

  const resetFilters = useCallback(() => {
    updateFilters({
      search: undefined,
      specialtyId: undefined,
      clinicId: undefined,
      isActive: undefined,
      page: 1,
      limit: DEFAULT_LIMIT,
      sortBy: "lastName",
      sortOrder: "asc",
    });
  }, [updateFilters]);

  return {
    // Queries
    doctors: doctorsQuery.data?.data ?? [],
    stats: doctorsQuery.data?.stats,
    meta: doctorsQuery.data?.meta,
    isLoading: doctorsQuery.isLoading,
    isError: doctorsQuery.isError,
    error: doctorsQuery.error,

    // Mutations
    createDoctor: createDoctorMutation.mutate,
    updateDoctor: updateDoctorMutation.mutate,
    deleteDoctor: deleteDoctorMutation.mutate,

    // Loading states
    isCreating: createDoctorMutation.isPending,
    isUpdating: updateDoctorMutation.isPending,
    isDeleting: deleteDoctorMutation.isPending,

    // Success states
    isCreated: createDoctorMutation.isSuccess,
    isUpdated: updateDoctorMutation.isSuccess,
    isDeleted: deleteDoctorMutation.isSuccess,

    // Errors
    createError: createDoctorMutation.error,
    updateError: updateDoctorMutation.error,
    deleteError: deleteDoctorMutation.error,

    deactivateDoctor: deactivateDoctorMutation.mutate,
    deactivateDoctorAsync: deactivateDoctorMutation.mutateAsync,
    isDeactivating: deactivateDoctorMutation.isPending,
    deactivateError: deactivateDoctorMutation.error,
    deactivateSuccess: deactivateDoctorMutation.isSuccess,

    // Filters
    filters,
    updateFilters,
    resetFilters,
  };
};

export const useDoctor = (id: string | undefined) => {
  return useQuery({
    queryKey: [BASE_KEY, id],
    queryFn: async (): Promise<Doctor> => {
      const response = await apiClient.get(`/admin/doctors/${id}`);
      return response.data.data;
    },
    enabled: !!id, // Solo se ejecuta si hay un ID
    staleTime: 5 * 60 * 1000,
  });
};

interface UseDoctorCanDeactivateOptions {
  enabled?: boolean;
}

export const useDoctorCanDeactivate = (
  id: string | undefined,
  options?: UseDoctorCanDeactivateOptions
) => {
  return useQuery({
    queryKey: [BASE_KEY, id ?? "unknown", "can-deactivate"],
    queryFn: async (): Promise<CanDeactivateDoctorResponse> => {
      if (!id) {
        throw new Error(
          "No se pudo determinar el doctor para validar la desactivación."
        );
      }

      const response = await apiClient.get(
        `/admin/doctors/${id}/can-deactivate`
      );
      return response.data.data;
    },
    enabled: Boolean(options?.enabled && id),
    staleTime: 60 * 1000,
    retry: false,
  });
};
