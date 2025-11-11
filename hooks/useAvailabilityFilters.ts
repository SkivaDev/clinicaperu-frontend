import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

export interface AvailabilityFilters {
  doctorId?: string;
  specialtyId?: string;
  clinicId?: string;
  search?: string;
  timeOfDay?: 'all' | 'morning' | 'afternoon' | 'evening';
  date?: string;
  page?: number;
}

/**
 * Hook que lee los filtros de disponibilidad desde la URL
 * La URL es la única fuente de verdad para los filtros
 */
export function useAvailabilityFilters(): AvailabilityFilters {
  const searchParams = useSearchParams();
  
  const filters = useMemo<AvailabilityFilters>(() => ({
    doctorId: searchParams.get('doctorId') || undefined,
    specialtyId: searchParams.get('specialtyId') || undefined,
    clinicId: searchParams.get('clinicId') || undefined,
    search: searchParams.get('search') || undefined,
    timeOfDay: (searchParams.get('timeOfDay') as AvailabilityFilters['timeOfDay']) || 'all',
    date: searchParams.get('date') || undefined,
    page: parseInt(searchParams.get('page') || '1'),
  }), [searchParams]);
  
  return filters;
}
