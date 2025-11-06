import React from "react";
import { Users, UserCheck, Calendar, TrendingUp } from "lucide-react";
import { PatientListItem } from "@/types/patient";

interface PatientStatsProps {
  patients: PatientListItem[];
}

export const PatientStats: React.FC<PatientStatsProps> = ({ patients }) => {
  const totalPatients = patients.length;
  const activePatients = patients.filter((p) => p.isActive).length;
  
  // Calcular pacientes nuevos este mes
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const newThisMonth = patients.filter(
    (p) => new Date(p.createdAt) >= firstDayOfMonth
  ).length;

  // Calcular promedio de citas por paciente
  const totalAppointments = patients.reduce(
    (sum, p) => sum + p.statistics.totalAppointments,
    0
  );
  const avgAppointments = totalPatients > 0 
    ? (totalAppointments / totalPatients).toFixed(1) 
    : "0";

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Total Pacientes</p>
            <p className="text-2xl font-bold text-gray-900">{totalPatients}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-green-100 rounded-lg">
            <UserCheck className="w-6 h-6 text-green-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Activos</p>
            <p className="text-2xl font-bold text-gray-900">{activePatients}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-purple-100 rounded-lg">
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Nuevos este mes</p>
            <p className="text-2xl font-bold text-gray-900">{newThisMonth}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-orange-100 rounded-lg">
            <Calendar className="w-6 h-6 text-orange-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Promedio de citas</p>
            <p className="text-2xl font-bold text-gray-900">{avgAppointments}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
