"use client";
import { useMemo } from "react";
import { Calendar, dateFnsLocalizer, Event as RBCEvent, Views } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { es } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useCalendar, UseCalendarParams } from "@/hooks/useCalendar";

type CalendarEvent = RBCEvent & {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: {
    doctorId?: string;
    doctorName?: string;
    clinicId?: string;
    slotId?: string;
  };
  isBooked?: boolean;
  status?: string;
};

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

export interface WeekCalendarProps extends UseCalendarParams {
  onSelectFreeSlot?: (slot: CalendarEvent) => void;
}

export function WeekCalendar(props: WeekCalendarProps) {
  const { events, isLoading } = useCalendar({ ...props });

  const components = useMemo(() => ({
    event: (eventProps: { event: CalendarEvent }) => {
      const event: CalendarEvent = eventProps.event;
      const isBooked = event.isBooked;
      const bg = isBooked ? "bg-red-500/20 border-red-500 text-red-700" : "bg-green-500/10 border-green-500 text-green-700";
      return (
        <div className={`h-full w-full border rounded px-2 py-1 text-xs ${bg}`}>
          <div className="font-medium truncate">{event.title}</div>
        </div>
      );
    },
  }), []);

  return (
    <div className="h-[700px]">
      <Calendar
        localizer={localizer}
        events={events as CalendarEvent[]}
        views={[Views.WEEK]}
        defaultView={Views.WEEK}
        step={30}
        timeslots={1}
        onSelectEvent={(event: CalendarEvent) => {
          if (!event.isBooked && props.onSelectFreeSlot) props.onSelectFreeSlot(event);
        }}
        messages={{
          week: "Semana",
          day: "Día",
          month: "Mes",
          previous: "Anterior",
          next: "Siguiente",
          today: "Hoy",
          agenda: "Agenda",
          date: "Fecha",
          time: "Hora",
          event: "Evento",
          noEventsInRange: "No hay eventos en este rango",
          showMore: (total) => `+ Ver ${total} más`,
        }}
      />
      {isLoading && (
        <div className="mt-2 text-sm text-muted-foreground">Cargando calendario...</div>
      )}
    </div>
  );
}

export default WeekCalendar;


