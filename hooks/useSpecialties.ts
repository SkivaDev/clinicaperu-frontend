import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { useRouter } from "next/navigation";
import { CreateSpecialtyRequest, Specialty, UpdateSpecialtyRequest } from "@/types/specialty";



export const useSpecialties = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  // GET ALL SPECIALTIES
  const specialtiesQuery = useQuery({
    queryKey: ["specialties"],
    queryFn: async (): Promise<Specialty[]> => {
      const response = await apiClient.get("/admin/specialties");
      return response.data.data;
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
    }): Promise<Specialty> => {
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
    mutationFn: async (data: CreateSpecialtyRequest): Promise<Specialty> => {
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

  return {
    // Queries
    specialties: specialtiesQuery.data ?? [],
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
  };
};

// HOOK SEPARADO para obtener una especialidad por ID
export const useSpecialty = (id: string | undefined) => {
    return useQuery({
      queryKey: ['specialties', id],
      queryFn: async (): Promise<Specialty> => {
        const response = await apiClient.get(`/admin/specialties/${id}`);
        return response.data.data;
      },
      enabled: !!id, // Solo se ejecuta si hay un ID
      staleTime: 5 * 60 * 1000,
    });
  };
