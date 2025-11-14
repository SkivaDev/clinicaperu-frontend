// hooks/public/usePublicClinics.ts

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { Clinic } from "@/types/clinics/clinic";

const BASE_KEY = "public-clinics";

/**
 * Hook para obtener clínicas públicas (sin autenticación)
 * Usado en filtros de búsqueda de doctores
 */
export const usePublicClinics = () => {
  const clinicsQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<Clinic[]> => {
      const { data } = await apiClient.get("/public/clinics");
      return data.data; // Array<Clinic>
    },
    staleTime: 10 * 60 * 1000, // 10 minutos (datos relativamente estáticos)
  });

  return {
    clinics: clinicsQuery.data ?? [],
    isLoading: clinicsQuery.isLoading,
    isError: clinicsQuery.isError,
    error: clinicsQuery.error,
  };
};
