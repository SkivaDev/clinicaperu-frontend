'use client';

import { useQuery } from '@tanstack/react-query';
import { ScheduleConfig } from '@/types/schedule-config';

export function useScheduleConfig(doctorId?: string) {
  return useQuery<ScheduleConfig>({
    queryKey: ['schedule-config', doctorId],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token de autenticación');

      const url = doctorId
        ? `${process.env.NEXT_PUBLIC_API_URL}/admin/doctors/${doctorId}/schedules/config`
        : `${process.env.NEXT_PUBLIC_API_URL}/admin/schedules/config`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener configuración de slots');
      }

      const result = await response.json();
      return result.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}
