// hooks/useDoctors.ts

import { Doctor, CreateDoctorRequest, UpdateDoctorRequest } from "@/types/doctor";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";

const BASE_KEY = "doctors";

export const useDoctors = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  /* ----------- GET ALL ----------- */
  const doctorsQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<Doctor[]> => {
      const { data } = await apiClient.get("/admin/doctors");
      return data.data; // { statusCode, message, data: Doctor[] }
    },
    staleTime: 5 * 60 * 1000,
  });

  /* ----------- CREATE ------------ */
  const createDoctorMutation = useMutation({
    mutationFn: async (payload: CreateDoctorRequest): Promise<Doctor> => {
      const { data } = await apiClient.post('/admin/doctors', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BASE_KEY] });
      setTimeout(() => router.push('/admin/doctors'), 2000);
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
      setTimeout(() => router.push('/admin/doctors'), 2000);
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

  return {
    // Queries
    doctors: doctorsQuery.data ?? [],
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