// hooks/public/usePublicSpecialties.ts

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { Specialty } from "@/types/specialty";

const BASE_KEY = "public-specialties";

/**
 * Hook para obtener especialidades públicas (sin autenticación)
 * Usado en filtros de búsqueda de doctores
 */
export const usePublicSpecialties = () => {
  const specialtiesQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<Specialty[]> => {
      const { data } = await apiClient.get("/public/specialties");
      return data.data; // Array<Specialty>
    },
    staleTime: 10 * 60 * 1000, // 10 minutos (datos relativamente estáticos)
  });

  return {
    specialties: specialtiesQuery.data ?? [],
    isLoading: specialtiesQuery.isLoading,
    isError: specialtiesQuery.isError,
    error: specialtiesQuery.error,
  };
};
