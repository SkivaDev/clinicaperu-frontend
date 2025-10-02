import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { CalendarQueryParams, CalendarResponse, CalendarScope, CalendarView } from "@/types/calendar";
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

function buildQuery(params: UseCalendarParams): CalendarQueryParams {
  const view = params.view ?? CalendarView.WEEK;
  const startDate = params.start ?? new Date();
  // Normalize start to the Monday of the week for week view
  const start = view === CalendarView.WEEK
    ? startOfWeek(startDate, { weekStartsOn: 1, locale: es })
    : startDate;
  return {
    start: formatISO(start),
    view,
    scope: params.scope,
    doctorId: params.doctorId,
    clinicId: params.clinicId,
    includeUnavailable: params.includeUnavailable,
  };
}

export function useCalendar(params: UseCalendarParams = {}) {
  const { user } = useAuth();

  const queryParams = useMemo(() => buildQuery(params), [params.start, params.view, params.scope, params.doctorId, params.clinicId, params.includeUnavailable]);

  const endpoint = useMemo(() => {
    if (params.scope === CalendarScope.DOCTOR || user?.role === "DOCTOR") return "/calendar/doctor";
    if (params.scope === CalendarScope.PATIENT || user?.role === "PATIENT") return "/calendar/patient";
    return "/calendar";
  }, [params.scope, user?.role]);

  const query = useQuery({
    queryKey: [BASE_KEY, endpoint, queryParams],
    queryFn: async (): Promise<CalendarResponse> => {
      const { data } = await apiClient.get(endpoint, { params: queryParams });
      return data.data as CalendarResponse;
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
        : `${slot.doctor.user.firstName} ${slot.doctor.user.lastName} · ${slot.doctor.specialty.name}`,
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


