"use client";

import { useState } from "react";
import { 
  Calendar, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Star,
  Download,
  Activity
} from "lucide-react";
import { useDoctorStatistics } from "@/hooks/useDoctorStatistics";
import { DateRange } from "@/types/statistics";
import { StatCard } from "@/components/doctor/StatCard";
import { AppointmentsChart } from "@/components/doctor/AppointmentsChart";
import { StatusComparisonChart } from "@/components/doctor/StatusComparisonChart";
import { UpcomingAppointmentsList } from "@/components/doctor/UpcomingAppointmentsList";
import { DateRangeSelector } from "@/components/doctor/DateRangeSelector";
import { StatisticsSkeleton } from "@/components/doctor/StatisticsSkeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
// import { useAuth } from "@/hooks/useAuth";

export default function DoctorStatisticsPage() {
  // const { user } = useAuth();
  const [dateRange, setDateRange] = useState<DateRange>("THIS_MONTH");
  const { statistics, isLoading, isError, error } = useDoctorStatistics({ dateRange });

  if (isLoading) {
    return <StatisticsSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Error al cargar estadísticas</CardTitle>
            <CardDescription>
              {error instanceof Error ? error.message : "Ocurrió un error inesperado"}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!statistics || !statistics.thisMonth || !statistics.lastSixMonths || !statistics.general) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No hay datos disponibles</CardTitle>
            <CardDescription>
              No se encontraron estadísticas para mostrar. Por favor, intenta más tarde.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const { thisMonth, lastSixMonths, general } = statistics;

  // Formatear moneda
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Estadísticas de Desempeño
          </h2>
          <p className="text-muted-foreground mt-1">
            Monitorea tu productividad y actividad médica
          </p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
          onClick={() => {
            // Placeholder para exportar PDF
            alert("Funcionalidad de exportación PDF - Próximamente");
          }}
        >
          <Download className="h-4 w-4" />
          Exportar PDF
        </button>
      </div>

      {/* Date Range Selector */}
      <DateRangeSelector value={dateRange} onChange={setDateRange} />

      {/* Hero Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Citas Este Mes"
          value={thisMonth.attended}
          icon={Calendar}
          description={`${thisMonth.cancelled} canceladas, ${thisMonth.noShows} no shows`}
        />
        
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasa de Ocupación</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonth.occupationRate.toFixed(1)}%</div>
            <Progress 
              value={thisMonth.occupationRate} 
              className="mt-3"
              indicatorClassName={
                thisMonth.occupationRate >= 80 
                  ? "bg-green-600 dark:bg-green-500" 
                  : thisMonth.occupationRate >= 50 
                  ? "bg-yellow-600 dark:bg-yellow-500" 
                  : "bg-red-600 dark:bg-red-500"
              }
            />
            <p className="text-xs text-muted-foreground mt-2">
              {thisMonth.occupationRate >= 80 
                ? "Excelente ocupación" 
                : thisMonth.occupationRate >= 50 
                ? "Ocupación moderada" 
                : "Baja ocupación"}
            </p>
          </CardContent>
        </Card>

        <StatCard
          title="Ingresos Estimados"
          value={formatCurrency(thisMonth.estimatedRevenue)}
          icon={DollarSign}
          description="Basado en citas atendidas"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <AppointmentsChart data={lastSixMonths.attendedByMonth} />
        <StatusComparisonChart
          attended={thisMonth.attended}
          cancelled={thisMonth.cancelled}
          noShows={thisMonth.noShows}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Pacientes Únicos y Rating */}
        <Card>
          <CardHeader>
            <CardTitle>Métricas Generales</CardTitle>
            <CardDescription>Estadísticas históricas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Pacientes Únicos</p>
                  <p className="text-xs text-muted-foreground">Total histórico</p>
                </div>
              </div>
              <div className="text-2xl font-bold">{general.totalUniquePatients}</div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Rating Promedio</p>
                  <p className="text-xs text-muted-foreground">Calificación de pacientes</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-2xl font-bold">
                  {general.averageRating > 0 ? general.averageRating.toFixed(1) : "N/A"}
                </span>
                {general.averageRating > 0 && (
                  <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-500 fill-current" />
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-blue-600 dark:text-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Tasa de No-Show</p>
                  <p className="text-xs text-muted-foreground">Este mes</p>
                </div>
              </div>
              <div className="text-2xl font-bold">
                {thisMonth.attended + thisMonth.noShows > 0
                  ? ((thisMonth.noShows / (thisMonth.attended + thisMonth.noShows)) * 100).toFixed(1)
                  : "0"}%
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Appointments */}
        <UpcomingAppointmentsList appointments={general.upcomingAppointments} />
      </div>

      {/* Auto-refresh indicator */}
      <div className="flex items-center justify-center">
        <p className="text-xs text-muted-foreground">
          Las estadísticas se actualizan automáticamente cada 5 minutos
        </p>
      </div>
    </div>
  );
}
