"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  Clock, 
  Star, 
  TrendingUp, 
  MapPin,
  Award,
  DollarSign
} from "lucide-react";
import { PublicDoctor } from "@/types/doctor";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import Image from "next/image";
import { useState, useMemo } from "react";

interface DoctorCardProps {
  doctor: PublicDoctor;
  nextAvailableSlot?: {
    id: string;
    startAt: string;
    endAt: string;
  } | null;
  onViewSchedule: (doctorId: string) => void;
  onBookNow?: (doctorId: string, slotId: string) => void;
}

export function DoctorCard({
  doctor,
  nextAvailableSlot,
  onViewSchedule,
  onBookNow,
}: DoctorCardProps) {
  const fullName = `Dr. ${doctor.user.firstName} ${doctor.user.lastName}`;
  const hasAvailableSlot = !!nextAvailableSlot;

  // Construye una URL de imagen válida o retorna null si no es válida
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const [imageError, setImageError] = useState(false);

  const imageSrc = useMemo(() => {
    if (!doctor.user.profileImage) return null;
    const raw = doctor.user.profileImage.trim();
    if (!raw) return null;
    // Ya es absoluta o raíz del sitio
    if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
      return raw;
    }
    // Si es ruta relativa tipo "uploads/..." la normalizamos con la base del backend
    return `${API_BASE_URL}/${raw.replace(/^\.?\//, "")}`;
  }, [doctor.user.profileImage, API_BASE_URL]);

  const formatNextSlot = () => {
    if (!nextAvailableSlot) return null;
    
    try {
      const date = parseISO(nextAvailableSlot.startAt);
      const today = new Date();
      const isToday = date.toDateString() === today.toDateString();
      
      if (isToday) {
        return `Hoy ${format(date, "HH:mm", { locale: es })}`;
      }
      return format(date, "dd MMM HH:mm", { locale: es });
    } catch (error) {
      return null;
    }
  };

  const nextSlotText = formatNextSlot();

  return (
    <Card className="group hover:shadow-xl transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative">
            {imageSrc && !imageError ? (
              <Image
                src={imageSrc}
                alt={fullName}
                width={80}
                height={80}
                unoptimized
                onError={() => setImageError(true)}
                className="rounded-lg object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="text-2xl font-bold text-primary">
                  {doctor.user.firstName[0]}{doctor.user.lastName[0]}
                </span>
              </div>
            )}
            
            {/* Badge de disponibilidad */}
            {hasAvailableSlot && (
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-success rounded-full border-2 border-background animate-pulse" />
            )}
          </div>

          {/* Info Principal */}
          <div className="flex-1">
            <h3 className="text-lg font-bold text-card-foreground mb-1 group-hover:text-primary transition-colors">
              {fullName}
            </h3>
            
            <Badge className="mb-2 bg-info/10 text-info border-info/20">
              {doctor.specialty.name}
            </Badge>

            {/* CMP y Rating */}
            <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
              <div className="flex items-center gap-1">
                <Award className="w-3 h-3" />
                <span>CMP {doctor.cmp}</span>
              </div>
              
              {doctor.rating !== null && doctor.rating > 0 && (
                <div className="flex items-center gap-1 text-warning">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="font-medium">{doctor.rating.toFixed(1)}</span>
                </div>
              )}

              {doctor.yearsOfExperience && doctor.yearsOfExperience > 0 && (
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>{doctor.yearsOfExperience} años</span>
                </div>
              )}
            </div>

            {/* Clínica y Precio */}
            <div className="flex items-center gap-4 text-sm mb-3">
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="w-3 h-3" />
                <span className="line-clamp-1">{doctor.clinic.name}</span>
              </div>
              
              {doctor.consultationPrice && (
                <div className="flex items-center gap-1 text-card-foreground font-semibold">
                  <DollarSign className="w-3 h-3" />
                  <span>S/ {doctor.consultationPrice.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Próximo disponible */}
            {hasAvailableSlot && nextSlotText ? (
              <div className="flex items-center gap-2 p-3 bg-success/10 border border-success/20 rounded-lg mb-3">
                <Clock className="w-4 h-4 text-success" />
                <div>
                  <p className="text-xs text-muted-foreground">Próximo disponible</p>
                  <p className="text-sm font-bold text-success">{nextSlotText}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg mb-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Ver horarios disponibles
                </p>
              </div>
            )}

            {/* Acciones */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onViewSchedule(doctor.id)}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Ver Horarios
              </Button>
              
              {hasAvailableSlot && onBookNow && nextAvailableSlot && (
                <Button
                  className="flex-1"
                  onClick={() => onBookNow(doctor.id, nextAvailableSlot.id)}
                >
                  Reservar Ahora
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Estadística de pacientes */}
        {doctor.attendedPatients > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              Ha atendido a <span className="font-semibold text-card-foreground">{doctor.attendedPatients}</span> pacientes
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

