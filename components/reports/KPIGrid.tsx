"use client";

import {
  Users,
  DollarSign,
  Activity,
  TrendingUp,
  Clock,
  CalendarX,
  UserPlus,
  Percent,
} from "lucide-react";
import { StatsCard } from "./StatsCard";
import { useKPIs } from "@/hooks/useReports";
import { AppliedFilters } from "@/types/reports";
import { ReportError } from "./ReportError";

interface KPIGridProps {
  filters?: AppliedFilters;
}

export function KPIGrid({ filters }: KPIGridProps) {
  const { data, isLoading, error, refetch } = useKPIs(filters);

  if (error) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="col-span-full">
          <ReportError
            message="Error al cargar los indicadores. Por favor intenta de nuevo."
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-[120px] rounded-lg bg-muted animate-pulse"
          />
        ))}
      </div>
    );
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Ingresos Totales"
        value={`S/. ${data.totalRevenue.value.toLocaleString("es-PE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`}
        description={data.totalRevenue.description}
        icon={DollarSign}
        trend={{
          value: data.totalRevenue.growth,
          isPositive: data.totalRevenue.isPositive,
        }}
        delay={0.1}
      />
      <StatsCard
        title="Citas Totales"
        value={data.totalAppointments.value.toLocaleString("es-PE")}
        description={data.totalAppointments.description}
        icon={Activity}
        trend={{
          value: data.totalAppointments.growth,
          isPositive: data.totalAppointments.isPositive,
        }}
        delay={0.15}
      />
      <StatsCard
        title="Tasa de Ocupación"
        value={`${data.occupancyRate.value}%`}
        description={data.occupancyRate.description}
        icon={Percent}
        trend={{
          value: data.occupancyRate.growth,
          isPositive: data.occupancyRate.isPositive,
        }}
        delay={0.2}
      />
      <StatsCard
        title="Nuevos Pacientes"
        value={`+${data.newPatients.value}`}
        description={data.newPatients.description}
        icon={UserPlus}
        trend={{
          value: data.newPatients.growth,
          isPositive: data.newPatients.isPositive,
        }}
        delay={0.25}
      />
      <StatsCard
        title="Tiempo de Espera"
        value={`${data.avgWaitTime.value} min`}
        description={data.avgWaitTime.description}
        icon={Clock}
        trend={{
          value: data.avgWaitTime.growth,
          isPositive: data.avgWaitTime.isPositive,
        }}
        delay={0.3}
      />
      <StatsCard
        title="Tasa Cancelación"
        value={`${data.cancellationRate.value}%`}
        description={data.cancellationRate.description}
        icon={CalendarX}
        trend={{
          value: data.cancellationRate.growth,
          isPositive: data.cancellationRate.isPositive,
        }}
        delay={0.35}
      />
      <StatsCard
        title="Retención"
        value={`${data.retentionRate.value}%`}
        description={data.retentionRate.description}
        icon={TrendingUp}
        trend={{
          value: data.retentionRate.growth,
          isPositive: data.retentionRate.isPositive,
        }}
        delay={0.4}
      />
      <StatsCard
        title="Pacientes Activos"
        value={data.activePatients.value.toLocaleString("es-PE")}
        description={data.activePatients.description}
        icon={Users}
        trend={{
          value: data.activePatients.growth,
          isPositive: data.activePatients.isPositive,
        }}
        delay={0.45}
      />
    </div>
  );
}
