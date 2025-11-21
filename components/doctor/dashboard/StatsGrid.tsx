import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CalendarCheck, FileText, Star } from "lucide-react";

interface StatsGridProps {
  stats: {
    appointmentsToday: number;
    pendingReports: number;
    totalPatients: number;
    rating: number;
  };
}

export const StatsGrid: React.FC<StatsGridProps> = ({ stats }) => {
  const statItems = [
    {
      title: "Citas Hoy",
      value: stats.appointmentsToday,
      icon: CalendarCheck,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "Reportes Pendientes",
      value: stats.pendingReports,
      icon: FileText,
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
    {
      title: "Total Pacientes",
      value: stats.totalPatients,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      title: "Calificación",
      value: stats.rating.toFixed(1),
      icon: Star,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
      {statItems.map((item, index) => (
        <Card
          key={index}
          className="border-none shadow-md hover:shadow-lg transition-shadow"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {item.title}
            </CardTitle>
            <div className={`p-2 rounded-full ${item.bgColor}`}>
              <item.icon className={`h-4 w-4 ${item.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{item.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {index === 0 && "Programadas para hoy"}
              {index === 1 && "Requieren atención"}
              {index === 2 && "Histórico total"}
              {index === 3 && "Promedio general"}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
