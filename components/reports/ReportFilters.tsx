"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X, Check } from "lucide-react";
import { ReportFiltersState } from "@/types/reports";
import { useFilterOptions } from "@/hooks/useReports";
import { Skeleton } from "@/components/ui/skeleton";

interface ReportFiltersProps {
  filters: ReportFiltersState;
  onFiltersChange: (filters: ReportFiltersState) => void;
  onApply: () => void;
  onClear: () => void;
}

export function ReportFilters({
  filters,
  onFiltersChange,
  onApply,
  onClear,
}: ReportFiltersProps) {
  const { data: filterOptions, isLoading } = useFilterOptions();

  const handleFilterChange = (key: keyof ReportFiltersState, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value === "all" ? undefined : value,
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-wrap items-center gap-2 p-4 bg-card border rounded-lg shadow-sm">
        <div className="flex items-center gap-2 mr-auto">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filtros:</span>
        </div>
        <Skeleton className="h-8 w-[180px]" />
        <Skeleton className="h-8 w-[180px]" />
        <Skeleton className="h-8 w-[150px]" />
        <Skeleton className="h-8 w-[150px]" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 p-4 bg-card border rounded-lg shadow-sm">
      <div className="flex items-center gap-2 mr-auto">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Filtros:</span>
      </div>

      <Select
        value={filters.doctorId || "all"}
        onValueChange={(value) => handleFilterChange("doctorId", value)}
      >
        <SelectTrigger className="w-[180px] h-8 text-xs">
          <SelectValue placeholder="Doctor" />
        </SelectTrigger>
        <SelectContent className="backdrop-blur-md">
          <SelectItem value="all">Todos los doctores</SelectItem>
          {filterOptions?.doctors.map((doctor) => (
            <SelectItem key={doctor.id} value={doctor.id}>
              {doctor.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.specialtyId || "all"}
        onValueChange={(value) => handleFilterChange("specialtyId", value)}
      >
        <SelectTrigger className="w-[180px] h-8 text-xs">
          <SelectValue placeholder="Especialidad" />
        </SelectTrigger>
        <SelectContent className="backdrop-blur-md">
          <SelectItem value="all">Todas las especialidades</SelectItem>
          {filterOptions?.specialties.map((specialty) => (
            <SelectItem key={specialty.id} value={specialty.id}>
              {specialty.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.appointmentStatus || "all"}
        onValueChange={(value) =>
          handleFilterChange("appointmentStatus", value)
        }
      >
        <SelectTrigger className="w-[150px] h-8 text-xs">
          <SelectValue placeholder="Estado Cita" />
        </SelectTrigger>
        <SelectContent className="backdrop-blur-md">
          <SelectItem value="all">Todos</SelectItem>
          {filterOptions?.appointmentStatuses.map((status) => (
            <SelectItem key={status} value={status}>
              {status}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.paymentMethod || "all"}
        onValueChange={(value) => handleFilterChange("paymentMethod", value)}
      >
        <SelectTrigger className="w-[150px] h-8 text-xs">
          <SelectValue placeholder="Método Pago" />
        </SelectTrigger>
        <SelectContent className="backdrop-blur-md">
          <SelectItem value="all">Todos</SelectItem>
          {filterOptions?.paymentMethods.map((method) => (
            <SelectItem key={method} value={method}>
              {method}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        onClick={onApply}
        size="sm"
        className="h-8 px-3 bg-primary text-white hover:bg-primary/90 hover:text-white/90"
      >
        <Check className="h-4 w-4 mr-1" />
        Aplicar
      </Button>

      <Button
        onClick={onClear}
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4 mr-1" />
        Limpiar
      </Button>
    </div>
  );
}
