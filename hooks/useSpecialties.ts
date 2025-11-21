import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { useRouter } from "next/navigation";
import {
  CanDeactivateResponse,
  CreateSpecialtyRequest,
  Specialty,
  UpdateSpecialtyRequest,
} from "@/types/specialty";
import { toast } from "sonner";

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  stats?: SpecialtyStats;
  meta?: ApiMeta;
  error?: string;
  timestamp?: string;
}

export interface ApiMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface SpecialtyStats {
  totalSpecialties: number;
  activeSpecialties: number;
  inactiveSpecialties: number;
  totalDoctors: number;
  activeDoctors: number;
}

export interface SpecialtiesFilters {
  search?: string;
  isActive?: boolean;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const useSpecialties = (filters?: SpecialtiesFilters) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  // GET ALL SPECIALTIES
  const specialtiesQuery = useQuery({
    queryKey: ["specialties", filters],
    queryFn: async (): Promise<ApiResponse<Specialty[]>> => {
      const params = new URLSearchParams();
      
      if (filters?.search) params.set('search', filters.search);
      if (typeof filters?.isActive === 'boolean') params.set('isActive', String(filters.isActive));
      if (filters?.sortBy) params.set('sortBy', filters.sortBy);
      if (filters?.sortOrder) params.set('sortOrder', filters.sortOrder);
      if (filters?.page) params.set('page', String(filters.page));
      if (filters?.limit) params.set('limit', String(filters.limit));
      
      const queryString = params.toString();
      const url = queryString ? `/admin/specialties?${queryString}` : '/admin/specialties';
      
      const response = await apiClient.get(url);
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // UPDATE SPECIALTY
  const updateSpecialtyMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateSpecialtyRequest;
    }): Promise<ApiResponse<Specialty>> => {
      const response = await apiClient.patch(`/admin/specialties/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidar cache específico y general
      queryClient.invalidateQueries({
        queryKey: ["specialties", variables.id],
      });
      queryClient.invalidateQueries({ queryKey: ["specialties"] });
      router.push("/admin/specialties");
    },
  });

  // CREATE SPECIALTY
  const createSpecialtyMutation = useMutation({
    mutationFn: async (
      data: CreateSpecialtyRequest
    ): Promise<ApiResponse<Specialty>> => {
      const response = await apiClient.post("/admin/specialties", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidar cache para refrescar la lista
      queryClient.invalidateQueries({ queryKey: ["specialties"] });
      router.push("/admin/specialties");
    },
  });

  // DELETE SPECIALTY
  const deleteSpecialtyMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/admin/specialties/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["specialties"] });
      router.push("/admin/specialties");
    },
  });

// DEACTIVATE SPECIALTY
const deactivateSpecialtyMutation = useMutation({
  mutationFn: async (
    id: string | undefined
  ): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.patch(
      `/admin/specialties/${id}/deactivate`
    );
    return response.data;
  },

  onSuccess: (data) => {
    queryClient.invalidateQueries({ queryKey: ["specialties"] });
    toast.success(data.message || "Especialidad desactivada exitosamente");
  },

  onError: (error: any) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      "Error al desactivar la especialidad";

    toast.error(message);
  },
});

  return {
    // Queries
    specialties: specialtiesQuery.data?.data ?? [],
    meta: specialtiesQuery.data?.meta,
    stats: specialtiesQuery.data?.stats,
    isLoading: specialtiesQuery.isLoading,
    isError: specialtiesQuery.isError,
    error: specialtiesQuery.error,

    // Mutations
    createSpecialty: createSpecialtyMutation.mutate,
    updateSpecialty: updateSpecialtyMutation.mutate,
    deleteSpecialty: deleteSpecialtyMutation.mutate,

    // Loading states
    isCreating: createSpecialtyMutation.isPending,
    isUpdating: updateSpecialtyMutation.isPending,
    isDeleting: deleteSpecialtyMutation.isPending,

    // Success states
    isCreated: createSpecialtyMutation.isSuccess,
    isUpdated: updateSpecialtyMutation.isSuccess,
    isDeleted: deleteSpecialtyMutation.isSuccess,

    // Errors
    createError: createSpecialtyMutation.error,
    updateError: updateSpecialtyMutation.error,
    deleteError: deleteSpecialtyMutation.error,

    deactivateSpecialty: deactivateSpecialtyMutation.mutate,
    isDeactivating: deactivateSpecialtyMutation.isPending,
    deactivateError: deactivateSpecialtyMutation.error,
    deactivateSuccess: deactivateSpecialtyMutation.isSuccess,
  };
};

// HOOK SEPARADO para obtener una especialidad por ID
export const useSpecialty = (id: string | undefined) => {
  return useQuery({
    queryKey: ["specialties", id],
    queryFn: async (): Promise<Specialty> => {
      const response = await apiClient.get(`/admin/specialties/${id}`);
      return response.data.data;
    },
    enabled: !!id, // Solo se ejecuta si hay un ID
    staleTime: 5 * 60 * 1000,
  });
};

// 🆕 NUEVO HOOK para verificar si se puede desactivar
export const useCanDeactivate = (id: string | undefined) => {
  return useQuery({
    queryKey: ["specialties", id, "can-deactivate"],
    queryFn: async (): Promise<CanDeactivateResponse> => {
      const response = await apiClient.get(
        `/admin/specialties/${id}/can-deactivate`
      );

      console.log("Can deactivate response:", response.data.data);
      return response.data.data;
    },
    enabled: !!id,
    staleTime: 1 * 60 * 1000, // 1 minuto (más fresco que otros datos)
  });
};
