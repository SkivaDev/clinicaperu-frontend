import { apiClient } from "@/lib/api";
import { ChangePasswordRequest, ChangePasswordResponse } from "@/types/profile";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

/**
 * Hook para cambiar la contraseña del usuario
 * Hace logout automático después de cambiar la contraseña
 */
export const useChangePassword = () => {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: async (data: ChangePasswordRequest) => {
      const { data: response } = await apiClient.put<ChangePasswordResponse>(
        "/users/password",
        data
      );
      return response;
    },
    onSuccess: () => {
      toast.success("Contraseña actualizada exitosamente. Redirigiendo al login...");
      
      // Limpiar storage y cookies
      localStorage.removeItem('auth-storage');
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;";
      
      // Redirigir al login después de 2 segundos
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Error al cambiar la contraseña";
      toast.error(message);
    },
  });

  return {
    changePassword: mutation.mutate,
    changePasswordAsync: mutation.mutateAsync,
    isChanging: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
  };
};
