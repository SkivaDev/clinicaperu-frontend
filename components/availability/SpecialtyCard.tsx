"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  Brain, 
  Eye, 
  Bone, 
  Baby, 
  Activity,
  Stethoscope,
  Calendar,
  ChevronRight 
} from "lucide-react";
import { Specialty } from "@/types/specialty";
import { LucideIcon } from "lucide-react";

interface SpecialtyCardProps {
  specialty: Specialty;
  doctorCount: number;
  nextAvailableSlot?: string | null;
  onSelect: (specialtyId: string) => void;
}

// Mapeo de iconos por especialidad (puedes personalizarlo según tus necesidades)
const specialtyIcons: Record<string, LucideIcon> = {
  cardiología: Heart,
  cardiologia: Heart,
  neurología: Brain,
  neurologia: Brain,
  oftalmología: Eye,
  oftalmologia: Eye,
  traumatología: Bone,
  traumatologia: Bone,
  pediatría: Baby,
  pediatria: Baby,
  medicina: Activity,
  general: Stethoscope,
  default: Stethoscope,
};

function getSpecialtyIcon(specialtyName: string) {
  const normalized = specialtyName.toLowerCase();
  for (const [key, Icon] of Object.entries(specialtyIcons)) {
    if (normalized.includes(key)) {
      return Icon;
    }
  }
  return specialtyIcons.default;
}

export function SpecialtyCard({
  specialty,
  doctorCount,
  nextAvailableSlot,
  onSelect,
}: SpecialtyCardProps) {
  const Icon = getSpecialtyIcon(specialty.name);

  return (
    <Card className="group hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer border-l-4 border-l-primary/50 hover:border-l-primary">
      <CardContent className="p-6" onClick={() => onSelect(specialty.id)}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4 flex-1">
            {/* Icon */}
            <div className="p-3 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
              <Icon className="w-6 h-6 text-primary" />
            </div>

            {/* Info */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-card-foreground mb-1 group-hover:text-primary transition-colors">
                {specialty.name}
              </h3>
              {specialty.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {specialty.description}
                </p>
              )}
            </div>
          </div>

          {/* Arrow */}
          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
          <Badge variant="outline" className="bg-info/10 text-info border-info/20">
            {doctorCount} {doctorCount === 1 ? 'Doctor' : 'Doctores'}
          </Badge>

          {nextAvailableSlot && (
            <div className="flex items-center gap-1 text-sm text-success">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Disponible hoy</span>
            </div>
          )}
        </div>

        <Button
          className="w-full mt-4"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(specialty.id);
          }}
        >
          Ver Disponibilidad
        </Button>
      </CardContent>
    </Card>
  );
}

