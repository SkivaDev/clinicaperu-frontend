"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X } from "lucide-react";

export function ReportFilters() {
  return (
    <div className="flex flex-wrap items-center gap-2 p-4 bg-card border rounded-lg shadow-sm">
      <div className="flex items-center gap-2 mr-auto">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Filtros:</span>
      </div>

      <Select>
        <SelectTrigger className="w-[180px] h-8 text-xs">
          <SelectValue placeholder="Doctor" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los doctores</SelectItem>
          <SelectItem value="dr-perez">Dr. Juan Perez</SelectItem>
          <SelectItem value="dra-rodriguez">Dra. Maria Rodriguez</SelectItem>
        </SelectContent>
      </Select>

      <Select>
        <SelectTrigger className="w-[180px] h-8 text-xs">
          <SelectValue placeholder="Especialidad" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas las especialidades</SelectItem>
          <SelectItem value="cardio">Cardiología</SelectItem>
          <SelectItem value="pediatria">Pediatría</SelectItem>
        </SelectContent>
      </Select>

      <Select>
        <SelectTrigger className="w-[150px] h-8 text-xs">
          <SelectValue placeholder="Estado Cita" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="completed">Completada</SelectItem>
          <SelectItem value="pending">Pendiente</SelectItem>
          <SelectItem value="cancelled">Cancelada</SelectItem>
        </SelectContent>
      </Select>

      <Select>
        <SelectTrigger className="w-[150px] h-8 text-xs">
          <SelectValue placeholder="Método Pago" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="cash">Efectivo</SelectItem>
          <SelectItem value="card">Tarjeta</SelectItem>
        </SelectContent>
      </Select>

      <Button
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
