import { apiClient } from "@/lib/api";
import { UserProfile, DoctorProfile, ProfileResponse } from "@/types/profile";
import { useQuery } from "@tanstack/react-query";

const BASE_KEY = "profile";

/**
 * Hook para obtener el perfil del usuario autenticado
 * Retorna datos según el rol (Patient o Doctor)
 * El campo profileImage contiene una URL prefirmada temporal de S3
 */
export const useProfile = () => {
  const profileQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<UserProfile | DoctorProfile> => {
      const { data } = await apiClient.get<ProfileResponse>("/users/profile");
      return data.data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutos (la URL prefirmada expira en 5 min)
    retry: 2,
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    isError: profileQuery.isError,
    error: profileQuery.error,
    refetch: profileQuery.refetch,
  };
};
