'use client';

import { Schedule } from '@/types/schedule';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Edit, Ban, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ScheduleListProps {
  schedules: Schedule[];
  onEdit: (schedule: Schedule) => void;
  onDeactivate: (schedule: Schedule) => void;
}

const DAY_NAMES: Record<number, string> = {
  0: 'Domingo',
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
};

export function ScheduleList({ schedules, onEdit, onDeactivate }: ScheduleListProps) {
  // Agrupar schedules por día
  const schedulesByDay = schedules.reduce((acc, schedule) => {
    const day = schedule.dayOfWeek;
    if (!acc[day]) {
      acc[day] = [];
    }
    acc[day].push(schedule);
    return acc;
  }, {} as Record<number, Schedule[]>);

  // Ordenar días (Lunes a Sábado)
  const sortedDays = Object.keys(schedulesByDay)
    .map(Number)
    .sort((a, b) => {
      // Ordenar: 1-6 (Lunes a Sábado), luego 0 (Domingo) al final
      if (a === 0) return 1;
      if (b === 0) return -1;
      return a - b;
    });

  if (schedules.length === 0) {
    return (
      <Card className="border-l-4 border-l-warning">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-card-foreground mb-2">
            No hay horarios configurados
          </h3>
          <p className="text-muted-foreground text-center">
            Agrega tu primer horario para comenzar a recibir citas
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {sortedDays.map((day) => (
        <div key={day} className="space-y-3">
          <h3 className="text-lg font-semibold text-card-foreground flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            {DAY_NAMES[day]}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schedulesByDay[day].map((schedule, index) => (
              <Card
                key={schedule.id}
                className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-primary animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <CardContent className="p-6 space-y-4">
                  {/* Header con estado */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-info" />
                      <div>
                        <p className="text-sm font-semibold text-card-foreground">
                          {schedule.startTime} - {schedule.endTime}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Slots de {schedule.slotMinutes} min
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={schedule.isActive ? 'bg-success/10 text-success border-success/20' : 'bg-error/10 text-error border-error/20'}
                    >
                      {schedule.isActive ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </div>

                  {/* Fechas efectivas */}
                  {(schedule.effectiveFrom || schedule.effectiveTo) && (
                    <div className="p-3 bg-muted/50 rounded-lg space-y-1">
                      <p className="text-xs text-muted-foreground">Fechas efectivas:</p>
                      {schedule.effectiveFrom && (
                        <p className="text-sm text-card-foreground">
                          Desde: {format(new Date(schedule.effectiveFrom), 'PPP', { locale: es })}
                        </p>
                      )}
                      {schedule.effectiveTo && (
                        <p className="text-sm text-card-foreground">
                          Hasta: {format(new Date(schedule.effectiveTo), 'PPP', { locale: es })}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Botones de acción */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(schedule)}
                      className="flex-1 gap-2 text-info border-info hover:bg-info/10"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onDeactivate(schedule)}
                      disabled={!schedule.isActive}
                      className="flex-1 gap-2 text-error border-error hover:bg-error/10 disabled:opacity-50"
                    >
                      <Ban className="w-4 h-4" />
                      Desactivar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
