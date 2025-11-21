import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Appointment } from "@/types/appointment";
import { Clock, MoreVertical, Video } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AppointmentsListProps {
  appointments: Appointment[];
}

export const AppointmentsList: React.FC<AppointmentsListProps> = ({
  appointments,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-100";
      case "ATTENDED":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 hover:bg-green-100";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 hover:bg-yellow-100";
      case "CANCELLED":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 hover:bg-red-100";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-100";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "Confirmada";
      case "ATTENDED":
        return "Atendida";
      case "PENDING":
        return "Pendiente";
      case "CANCELLED":
        return "Cancelada";
      case "NO_SHOW":
        return "No Asistió";
      default:
        return status;
    }
  };

  return (
    <Card className="col-span-1 lg:col-span-2 border-none shadow-md h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-bold">Citas de Hoy</CardTitle>
        <Button variant="ghost" size="sm" className="text-blue-600">
          Ver todas
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay citas programadas para hoy.
            </div>
          ) : (
            appointments.map((appt) => (
              <div
                key={appt.id}
                className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
              >
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center justify-center w-16 h-16 bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-muted-foreground font-medium">
                      {appt.slot?.startAt
                        ? new Date(appt.slot.startAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "--:--"}
                    </span>
                    <Clock className="w-4 h-4 text-blue-500 my-1" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {appt.user?.firstName} {appt.user?.lastName}
                      </h3>
                      <Badge
                        className={`text-[10px] px-2 py-0.5 border-none ${getStatusColor(
                          appt.status
                        )}`}
                      >
                        {getStatusLabel(appt.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {appt.reason || "Sin motivo especificado"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {appt.status === "CONFIRMED" && (
                    <Button
                      size="sm"
                      className="hidden sm:flex bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Iniciar
                    </Button>
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Ver Detalles</DropdownMenuItem>
                      <DropdownMenuItem>Ver Historial</DropdownMenuItem>
                      {appt.status === "CONFIRMED" && (
                        <DropdownMenuItem className="text-blue-600">
                          Iniciar Consulta
                        </DropdownMenuItem>
                      )}
                      {appt.status !== "CANCELLED" &&
                        appt.status !== "ATTENDED" && (
                          <DropdownMenuItem className="text-red-600">
                            Cancelar Cita
                          </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};
