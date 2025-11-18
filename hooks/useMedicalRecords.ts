import { apiClient } from "@/lib/api";
import { 
  MedicalRecord, 
  MedicalRecordListResponse,
  DownloadUrlResponse
} from "@/types/medical-record";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const BASE_KEY = "medical-records";

interface MedicalHistoryQueryParams {
  page?: number;
  limit?: number;
  recordType?: "CONSULTATION" | "FOLLOW_UP" | "EMERGENCY";
  startDate?: string;
  endDate?: string;
}

/**
 * Hook para obtener el historial médico del paciente autenticado
 */
export const useMyMedicalHistory = (params?: MedicalHistoryQueryParams) => {
  const queryClient = useQueryClient();

  const myHistoryQuery = useQuery({
    queryKey: [BASE_KEY, "my-history", params],
    queryFn: async (): Promise<MedicalRecordListResponse> => {
      const { data } = await apiClient.get("/medical-records/my-history", {
        params,
      });

      console.log("holi data", data)
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  return {
    records: myHistoryQuery.data?.records ?? [],
    total: myHistoryQuery.data?.total ?? 0,
    page: myHistoryQuery.data?.page ?? 1,
    limit: myHistoryQuery.data?.limit ?? 10,
    isLoading: myHistoryQuery.isLoading,
    isError: myHistoryQuery.isError,
    error: myHistoryQuery.error,
    refetch: myHistoryQuery.refetch,
  };
};

/**
 * Hook para obtener expedientes de un paciente específico (para doctores)
 */
export const usePatientMedicalRecords = (
  patientId: string,
  params?: MedicalHistoryQueryParams
) => {
  const patientRecordsQuery = useQuery({
    queryKey: [BASE_KEY, "patient", patientId, params],
    queryFn: async (): Promise<MedicalRecordListResponse> => {
      const { data } = await apiClient.get(
        `/medical-records/patient/${patientId}`,
        { params }
      );
      return data.data;
    },
    enabled: !!patientId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    records: patientRecordsQuery.data?.records ?? [],
    total: patientRecordsQuery.data?.total ?? 0,
    page: patientRecordsQuery.data?.page ?? 1,
    limit: patientRecordsQuery.data?.limit ?? 10,
    isLoading: patientRecordsQuery.isLoading,
    isError: patientRecordsQuery.isError,
    error: patientRecordsQuery.error,
    refetch: patientRecordsQuery.refetch,
  };
};

/**
 * Hook para obtener el detalle de un expediente médico
 */
export const useMedicalRecordDetail = (recordId: string) => {
  const recordDetailQuery = useQuery({
    queryKey: [BASE_KEY, recordId],
    queryFn: async (): Promise<MedicalRecord> => {
      const { data } = await apiClient.get(`/medical-records/${recordId}`);
      return data.data;
    },
    enabled: !!recordId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    record: recordDetailQuery.data,
    isLoading: recordDetailQuery.isLoading,
    isError: recordDetailQuery.isError,
    error: recordDetailQuery.error,
    refetch: recordDetailQuery.refetch,
  };
};

/**
 * Hook para generar URL de descarga de un archivo adjunto
 */
export const useDownloadAttachment = (recordId: string, key: string) => {
  const downloadQuery = useQuery({
    queryKey: [BASE_KEY, recordId, "download", key],
    queryFn: async (): Promise<DownloadUrlResponse> => {
      const encodedKey = encodeURIComponent(key);
      const { data } = await apiClient.get(
        `/medical-records/${recordId}/download?key=${encodedKey}`
      );
      return data;
    },
    enabled: false, // Manual trigger only
    staleTime: 0, // Always fresh (presigned URLs expire)
  });

  return {
    downloadUrl: downloadQuery.data?.downloadUrl,
    expiresIn: downloadQuery.data?.expiresIn,
    generateDownloadUrl: downloadQuery.refetch,
    isGenerating: downloadQuery.isFetching,
    isError: downloadQuery.isError,
    error: downloadQuery.error,
  };
};
