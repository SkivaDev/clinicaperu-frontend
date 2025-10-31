import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { CalendarQueryParams, CalendarResponse, CalendarScope, CalendarSlot, CalendarView } from "@/types/calendar";
import { startOfWeek, endOfWeek, formatISO } from "date-fns";
import { es } from "date-fns/locale";
import { useAuth } from "@/hooks/useAuth";

const BASE_KEY = "calendar";

export type UseCalendarParams = {
  start?: Date;
  view?: CalendarView;
  scope?: CalendarScope;
  doctorId?: string;
  clinicId?: string;
  includeUnavailable?: boolean;
};

function buildQuery(params: UseCalendarParams): Record<string, string> {
  const view = params.view ?? CalendarView.WEEK;
  const startDate = params.start ?? new Date();
  // Normalize start to the Monday of the week for week view
  const start = view === CalendarView.WEEK
    ? startOfWeek(startDate, { weekStartsOn: 1, locale: es })
    : startDate;
  
  const end = view === CalendarView.WEEK
    ? endOfWeek(startDate, { weekStartsOn: 1, locale: es })
    : startDate;

  const queryParams: Record<string, string> = {
    start: formatISO(start),
    end: formatISO(end),
  };

  if (params.doctorId) queryParams.doctorId = params.doctorId;
  if (params.clinicId) queryParams.clinicId = params.clinicId;
  
  // Si includeUnavailable es false (por defecto para pacientes), filtrar solo FREE
  if (params.includeUnavailable === false) {
    queryParams.status = 'FREE';
  }

  return queryParams;
}

export function useCalendar(params: UseCalendarParams = {}) {
  const { user } = useAuth();

  const queryParams = useMemo(() => buildQuery(params), [params.start, params.view, params.scope, params.doctorId, params.clinicId, params.includeUnavailable]);

  const endpoint = useMemo(() => {
    // Usar /calendar/events para pacientes según la documentación del backend
    if (params.scope === CalendarScope.PATIENT || user?.role === "PATIENT") return "/calendar/events";
    if (params.scope === CalendarScope.DOCTOR || user?.role === "DOCTOR") return "/calendar/doctor";
    return "/calendar/events";
  }, [params.scope, user?.role]);

  const query = useQuery({
    queryKey: [BASE_KEY, endpoint, queryParams],
    queryFn: async (): Promise<CalendarResponse> => {
      console.log('🔍 Calendar Request:', { endpoint, params: queryParams });
      const { data } = await apiClient.get(endpoint, { params: queryParams });
      console.log('📅 Calendar Response (raw):', data.data);
      
      // Adaptar respuesta del backend al formato esperado por el frontend
      const backendData = data.data;
      
      // Filtrar solo los eventos de tipo "slot" con status "FREE"
      const freeSlots = (backendData.events || [])
        .filter((event: CalendarSlot) => event.type === 'slot' && event.status === 'FREE')
        .map((event: CalendarSlot) => {
          return {
            id: event.id,
            startAt: event.startAt,
            endAt: event.endAt,
            status: event.status,
            doctor: {
              id: event.doctor.id,
              cmp: event.doctor.cmp,
              user: {
                firstName: event.doctor.user.firstName,
                lastName: event.doctor.user.lastName,
              },
            },
            specialty: {
              id: event.specialty.id,
              name: event.specialty.name,
            },
            clinic: {
              id: event.clinic.id,
              name: event.clinic.name,
            },
          };
        });
      
      const adaptedResponse: CalendarResponse = {
        dateRange: {
          start: queryParams.start,
          end: queryParams.end,
        },
        slots: freeSlots,
        summary: {
          totalSlots: backendData.meta?.totalSlots || 0,
          available: freeSlots.length,
          booked: backendData.meta?.bookedSlots || 0,
          held: 0,
          blocked: 0,
        },
      };
      
      console.log('📅 Calendar Response (adapted):', adaptedResponse);
      return adaptedResponse;
    },
    staleTime: 60 * 1000,
    enabled: true,
  });

  const events = useMemo(() => {
    const items = query.data?.slots ?? [];
    return items.map((slot) => ({
      id: slot.id,
      start: new Date(slot.startAt),
      end: new Date(slot.endAt),
      title: slot.appointment
        ? `${slot.doctor.user.firstName} ${slot.doctor.user.lastName} · ${slot.appointment.patient.firstName} ${slot.appointment.patient.lastName}`
        : `${slot.doctor.user.firstName} ${slot.doctor.user.lastName} · ${slot.specialty?.name}`,
      resource: slot,
      isBooked: !!slot.appointment,
      status: slot.status,
    }));
  }, [query.data?.slots]);

  return {
    data: query.data,
    events,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}


