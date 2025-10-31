"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  X, 
  Filter, 
  ChevronDown,
  DollarSign,
  Clock,
  Calendar as CalendarIcon
} from "lucide-react";
import { Specialty } from "@/types/specialty";
import { cn } from "@/lib/utils";

export interface Filters {
  specialtyId: string;
  search: string;
  priceRange: [number, number];
  timeOfDay: 'all' | 'morning' | 'afternoon' | 'evening';
  date: string;
}

interface FiltersBarProps {
  specialties: Specialty[];
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onClear: () => void;
  isCompact?: boolean;
}

const timeOfDayOptions = [
  { value: 'all', label: 'Cualquier hora', icon: Clock },
  { value: 'morning', label: 'Mañana (8-12h)', icon: Clock },
  { value: 'afternoon', label: 'Tarde (12-18h)', icon: Clock },
  { value: 'evening', label: 'Noche (18-20h)', icon: Clock },
];

export function FiltersBar({
  specialties,
  filters,
  onFiltersChange,
  onClear,
  isCompact = false,
}: FiltersBarProps) {
  const [isExpanded, setIsExpanded] = useState(!isCompact);
  const [showSpecialtyDropdown, setShowSpecialtyDropdown] = useState(false);

  const activeFiltersCount = [
    filters.specialtyId,
    filters.search,
    filters.timeOfDay !== 'all',
    filters.date,
  ].filter(Boolean).length;

  const selectedSpecialty = specialties.find(s => s.id === filters.specialtyId);

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  if (isCompact && !isExpanded) {
    return (
      <div className="flex items-center gap-2 mb-4">
        <Button
          variant="outline"
          onClick={() => setIsExpanded(true)}
          className="gap-2"
        >
          <Filter className="w-4 h-4" />
          Filtros
          {activeFiltersCount > 0 && (
            <Badge className="ml-2 bg-primary text-primary-foreground">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
        
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <X className="w-4 h-4 mr-1" />
            Limpiar
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className="border-l-4 border-l-info animate-slide-down mb-6">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-info" />
            <h3 className="font-semibold text-card-foreground">Filtros de Búsqueda</h3>
            {activeFiltersCount > 0 && (
              <Badge className="bg-info/10 text-info border-info/20">
                {activeFiltersCount} activos
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={onClear}>
                <X className="w-4 h-4 mr-1" />
                Limpiar
              </Button>
            )}
            {isCompact && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(false)}
              >
                <ChevronDown className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Especialidad */}
          <div className="relative">
            <Label htmlFor="specialty">Especialidad</Label>
            <div className="relative mt-1">
              <button
                onClick={() => setShowSpecialtyDropdown(!showSpecialtyDropdown)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 rounded-md border border-input bg-background text-sm",
                  "hover:bg-muted/50 transition-colors",
                  filters.specialtyId && "border-primary bg-primary/5"
                )}
              >
                <span className={cn(
                  filters.specialtyId ? "text-card-foreground" : "text-muted-foreground"
                )}>
                  {selectedSpecialty?.name || "Todas las especialidades"}
                </span>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </button>

              {showSpecialtyDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowSpecialtyDropdown(false)}
                  />
                  <div className="absolute z-20 w-full mt-1 max-h-60 overflow-y-auto bg-background border border-border rounded-md shadow-lg">
                    <button
                      onClick={() => {
                        updateFilter('specialtyId', '');
                        setShowSpecialtyDropdown(false);
                      }}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-muted transition-colors"
                    >
                      Todas las especialidades
                    </button>
                    {specialties.map((specialty) => (
                      <button
                        key={specialty.id}
                        onClick={() => {
                          updateFilter('specialtyId', specialty.id);
                          setShowSpecialtyDropdown(false);
                        }}
                        className={cn(
                          "w-full px-3 py-2 text-left text-sm hover:bg-muted transition-colors",
                          filters.specialtyId === specialty.id && "bg-primary/10 font-medium"
                        )}
                      >
                        {specialty.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Búsqueda por nombre */}
          <div>
            <Label htmlFor="search">Buscar Doctor</Label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Nombre del doctor..."
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Horario del día */}
          <div>
            <Label>Horario</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {timeOfDayOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={filters.timeOfDay === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateFilter('timeOfDay', option.value as Filters['timeOfDay'])}
                  className="text-xs"
                >
                  {option.value === 'all' ? 'Todos' : option.label.split(' ')[0]}
                </Button>
              ))}
            </div>
          </div>

          {/* Fecha (opcional) */}
          <div>
            <Label htmlFor="date">Fecha Específica</Label>
            <div className="relative mt-1">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="date"
                type="date"
                value={filters.date}
                onChange={(e) => updateFilter('date', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Filtros activos */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
            <span className="text-sm text-muted-foreground">Filtros activos:</span>
            {filters.specialtyId && (
              <Badge
                variant="outline"
                className="gap-1 cursor-pointer hover:bg-destructive/10"
                onClick={() => updateFilter('specialtyId', '')}
              >
                {selectedSpecialty?.name}
                <X className="w-3 h-3" />
              </Badge>
            )}
            {filters.search && (
              <Badge
                variant="outline"
                className="gap-1 cursor-pointer hover:bg-destructive/10"
                onClick={() => updateFilter('search', '')}
              >
                Búsqueda: {filters.search}
                <X className="w-3 h-3" />
              </Badge>
            )}
            {filters.timeOfDay !== 'all' && (
              <Badge
                variant="outline"
                className="gap-1 cursor-pointer hover:bg-destructive/10"
                onClick={() => updateFilter('timeOfDay', 'all')}
              >
                {timeOfDayOptions.find(o => o.value === filters.timeOfDay)?.label}
                <X className="w-3 h-3" />
              </Badge>
            )}
            {filters.date && (
              <Badge
                variant="outline"
                className="gap-1 cursor-pointer hover:bg-destructive/10"
                onClick={() => updateFilter('date', '')}
              >
                Fecha: {filters.date}
                <X className="w-3 h-3" />
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

