'use client';

import { useMemo } from 'react';
import { Calendar, dateFnsLocalizer, View, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { CalendarSlot, SlotStatus, AppointmentStatus } from '@/types/calendar';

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

interface CalendarViewProps {
  slots: CalendarSlot[];
  onSelectSlot?: (slot: CalendarSlot) => void;
  onSelectAppointment?: (slot: CalendarSlot) => void;
  defaultView?: View;
  minTime?: Date;
  maxTime?: Date;
  isLoading?: boolean;
}

export function CalendarView({
  slots,
  onSelectSlot,
  onSelectAppointment,
  defaultView = Views.WEEK,
  minTime = new Date(1970, 1, 1, 8, 0, 0), // 8am
  maxTime = new Date(1970, 1, 1, 20, 0, 0), // 8pm
  isLoading = false,
}: CalendarViewProps) {
  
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
    
    if (!event.isBooked) {
      // Slot colors
      switch (event.resource.status) {
        case SlotStatus.FREE:
          backgroundColor = '#10b981'; // green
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
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '0.875rem',
        padding: '2px 6px',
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
              <div className="text-xs opacity-90">{isFreeSlot ? 'Disponible' : event.resource.status}</div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-[700px] bg-white dark:bg-gray-900 rounded-lg p-4 calendar-container">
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
          views={[Views.WEEK, Views.DAY]}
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
      `}</style>
    </div>
  );
}
