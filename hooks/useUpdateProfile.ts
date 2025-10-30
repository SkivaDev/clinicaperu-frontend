import { apiClient } from "@/lib/api";
import { UpdateProfileRequest, ProfileResponse } from "@/types/profile";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

/**
 * Hook para actualizar el perfil del usuario
 * Envía el profileImageKey (no la URL) al backend
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: UpdateProfileRequest) => {
      const { data: response } = await apiClient.put<ProfileResponse>(
        "/users/profile",
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      // Invalidar cache del perfil
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      
      // También invalidar el auth store si es necesario
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      
      toast.success("Perfil actualizado exitosamente");
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Error al actualizar el perfil";
      toast.error(message);
    },
  });

  return {
    updateProfile: mutation.mutate,
    updateProfileAsync: mutation.mutateAsync,
    isUpdating: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
  };
};
