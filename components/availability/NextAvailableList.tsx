"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, MapPin } from "lucide-react";
import { CalendarSlot } from "@/types/calendar";
import { format, parseISO, isToday, isTomorrow } from "date-fns";
import { es } from "date-fns/locale";
import Image from "next/image";

interface NextAvailableListProps {
  slots: CalendarSlot[];
  onBookSlot: (slot: CalendarSlot) => void;
  isLoading?: boolean;
}

export function NextAvailableList({
  slots,
  onBookSlot,
  isLoading = false,
}: NextAvailableListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-muted rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
                <div className="w-24 h-9 bg-muted rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-semibold text-card-foreground">
            No hay slots disponibles próximamente
          </p>
          <p className="text-muted-foreground mt-2">
            Intenta buscar en otras fechas o con otros doctores
          </p>
        </CardContent>
      </Card>
    );
  }

  const formatSlotDate = (startAt: string) => {
    try {
      const date = parseISO(startAt);
      
      if (isToday(date)) {
        return {
          day: 'Hoy',
          time: format(date, "HH:mm", { locale: es }),
          full: `Hoy ${format(date, "HH:mm", { locale: es })}`,
        };
      }
      
      if (isTomorrow(date)) {
        return {
          day: 'Mañana',
          time: format(date, "HH:mm", { locale: es }),
          full: `Mañana ${format(date, "HH:mm", { locale: es })}`,
        };
      }
      
      return {
        day: format(date, "EEE dd MMM", { locale: es }),
        time: format(date, "HH:mm", { locale: es }),
        full: format(date, "EEE dd MMM · HH:mm", { locale: es }),
      };
    } catch (error) {
      return {
        day: 'Fecha',
        time: 'Hora',
        full: 'Fecha no disponible',
      };
    }
  };

  const calculateDuration = (startAt: string, endAt: string) => {
    try {
      const start = parseISO(startAt);
      const end = parseISO(endAt);
      const diff = (end.getTime() - start.getTime()) / (1000 * 60);
      return `${diff} min`;
    } catch {
      return '30 min';
    }
  };

  return (
    <div className="space-y-3">
      {slots.map((slot) => {
        const dateInfo = formatSlotDate(slot.startAt);
        const duration = calculateDuration(slot.startAt, slot.endAt);
        const doctorName = `Dr. ${slot.doctor.user.firstName} ${slot.doctor.user.lastName}`;

        return (
          <Card
            key={slot.id}
            className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-success hover:border-l-primary"
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                {/* Avatar/Icono del doctor */}
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">
                      {slot.doctor.user.firstName[0]}{slot.doctor.user.lastName[0]}
                    </span>
                  </div>
                </div>

                {/* Info del doctor y especialidad */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-card-foreground mb-1 truncate">
                    {doctorName}
                  </h4>
                  <Badge className="mb-2 bg-info/10 text-info border-info/20 text-xs">
                    {slot.specialty.name}
                  </Badge>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{slot.clinic.name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{duration}</span>
                    </div>
                  </div>
                </div>

                {/* Fecha y hora */}
                <div className="flex-shrink-0 text-right">
                  <div className="bg-success/10 border border-success/20 rounded-lg p-3 mb-2">
                    <p className="text-xs text-muted-foreground">
                      {dateInfo.day}
                    </p>
                    <p className="text-lg font-bold text-success">
                      {dateInfo.time}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => onBookSlot(slot)}
                  >
                    Reservar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

