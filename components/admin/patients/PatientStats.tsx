import React from "react";
import { Users, UserCheck, Calendar, TrendingUp } from "lucide-react";
import { PatientListItem } from "@/types/patient";
import { Card, CardContent } from "@/components/ui/card";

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
      <Card className="border-l-4 border-l-info hover:shadow-xl transition-all duration-300 animate-slide-up">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Pacientes</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{totalPatients}</p>
            </div>
            <div className="p-3 bg-info/10 rounded-lg">
              <Users className="w-8 h-8 text-info" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-success hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.1s'}}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Activos</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{activePatients}</p>
            </div>
            <div className="p-3 bg-success/10 rounded-lg">
              <UserCheck className="w-8 h-8 text-success" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-primary hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Nuevos este mes</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{newThisMonth}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-lg">
              <TrendingUp className="w-8 h-8 text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-l-warning hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Promedio de citas</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{avgAppointments}</p>
            </div>
            <div className="p-3 bg-warning/10 rounded-lg">
              <Calendar className="w-8 h-8 text-warning" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
