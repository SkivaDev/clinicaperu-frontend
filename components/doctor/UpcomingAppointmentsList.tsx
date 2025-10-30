import { Calendar, Clock, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { UpcomingAppointment } from "@/types/statistics";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

interface UpcomingAppointmentsListProps {
  appointments: UpcomingAppointment[];
}

export function UpcomingAppointmentsList({ appointments }: UpcomingAppointmentsListProps) {
  if (appointments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Próximas Citas</CardTitle>
          <CardDescription>Siguientes 7 días</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              No tienes citas programadas para los próximos 7 días
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Próximas Citas</CardTitle>
        <CardDescription>Siguientes 7 días</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {appointments.map((appointment) => {
            const appointmentDate = parseISO(appointment.date);
            
            return (
              <div
                key={appointment.id}
                className="flex items-start space-x-4 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
              >
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {appointment.patientName}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3 mr-1" />
                      {format(appointmentDate, "dd MMM yyyy", { locale: es })}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {appointment.time}
                    </div>
                  </div>
                  {appointment.reason && (
                    <p className="text-xs text-muted-foreground mt-1 truncate">
                      {appointment.reason}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
