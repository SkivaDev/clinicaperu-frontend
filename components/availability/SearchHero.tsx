"use client";

import { Search, Stethoscope, Heart, Brain, Eye, Baby, Bone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Specialty } from "@/types/specialty";
import { cn } from "@/lib/utils";

interface SearchHeroProps {
  specialties: Specialty[];
  onSelectSpecialty: (specialtyId: string) => void;
  selectedSpecialtyId?: string;
}

// Especialidades comunes con iconos
const commonSpecialties = [
  { keywords: ['medicina general', 'medicina general', 'corazón'], icon: Heart, label: 'Medicina General' },
  { keywords: ['neurología', 'neurologia', 'cerebro'], icon: Brain, label: 'Neurología' },
  { keywords: ['oftalmología', 'oftalmologia', 'ojos', 'vista'], icon: Eye, label: 'Oftalmología' },
  { keywords: ['pediatría', 'pediatria', 'niños'], icon: Baby, label: 'Pediatría' },
  { keywords: ['traumatología', 'traumatologia', 'huesos'], icon: Bone, label: 'Traumatología' },
];

export function SearchHero({
  specialties,
  onSelectSpecialty,
  selectedSpecialtyId,
}: SearchHeroProps) {
  // Filtrar las especialidades más comunes disponibles
  const availableCommonSpecialties = commonSpecialties
    .map((common) => {
      const specialty = specialties.find((s) =>
        common.keywords.some((keyword) =>
          s.name.toLowerCase().includes(keyword.toLowerCase())
        )
      );
      return specialty ? { ...common, specialty } : null;
    })
    .filter(Boolean)
    .slice(0, 5); // Máximo 5 especialidades destacadas

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 via-info/10 to-success/10 p-8 mb-6 animate-slide-down">
      {/* Patrón de fondo sutil */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-primary/20 rounded-lg">
            <Stethoscope className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
              Encuentra tu Cita Médica
            </h1>
            <p className="text-muted-foreground mt-1">
              Reserva con los mejores especialistas de forma rápida y sencilla
            </p>
          </div>
        </div>

        {/* Botones de especialidades comunes */}
        {availableCommonSpecialties.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-medium text-muted-foreground mb-3">
              Especialidades populares:
            </p>
            <div className="flex flex-wrap gap-2">
              {availableCommonSpecialties.map((item) => {
                const Icon = item!.icon;
                const specialty = item!.specialty;
                const isSelected = selectedSpecialtyId === specialty.id;

                return (
                  <Button
                    key={specialty.id}
                    variant={isSelected ? "default" : "outline"}
                    className={cn(
                      "gap-2 transition-all",
                      isSelected && "ring-2 ring-primary ring-offset-2"
                    )}
                    onClick={() => onSelectSpecialty(specialty.id)}
                  >
                    <Icon className="w-4 h-4" />
                    {specialty.name}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {/* Info adicional */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
              <span className="text-success font-bold">✓</span>
            </div>
            <div>
              <p className="font-medium text-card-foreground">Confirmación Inmediata</p>
              <p className="text-xs text-muted-foreground">Reserva en segundos</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-info/20 flex items-center justify-center">
              <span className="text-info font-bold">🕒</span>
            </div>
            <div>
              <p className="font-medium text-card-foreground">Horarios Flexibles</p>
              <p className="text-xs text-muted-foreground">Encuentra el mejor momento</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
              <span className="text-warning font-bold">⭐</span>
            </div>
            <div>
              <p className="font-medium text-card-foreground">Especialistas Calificados</p>
              <p className="text-xs text-muted-foreground">Los mejores profesionales</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

