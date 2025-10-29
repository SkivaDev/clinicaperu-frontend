// hooks/public/usePublicDoctors.ts

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { PublicDoctor, PublicDoctorDetail, PublicDoctorsFilters } from "@/types/doctor";

const BASE_KEY = "public-doctors";

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PublicDoctorsResponse {
  doctors: PublicDoctor[];
  meta: PaginationMeta;
}

/* ----------- GET ALL PUBLIC DOCTORS ----------- */
export const usePublicDoctors = (filters?: PublicDoctorsFilters) => {
  const params = new URLSearchParams();

  if (filters?.search) params.append('search', filters.search);
  if (filters?.specialtyId) params.append('specialtyId', filters.specialtyId);
  if (filters?.clinicId) params.append('clinicId', filters.clinicId);
  if (filters?.page) params.append('page', filters.page.toString());
  if (filters?.limit) params.append('limit', filters.limit.toString());

  const queryString = params.toString();

  const publicDoctorsQuery = useQuery({
    queryKey: [BASE_KEY, filters],
    queryFn: async (): Promise<PublicDoctorsResponse> => {
      const url = queryString
        ? `/public/doctors?${queryString}`
        : '/public/doctors';

      const { data } = await apiClient.get(url);
      
      // Si el backend devuelve { doctors: [...], meta: {...} }
      if (data.data && typeof data.data === 'object' && 'doctors' in data.data) {
        return data.data as PublicDoctorsResponse;
      }
      
      // Si el backend devuelve directamente un array (fallback)
      return {
        doctors: Array.isArray(data.data) ? data.data : [],
        meta: {
          total: Array.isArray(data.data) ? data.data.length : 0,
          page: filters?.page || 1,
          limit: filters?.limit || 20,
          totalPages: 1,
        },
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  return {
    // Query
    doctors: publicDoctorsQuery.data?.doctors ?? [],
    meta: publicDoctorsQuery.data?.meta,
    isLoading: publicDoctorsQuery.isLoading,
    isError: publicDoctorsQuery.isError,
    error: publicDoctorsQuery.error,
  };
};

/* ----------- GET PUBLIC DOCTOR DETAIL ----------- */
export const usePublicDoctor = (id: string | undefined) => {
  return useQuery({
    queryKey: [BASE_KEY, id],
    queryFn: async (): Promise<PublicDoctorDetail> => {
      const { data } = await apiClient.get(`/public/doctors/${id}`);
      return data.data;
    },
    enabled: !!id, // Solo se ejecuta si hay un ID
    staleTime: 5 * 60 * 1000,
  });
};