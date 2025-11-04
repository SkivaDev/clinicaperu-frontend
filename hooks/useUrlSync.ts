import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

/**
 * Hook para sincronizar estado con la URL
 * Permite actualizar múltiples parámetros de URL de forma atómica
 */
export function useUrlSync(basePath: string = '/patient/availability') {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const updateFilters = useCallback((
    updates: Record<string, string | null | undefined>
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    
    const newUrl = params.toString() 
      ? `${basePath}?${params.toString()}`
      : basePath;
    
    router.replace(newUrl, { scroll: false });
  }, [router, searchParams, basePath]);
  
  const clearFilters = useCallback(() => {
    router.replace(basePath, { scroll: false });
  }, [router, basePath]);
  
  return { updateFilters, clearFilters };
}
