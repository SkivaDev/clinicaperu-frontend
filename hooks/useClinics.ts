import { Clinic, CreateClinicRequest, UpdateClinicRequest } from "@/types/clinic";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";

const BASE_KEY = "clinics";

export const useClinics = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  /* ----------- GET ALL ----------- */
  const clinicsQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<Clinic[]> => {
      const { data } = await apiClient.get("/admin/clinics");
      return data.data; // { statusCode, message, data: Clinic[] }
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- CREATE ------------ */
  const createClinicMutation = useMutation({
    mutationFn: async (payload: CreateClinicRequest): Promise<Clinic> => {
      const { data } = await apiClient.post('/admin/clinics', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      setTimeout(() => router.push('/admin/clinics'), 2000);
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
      setTimeout(() => router.push('/admin/clinics'), 2000);
    },
  });

  /* ----------- DELETE ------------ */
  const deleteClinicMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await apiClient.delete(`/admin/clinics/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
    },
  });

  return {
    // Queries
    clinics: clinicsQuery.data ?? [],
    isLoading: clinicsQuery.isLoading,
    isError: clinicsQuery.isError,
    error: clinicsQuery.error,

    // Mutations
    createClinic: createClinicMutation.mutate,
    updateClinic: updateClinicMutation.mutate,
    deleteClinic: deleteClinicMutation.mutate,

    // Loading states
    isCreating: createClinicMutation.isPending,
    isUpdating: updateClinicMutation.isPending,
    isDeleting: deleteClinicMutation.isPending,

    // Success states
    isCreated: createClinicMutation.isSuccess,
    isUpdated: updateClinicMutation.isSuccess,
    isDeleted: deleteClinicMutation.isSuccess,

    // Errors
    createError: createClinicMutation.error,
    updateError: updateClinicMutation.error,
    deleteError: deleteClinicMutation.error,
  };
};

export const useClinic = (id: string | undefined) => {
    return useQuery({
      queryKey: [BASE_KEY, id],
      queryFn: async (): Promise<Clinic> => {
        const response = await apiClient.get(`/admin/clinics/${id}`);
        return response.data.data;
      },
      enabled: !!id, // Solo se ejecuta si hay un ID
      staleTime: 5 * 60 * 1000,
    });
  };

