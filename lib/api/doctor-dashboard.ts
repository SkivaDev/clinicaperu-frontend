import { apiClient } from "../api";

export const doctorDashboardApi = {
  /**
   * Obtener estadísticas del dashboard
   */
  getStats: async () => {
    const response = await apiClient.get("/doctors/statistics/dashboard");
    return response.data.data;
  },

  /**
   * Obtener citas de hoy
   */
  getTodayAppointments: async () => {
    const response = await apiClient.get("/appointments/today");
    return response.data.data;
  },

  /**
   * Obtener pacientes recientes
   */
  getRecentPatients: async () => {
    const response = await apiClient.get("/doctors/statistics/recent-patients");
    return response.data.data;
  },
};
