import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { User } from "@/types/auth";

const BASE_KEY = "users";

interface SearchParams {
  q: string;
  role?: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  limit?: number;
}

export const useUserSearch = ({ q, role = 'PATIENT', limit = 20 }: SearchParams) => {
  const searchQuery = useQuery({
    queryKey: [BASE_KEY, 'search', q, role, limit],
    queryFn: async (): Promise<User[]> => {
      if (!q || q.length < 3) {
        return [];
      }

      const params = new URLSearchParams();
      params.append('q', q);
      params.append('role', role);
      params.append('limit', limit.toString());
      
      const { data } = await apiClient.get(`/users/search?${params.toString()}`);
      return data.data;
    },
    enabled: q.length >= 3, // Solo buscar si hay al menos 3 caracteres
    staleTime: 30 * 1000, // Cache por 30 segundos
  });

  return {
    users: searchQuery.data ?? [],
    isSearching: searchQuery.isLoading,
    isError: searchQuery.isError,
    error: searchQuery.error,
    refetch: searchQuery.refetch,
  };
};
