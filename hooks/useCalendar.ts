import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { CalendarQueryParams, CalendarResponse, CalendarScope, CalendarSlot, CalendarView } from "@/types/calendar";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfDay, endOfDay } from "date-fns";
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
  // Mantiene el calendario montado mientras se carga otro rango de fechas
  keepPrevious?: boolean;
};

function buildQuery(params: UseCalendarParams, endpoint: string): Record<string, string> {
  const view = params.view ?? CalendarView.WEEK;
  const startDate = params.start ?? new Date();
  
  // Normalize start based on view
  let normalizedStart: Date;
  switch (view) {
    case CalendarView.DAY:
      normalizedStart = startOfDay(startDate);
      break;
    case CalendarView.WEEK:
      normalizedStart = startOfWeek(startDate, { weekStartsOn: 1, locale: es });
      break;
    case CalendarView.MONTH:
      normalizedStart = startOfMonth(startDate);
      break;
    default:
      normalizedStart = startDate;
  }
  
  // For /calendar/doctor endpoint, use view parameter instead of calculating end
  // The backend will calculate the end date based on the view
  if (endpoint === "/calendar/doctor") {
    const queryParams: Record<string, string> = {
      start: normalizedStart.toISOString(),
      view: view,
    };

    // En la vista de mes se piden las semanas completas, para que una semana
    // repartida entre dos meses no pierda días
    if (view === CalendarView.MONTH) {
      queryParams.start = startOfWeek(normalizedStart, { weekStartsOn: 1 }).toISOString();
      queryParams.end = endOfWeek(endOfMonth(startDate), { weekStartsOn: 1 }).toISOString();
    }

    if (params.doctorId) queryParams.doctorId = params.doctorId;
    if (params.clinicId) queryParams.clinicId = params.clinicId;
    if (params.includeUnavailable !== undefined) {
      queryParams.includeUnavailable = params.includeUnavailable.toString();
    }

    return queryParams;
  }
  
  // For /calendar/events endpoint, calculate end date based on view
  let end: Date;
  switch (view) {
    case CalendarView.DAY:
      end = endOfDay(startDate);
      break;
    case CalendarView.WEEK:
      end = endOfWeek(startDate, { weekStartsOn: 1, locale: es });
      break;
    case CalendarView.MONTH:
      end = endOfMonth(startDate);
      break;
    default:
      end = endOfDay(startDate);
  }

  const queryParams: Record<string, string> = {
    start: normalizedStart.toISOString(),
    end: end.toISOString(),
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

  const endpoint = useMemo(() => {
    // Usar /calendar/events para pacientes según la documentación del backend
    if (params.scope === CalendarScope.PATIENT || user?.role === "PATIENT") return "/calendar/events";
    if (params.scope === CalendarScope.DOCTOR || user?.role === "DOCTOR") return "/calendar/doctor";
    return "/calendar/events";
  }, [params.scope, user?.role]);

  const queryParams = useMemo(() => buildQuery(params, endpoint), [params.start, params.view, params.scope, params.doctorId, params.clinicId, params.includeUnavailable, endpoint]);

  const query = useQuery({
    queryKey: [BASE_KEY, endpoint, queryParams],
    queryFn: async (): Promise<CalendarResponse> => {
      console.log('🔍 Calendar Request:', { endpoint, params: queryParams });
      const { data } = await apiClient.get(endpoint, { params: queryParams });
      console.log('📅 Calendar Response (raw):', data.data);
      
      const backendData = data.data;
      
      // Handle different response formats based on endpoint
      if (endpoint === "/calendar/doctor") {
        // /calendar/doctor returns: { dateRange, slots, summary }
        // The slots already come in the correct format with appointments included
        const adaptedResponse: CalendarResponse = {
          dateRange: {
            start: backendData.dateRange?.start 
              ? (typeof backendData.dateRange.start === 'string' 
                  ? backendData.dateRange.start 
                  : new Date(backendData.dateRange.start).toISOString())
              : queryParams.start,
            end: backendData.dateRange?.end 
              ? (typeof backendData.dateRange.end === 'string' 
                  ? backendData.dateRange.end 
                  : new Date(backendData.dateRange.end).toISOString())
              : queryParams.end || queryParams.start,
          },
          slots: (backendData.slots || []).map((slot: any) => ({
            id: slot.id,
            type: 'slot', // Default type for doctor endpoint slots
            startAt: typeof slot.startAt === 'string' ? slot.startAt : new Date(slot.startAt).toISOString(),
            endAt: typeof slot.endAt === 'string' ? slot.endAt : new Date(slot.endAt).toISOString(),
            status: slot.status,
            holdExpiresAt: slot.holdExpiresAt 
              ? (typeof slot.holdExpiresAt === 'string' ? slot.holdExpiresAt : new Date(slot.holdExpiresAt).toISOString())
              : undefined,
            doctor: {
              id: slot.doctor.id,
              cmp: slot.doctor.cmp,
              user: {
                firstName: slot.doctor.user.firstName,
                lastName: slot.doctor.user.lastName,
              },
            },
            specialty: {
              id: slot.specialty?.id || '',
              name: slot.specialty?.name || '',
            },
            clinic: {
              id: slot.clinic.id,
              name: slot.clinic.name,
            },
            appointment: slot.appointment ? {
              id: slot.appointment.id,
              status: slot.appointment.status,
              reason: slot.appointment.reason,
              notes: slot.appointment.notes,
              patient: {
                id: slot.appointment.patient.id,
                firstName: slot.appointment.patient.firstName,
                lastName: slot.appointment.patient.lastName,
                dni: slot.appointment.patient.dni,
              },
            } : undefined,
          })),
          summary: backendData.summary || {
            totalSlots: 0,
            available: 0,
            booked: 0,
            held: 0,
            blocked: 0,
          },
        };
        
        console.log('📅 Calendar Response (adapted):', adaptedResponse);
        return adaptedResponse;
      } else {
        // /calendar/events returns: { events, meta }
        console.log('📊 Total events from backend:', backendData.events?.length || 0);
        console.log('📊 Sample event:', backendData.events?.[0]);
        
        // Filter only slot events with status "FREE" for patient view
        const freeSlots = (backendData.events || [])
          .filter((event: any) => {
            // Verificar que sea un slot FREE y que tenga todos los datos requeridos
            const isValid = event.type === 'slot' && 
                   event.status === 'FREE' &&
                   event.doctor && 
                   event.specialty && 
                   event.clinic;
            
            if (!isValid && event.type === 'slot') {
              console.warn('⚠️ Slot filtered out:', {
                id: event.id,
                status: event.status,
                hasDoctor: !!event.doctor,
                hasSpecialty: !!event.specialty,
                hasClinic: !!event.clinic,
              });
            }
            
            return isValid;
          })
          .map((event: any) => ({
            id: event.id,
            type: event.type || 'slot',
            startAt: typeof event.startAt === 'string' ? event.startAt : new Date(event.startAt).toISOString(),
            endAt: typeof event.endAt === 'string' ? event.endAt : new Date(event.endAt).toISOString(),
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
          }));
        
        console.log('✅ Free slots after filtering:', freeSlots.length);
        console.log('✅ Sample free slot:', freeSlots[0]);
        
        const adaptedResponse: CalendarResponse = {
          dateRange: {
            start: queryParams.start,
            end: queryParams.end || queryParams.start,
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
      }
    },
    staleTime: 60 * 1000,
    enabled: true,
    placeholderData: params.keepPrevious ? keepPreviousData : undefined,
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
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}


