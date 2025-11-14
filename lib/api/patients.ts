import { apiClient } from "@/lib/api";
import type {
  PatientListItem,
  PatientDetail,
  CreatePatientInput,
  UpdatePatientInput,
  ApiResponse,
  CanDeactivatePatientResponse,
} from "@/types/patient";

export const patientsApi = {
  // Listar todos los pacientes
  getAll: async (): Promise<PatientListItem[]> => {
    const { data } = await apiClient.get<ApiResponse<PatientListItem[]>>(
      "/patients/admin/all"
    );
    return data.data;
  },

  // Obtener detalle de paciente
  getById: async (id: string): Promise<PatientDetail> => {
    const { data } = await apiClient.get<ApiResponse<PatientDetail>>(
      `/patients/admin/${id}` 
    );
    return data.data;
  },

  // Crear paciente
  create: async (input: CreatePatientInput): Promise<PatientDetail> => {
    const { data } = await apiClient.post<ApiResponse<PatientDetail>>(
      "/patients/admin",
      input
    );
    return data.data;
  },

  // Actualizar paciente
  update: async (
    id: string,
    input: UpdatePatientInput
  ): Promise<PatientDetail> => {
    const { data } = await apiClient.put<ApiResponse<PatientDetail>>(
      `/patients/admin/${id}`,
      input
    );
    return data.data;
  },

  // Desactivar paciente
  delete: async (id: string): Promise<{ message: string }> => {
    const { data } = await apiClient.delete<ApiResponse<{ message: string }>>(
      `/patients/admin/${id}` 
    );
    return data.data;
  },

  // Validar desactivación de paciente
  canDeactivate: async (id: string): Promise<CanDeactivatePatientResponse> => {
    const { data } = await apiClient.get<ApiResponse<CanDeactivatePatientResponse>>(
      `/patients/admin/${id}/can-deactivate`,
    );
    return data.data;
  },

  // Desactivar explícitamente paciente
  deactivate: async (id: string): Promise<PatientDetail> => {
    const { data } = await apiClient.patch<ApiResponse<PatientDetail>>(
      `/patients/admin/${id}/deactivate`,
    );
    return data.data;
  },
};
