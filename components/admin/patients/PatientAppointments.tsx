import React, { useState, useMemo } from "react";
import { Calendar, User, Building2, Stethoscope, FileText } from "lucide-react";
import { PatientAppointment, AppointmentStatus } from "@/types/patient";

interface PatientAppointmentsProps {
  appointments: PatientAppointment[];
}

export const PatientAppointments: React.FC<PatientAppointmentsProps> = ({
  appointments,
}) => {
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "all">("all");

  const filteredAppointments = useMemo(() => {
    if (statusFilter === "all") return appointments;
    return appointments.filter((apt) => apt.status === statusFilter);
  }, [appointments, statusFilter]);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("es-ES", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const getStatusBadge = (status: AppointmentStatus) => {
    const badges = {
      PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      CONFIRMED: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      ATTENDED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      CANCELLED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      NO_SHOW: "bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300",
    };

    const labels = {
      PENDING: "Pendiente",
      CONFIRMED: "Confirmada",
      ATTENDED: "Atendida",
      CANCELLED: "Cancelada",
      NO_SHOW: "No asistió",
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badges[status]}`}
      >
        {labels[status]}
      </span>
    );
  };

  if (appointments.length === 0) {
    return (
      <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Historial de Citas
        </h3>
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Este paciente no tiene citas registradas
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Historial de Citas
        </h3>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as AppointmentStatus | "all")}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">Todas</option>
          <option value="PENDING">Pendientes</option>
          <option value="CONFIRMED">Confirmadas</option>
          <option value="ATTENDED">Atendidas</option>
          <option value="CANCELLED">Canceladas</option>
          <option value="NO_SHOW">No asistió</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredAppointments.map((appointment) => {
          const { date, time } = formatDateTime(appointment.startAt);
          return (
            <div
              key={appointment.id}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-[#171B1E] transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {date} - {time}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Creada el {formatDateTime(appointment.createdAt).date}
                    </p>
                  </div>
                </div>
                {getStatusBadge(appointment.status)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-14">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Doctor</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {appointment.doctorName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Stethoscope className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Especialidad</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {appointment.specialty}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Clínica</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {appointment.clinic}
                    </p>
                  </div>
                </div>

                {appointment.reason && (
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Motivo</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {appointment.reason}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredAppointments.length === 0 && (
        <div className="text-center py-8">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No hay citas con el filtro seleccionado
          </p>
        </div>
      )}
    </div>
  );
};
