'use client';

import { MyDoctor } from '@/types/doctor';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Stethoscope, 
  Building2, 
  Star, 
  Calendar,
  Award,
  TrendingUp,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { getCdnUrl } from '@/lib/cdn';
import Image from 'next/image';

interface MyDoctorCardProps {
  doctor: MyDoctor;
}

/**
 * Card para mostrar un doctor con el que el paciente ha tenido citas
 * Incluye estadísticas personalizadas del historial con ese doctor
 */
export function MyDoctorCard({ doctor }: MyDoctorCardProps) {
  const router = useRouter();

  const doctorImageUrl = getCdnUrl(doctor.profileImage ?? '');

  const handleViewAvailability = () => {
    router.push(`/patient/availability?doctorId=${doctor.doctorId}`);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} className="w-4 h-4 fill-warning text-warning" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Star key={i} className="w-4 h-4 fill-warning/50 text-warning" />
        );
      } else {
        stars.push(
          <Star key={i} className="w-4 h-4 text-muted-foreground" />
        );
      }
    }
    return stars;
  };

  const getTimeAgo = (dateString?: string) => {
    if (!dateString) return 'Fecha no disponible';
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { addSuffix: true, locale: es });
    } catch {
      return 'Fecha no disponible';
    }
  };

  return (
    <Card className="hover:shadow-xl transition-all duration-300 border-l-4 border-l-success group">
      <CardContent className="p-6">
        {/* Header con foto y nombre */}
        <div className="flex items-start gap-4 mb-4">
          {/* Avatar/Foto */}
          <div className="flex-shrink-0 relative">
            {doctor.profileImage ? (
              <Image
                src={doctorImageUrl}
                alt={`Dr. ${doctor.fullName}`}
                width={48}
                height={48}
                className="w-16 h-16 rounded-full object-cover shadow-lg ring-2 ring-success/20"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-success to-info flex items-center justify-center text-white font-bold text-xl shadow-lg ring-2 ring-success/20">
                {doctor.firstName?.[0]}{doctor.lastName?.[0]}
              </div>
            )}
            {/* Badge de doctor frecuente */}
            <div className="absolute -bottom-1 -right-1 bg-success rounded-full p-1 shadow-md">
              <CheckCircle2 className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Info principal */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-card-foreground truncate group-hover:text-success transition-colors">
              Dr. {doctor.fullName}
            </h3>
            
            {/* Especialidad */}
            <div className="flex items-center gap-2 mt-1">
              <Stethoscope className="w-4 h-4 text-info flex-shrink-0" />
              <p className="text-sm text-muted-foreground truncate">
                {doctor.specialty}
              </p>
            </div>

            {/* CMP */}
            <div className="flex items-center gap-2 mt-1">
              <Award className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <p className="text-xs text-muted-foreground">
                CMP: {doctor.cmp}
              </p>
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
          <div className="flex items-center gap-1">
            {renderStars(doctor.rating)}
          </div>
          <span className="text-sm font-semibold text-card-foreground">
            {doctor.rating.toFixed(1)}
          </span>
        </div>

        {/* Estadísticas personalizadas */}
        <div className="space-y-3 mb-4">
          {/* Badge de consultas realizadas */}
          <div className="flex items-center justify-center p-3 bg-gradient-to-r from-success/10 to-info/10 border border-success/30 rounded-lg">
            <Badge variant="outline" className="text-success border-success/50 bg-success/5 px-3 py-1">
              <CheckCircle2 className="w-4 h-4 mr-1" />
              {doctor.statistics?.totalAppointments || 0} {doctor.statistics?.totalAppointments === 1 ? 'consulta realizada' : 'consultas realizadas'}
            </Badge>
          </div>

          {/* Última cita */}
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <Clock className="w-5 h-5 text-info flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">Última cita</p>
              <p className="text-sm font-medium text-card-foreground">
                {getTimeAgo(doctor.statistics?.lastAppointmentDate)}
              </p>
            </div>
          </div>

          {/* Clínica */}
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <Building2 className="w-5 h-5 text-info flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">Clínica</p>
              <p className="text-sm font-medium text-card-foreground truncate">
                {doctor.clinic}
              </p>
            </div>
          </div>

          {/* Grid de stats adicionales */}
          <div className="grid grid-cols-2 gap-3">
            {/* Experiencia */}
            {doctor.yearsOfExperience && (
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <TrendingUp className="w-5 h-5 text-success flex-shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Experiencia</p>
                  <p className="text-sm font-semibold text-card-foreground">
                    {doctor.yearsOfExperience} años
                  </p>
                </div>
              </div>
            )}

            {/* Citas atendidas */}
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Atendidas</p>
                <p className="text-sm font-semibold text-card-foreground">
                  {doctor.statistics?.attendedAppointments || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0">
        <Button 
          onClick={handleViewAvailability}
          className="w-full gap-2 group-hover:shadow-lg transition-all bg-success hover:bg-success/90 text-white"
          size="lg"
        >
          <Calendar className="w-4 h-4" />
          Ver Disponibilidad
        </Button>
      </CardFooter>
    </Card>
  );
}
