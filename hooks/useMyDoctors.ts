import { apiClient } from "@/lib/api";
import { MyDoctor } from "@/types/doctor";
import { useQuery } from "@tanstack/react-query";

const BASE_KEY = "my-doctors";

interface MyDoctorsResponse {
  statusCode: number;
  message: string;
  data: MyDoctor[];
}

/**
 * Hook para obtener la lista de doctores que han atendido al paciente autenticado
 * Solo retorna doctores con citas confirmadas o atendidas
 * Ordenados por fecha de última cita (más reciente primero)
 */
export const useMyDoctors = () => {
  const myDoctorsQuery = useQuery({
    queryKey: [BASE_KEY],
    queryFn: async (): Promise<MyDoctor[]> => {
      const { data } = await apiClient.get<MyDoctorsResponse>("/patients/my-doctors");
      return data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 2,
  });

  return {
    doctors: myDoctorsQuery.data ?? [],
    isLoading: myDoctorsQuery.isLoading,
    isError: myDoctorsQuery.isError,
    error: myDoctorsQuery.error,
    refetch: myDoctorsQuery.refetch,
  };
};
