'use client';

import { useMemo, useState } from 'react';
import { Calendar, dateFnsLocalizer, View, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addDays, addWeeks, addMonths, startOfDay, startOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { CalendarSlot, SlotStatus, AppointmentStatus, CalendarView as CalendarViewEnum } from '@/types/calendar';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Loader2, AlertCircle } from 'lucide-react';

const locales = {
  es: es,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date: Date) => startOfWeek(date, { weekStartsOn: 1 }),
  getDay,
  locales,
});

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: CalendarSlot;
  isBooked: boolean;
  status: SlotStatus | AppointmentStatus;
}

interface EmptyMessage {
  title: string;
  description: string;
  action?: React.ReactNode;
}

interface CalendarViewProps {
  slots: CalendarSlot[];
  onSelectSlot?: (slot: CalendarSlot) => void;
  onSelectAppointment?: (slot: CalendarSlot) => void;
  defaultView?: View;
  minTime?: Date;
  maxTime?: Date;
  isLoading?: boolean;
  showNavigation?: boolean; // Control para mostrar u ocultar navegación
  onViewChange?: (view: CalendarViewEnum) => void; // Callback cuando cambia la vista
  onDateChange?: (date: Date) => void; // Callback cuando cambia la fecha
  isPrevLoading?: boolean; // Indica si está cargando al navegar hacia atrás
  isNextLoading?: boolean; // Indica si está cargando al navegar hacia adelante
  showEmptyMessage?: boolean; // Mostrar mensaje de estado vacío
  emptyMessage?: EmptyMessage; // Mensaje personalizado cuando no hay slots
}

export function CalendarView({
  slots,
  onSelectSlot,
  onSelectAppointment,
  defaultView = Views.WEEK,
  minTime = new Date(1970, 1, 1, 8, 0, 0), // 8am
  maxTime = new Date(1970, 1, 1, 20, 0, 0), // 8pm
  isLoading = false,
  showNavigation = true,
  onViewChange,
  onDateChange,
  isPrevLoading = false,
  isNextLoading = false,
  showEmptyMessage = false,
  emptyMessage,
}: CalendarViewProps) {
  // Estados internos para controlar navegación y vista del calendario
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<View>(defaultView);
  const [currentCalendarView, setCurrentCalendarView] = useState<CalendarViewEnum>(
    defaultView === Views.DAY ? CalendarViewEnum.DAY :
    defaultView === Views.MONTH ? CalendarViewEnum.MONTH :
    CalendarViewEnum.WEEK
  );
  
  // Transform slots to calendar events
  const events: CalendarEvent[] = useMemo(() => {
    return slots.map((slot) => ({
      id: slot.id,
      start: new Date(slot.startAt),
      end: new Date(slot.endAt),
      title: slot.appointment
        ? `${slot.appointment.patient.firstName} ${slot.appointment.patient.lastName} - ${slot.appointment.reason || 'Cita'}`
        : `${slot.doctor.user.firstName} ${slot.doctor.user.lastName} - ${slot.status}`,
      resource: slot,
      isBooked: !!slot.appointment,
      status: slot.appointment?.status || slot.status,
    }));
  }, [slots]);

  // Event styling based on status
  const eventStyleGetter = (event: CalendarEvent) => {
    let backgroundColor = '#3b82f6'; // default blue
    let opacity = 0.9;
    let cursor = 'pointer';
    
    // Verificar si el slot está en el pasado
    const now = new Date();
    const slotDate = new Date(event.resource.startAt);
    const isPast = slotDate < now;
    
    if (!event.isBooked) {
      // Slot colors
      switch (event.resource.status) {
        case SlotStatus.FREE:
          backgroundColor = isPast ? '#9ca3af' : '#10b981'; // gray si es pasado, green si es futuro
          break;
        case SlotStatus.BOOKED:
          backgroundColor = '#3b82f6'; // blue
          break;
        case SlotStatus.HELD:
          backgroundColor = '#f59e0b'; // yellow
          break;
        case SlotStatus.BLOCKED:
          backgroundColor = '#6b7280'; // gray
          break;
      }
      
      // Si es un slot pasado y libre, reducir opacidad y cambiar cursor
      if (isPast && event.resource.status === SlotStatus.FREE) {
        opacity = 0.5;
        cursor = 'not-allowed';
      }
    } else {
      // Appointment colors
      switch (event.resource.appointment?.status) {
        case AppointmentStatus.CONFIRMED:
          backgroundColor = '#3b82f6'; // blue
          break;
        case AppointmentStatus.PENDING:
          backgroundColor = '#f59e0b'; // yellow
          break;
        case AppointmentStatus.CANCELLED:
          backgroundColor = '#6b7280'; // gray
          break;
        case AppointmentStatus.ATTENDED:
          backgroundColor = '#10b981'; // green
          break;
        case AppointmentStatus.NO_SHOW:
          backgroundColor = '#ef4444'; // red
          break;
      }
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '0.875rem',
        padding: '2px 6px',
        cursor,
      },
    };
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    if (event.isBooked && onSelectAppointment) {
      onSelectAppointment(event.resource);
    } else if (!event.isBooked && event.resource.status === SlotStatus.FREE && onSelectSlot) {
      onSelectSlot(event.resource);
    }
  };

  // Custom event component
  const EventComponent = ({ event }: { event: CalendarEvent }) => {
    const isAppointment = event.isBooked;
    const isFreeSlot = !isAppointment && event.resource.status === SlotStatus.FREE;
    
    // Verificar si el slot está en el pasado
    const now = new Date();
    const slotDate = new Date(event.resource.startAt);
    const isPast = slotDate < now;
    
    return (
      <div className="h-full w-full px-1 py-0.5">
        <div className="font-medium text-xs truncate">
          {isAppointment ? (
            <>
              <div className="truncate">{event.resource.appointment?.patient.firstName} {event.resource.appointment?.patient.lastName}</div>
              <div className="text-xs opacity-90 truncate">{event.resource.appointment?.reason}</div>
            </>
          ) : (
            <>
              <div className="truncate">{event.resource.doctor.user.firstName} {event.resource.doctor.user.lastName}</div>
              <div className="text-xs opacity-90">
                {isFreeSlot ? (isPast ? 'No disponible' : 'Disponible') : event.resource.status}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  // Funciones de navegación
  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    onDateChange?.(today);
  };

  const handlePrevious = () => {
    let newDate: Date;
    switch (currentCalendarView) {
      case CalendarViewEnum.DAY:
        newDate = addDays(currentDate, -1);
        break;
      case CalendarViewEnum.WEEK:
        newDate = addWeeks(currentDate, -1);
        break;
      case CalendarViewEnum.MONTH:
        newDate = addMonths(currentDate, -1);
        break;
      default:
        newDate = addDays(currentDate, -1);
    }
    setCurrentDate(newDate);
    onDateChange?.(newDate);
  };

  const handleNext = () => {
    let newDate: Date;
    switch (currentCalendarView) {
      case CalendarViewEnum.DAY:
        newDate = addDays(currentDate, 1);
        break;
      case CalendarViewEnum.WEEK:
        newDate = addWeeks(currentDate, 1);
        break;
      case CalendarViewEnum.MONTH:
        newDate = addMonths(currentDate, 1);
        break;
      default:
        newDate = addDays(currentDate, 1);
    }
    setCurrentDate(newDate);
    onDateChange?.(newDate);
  };

  const handleViewChange = (view: CalendarViewEnum, bigCalendarView: View) => {
    setCurrentCalendarView(view);
    setCurrentView(bigCalendarView);
    
    // Normalizar la fecha según la vista
    let normalizedDate: Date;
    switch (view) {
      case CalendarViewEnum.DAY:
        normalizedDate = startOfDay(currentDate);
        break;
      case CalendarViewEnum.WEEK:
        normalizedDate = startOfWeek(currentDate, { weekStartsOn: 1 });
        break;
      case CalendarViewEnum.MONTH:
        normalizedDate = startOfMonth(currentDate);
        break;
      default:
        normalizedDate = currentDate;
    }
    
    setCurrentDate(normalizedDate);
    onViewChange?.(view);
    onDateChange?.(normalizedDate);
  };

  const handleInternalNavigate = (date: Date) => {
    setCurrentDate(date);
    onDateChange?.(date);
  };

  const handleInternalViewChange = (view: View) => {
    setCurrentView(view);
    // Sincronizar con el enum CalendarViewEnum
    let calendarView: CalendarViewEnum;
    switch(view) {
      case Views.DAY:
        calendarView = CalendarViewEnum.DAY;
        break;
      case Views.WEEK:
        calendarView = CalendarViewEnum.WEEK;
        break;
      case Views.MONTH:
        calendarView = CalendarViewEnum.MONTH;
        break;
      default:
        calendarView = CalendarViewEnum.WEEK;
    }
    setCurrentCalendarView(calendarView);
    onViewChange?.(calendarView);
  };

  // Formatear el título del rango de fechas actual
  const getDateRangeTitle = () => {
    switch (currentCalendarView) {
      case CalendarViewEnum.DAY:
        return format(currentDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });
      case CalendarViewEnum.WEEK:
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
        const weekEnd = addDays(weekStart, 6);
        return `${format(weekStart, "d 'de' MMMM", { locale: es })} - ${format(weekEnd, "d 'de' MMMM 'de' yyyy", { locale: es })}`;
      case CalendarViewEnum.MONTH:
        return format(currentDate, "MMMM 'de' yyyy", { locale: es });
      default:
        return format(currentDate, "MMMM 'de' yyyy", { locale: es });
    }
  };

  // Ajustar altura según vista
  const containerHeight = useMemo(() => {
    if (currentView === Views.MONTH) return 'h-[800px]';
    if (currentView === Views.WEEK) return 'h-[700px]';
    return 'h-[600px]';
  }, [currentView]);

  return (
    <div className="space-y-4">
      {/* Controles de Navegación y Vista */}
      {showNavigation && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-muted/30 p-4 rounded-lg">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToday}
              className="font-medium"
            >
              Hoy
            </Button>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePrevious}
                disabled={isPrevLoading}
                className="h-8 w-8"
              >
                {isPrevLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNext}
                disabled={isNextLoading}
                className="h-8 w-8"
              >
                {isNextLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="text-sm font-semibold text-foreground ml-2 capitalize">
              {getDateRangeTitle()}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={currentCalendarView === CalendarViewEnum.DAY ? "default" : "outline"}
              size="sm"
              onClick={() => handleViewChange(CalendarViewEnum.DAY, Views.DAY)}
              className="min-w-[70px]"
            >
              Día
            </Button>
            <Button
              variant={currentCalendarView === CalendarViewEnum.WEEK ? "default" : "outline"}
              size="sm"
              onClick={() => handleViewChange(CalendarViewEnum.WEEK, Views.WEEK)}
              className="min-w-[70px]"
            >
              Semana
            </Button>
            <Button
              variant={currentCalendarView === CalendarViewEnum.MONTH ? "default" : "outline"}
              size="sm"
              onClick={() => handleViewChange(CalendarViewEnum.MONTH, Views.MONTH)}
              className="min-w-[70px]"
            >
              Mes
            </Button>
          </div>
        </div>
      )}

      {/* Calendario */}
      <div className={`${containerHeight} bg-white dark:bg-gray-900 rounded-lg p-4 calendar-container relative`}>
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-gray-500">Cargando calendario...</p>
          </div>
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            defaultView={defaultView}
            view={currentView}
            date={currentDate}
            onNavigate={handleInternalNavigate}
            onView={handleInternalViewChange}
            views={[Views.DAY, Views.WEEK, Views.MONTH]}
            onSelectEvent={handleSelectEvent}
            eventPropGetter={eventStyleGetter}
            min={minTime}
            max={maxTime}
            step={30}
            timeslots={2}
            components={{
              event: EventComponent,
            }}
            messages={{
              next: 'Siguiente',
              previous: 'Anterior',
              today: 'Hoy',
              month: 'Mes',
              week: 'Semana',
              day: 'Día',
              agenda: 'Agenda',
              date: 'Fecha',
              time: 'Hora',
              event: 'Evento',
              noEventsInRange: 'No hay eventos en este rango',
              showMore: (total) => `+ Ver ${total} más`,
            }}
          />
        )}
        
        {/* Overlay cuando no hay slots disponibles */}
        {showEmptyMessage && !isLoading && emptyMessage && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/95 backdrop-blur-sm rounded-lg">
            <div className="text-center p-8 max-w-md">
              <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">
                {emptyMessage.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {emptyMessage.description}
              </p>
              {emptyMessage.action && (
                <div className="mt-4">
                  {emptyMessage.action}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <style jsx global>{`
        .calendar-container .rbc-calendar {
          font-family: inherit;
        }
        
        .calendar-container .rbc-event {
          padding: 2px 4px;
        }
        
        .calendar-container .rbc-event.rbc-selected {
          background-color: inherit !important;
        }
        
        .calendar-container .rbc-time-slot {
          min-height: 40px;
        }
        
        .calendar-container .rbc-timeslot-group {
          min-height: 80px;
        }
        
        .calendar-container .rbc-header {
          padding: 12px 4px;
          font-weight: 600;
        }
        
        .calendar-container .rbc-today {
          background-color: rgba(59, 130, 246, 0.05);
        }
        
        /* Estilos específicos para vista mensual */
        .calendar-container .rbc-month-view {
          border: 1px solid #e5e7eb;
        }
        
        .calendar-container .rbc-month-view .rbc-header {
          border-bottom: 2px solid #e5e7eb;
          background-color: #f9fafb;
        }
        
        .calendar-container .rbc-month-row {
          min-height: 100px;
        }
        
        .calendar-container .rbc-date-cell {
          padding: 8px;
        }
        
        .calendar-container .rbc-off-range {
          color: #9ca3af;
        }
        
        .calendar-container .rbc-off-range-bg {
          background-color: #f9fafb;
        }
        
        .calendar-container .rbc-show-more {
          background-color: transparent;
          color: #3b82f6;
          font-weight: 500;
          padding: 2px 4px;
          font-size: 0.75rem;
        }
        
        .calendar-container .rbc-show-more:hover {
          text-decoration: underline;
        }
        
        /* Toolbar personalizada - oculta cuando showNavigation es true */
        .calendar-container .rbc-toolbar {
          ${showNavigation ? 'display: none;' : ''}
        }
      `}</style>
    </div>
  );
}
