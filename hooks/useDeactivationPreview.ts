'use client';

import { useQuery } from '@tanstack/react-query';

export interface DeactivationPreview {
  canDeactivate: boolean;
  blockedReason: string | null;
  futureFreeSlotsCount: number;
  futureBookedSlotsCount: number;
  bookedSlotsWithin24h: number;
  bookedSlotsAfter24h: number;
  earliestBookedSlot: Date | null;
  warnings: string[];
}

export function useDeactivationPreview(scheduleId?: string, mode: 'doctor' | 'admin' = 'doctor', doctorId?: string) {
  return useQuery<DeactivationPreview>({
    queryKey: ['deactivation-preview', mode, scheduleId, doctorId],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token de autenticación');

      let url: string;
      if (mode === 'doctor') {
        url = `${process.env.NEXT_PUBLIC_API_URL}/doctor/schedules/${scheduleId}/deactivation-preview`;
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/admin/doctors/${doctorId}/schedules/${scheduleId}/deactivation-preview`;
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener preview de desactivación');
      }

      const result = await response.json();
      return result.data;
    },
    enabled: !!scheduleId && (mode === 'doctor' || !!doctorId),
    staleTime: 0, // Siempre refrescar
  });
}
