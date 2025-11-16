'use client';

import { Doctor, PublicDoctor } from '@/types/doctor';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Stethoscope, 
  Building2, 
  Star, 
  Calendar,
  DollarSign,
  Award,
  TrendingUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getCdnUrl } from '@/lib/cdn';
import Image from 'next/image';

interface DoctorCardProps {
  doctor: PublicDoctor;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const router = useRouter();

  const doctorImageUrl = getCdnUrl(doctor.user.profileImage ?? '');

  const handleViewAvailability = () => {
    router.push(`/patient/availability?doctorId=${doctor.id}`);
  };

  const formatPrice = (price: number | null | undefined) => {
    if (!price) return 'Consultar';
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(price);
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

  return (
    <Card className="hover:shadow-xl transition-all duration-300 border-l-4 border-l-primary group">
      <CardContent className="p-6">
        {/* Header con foto y nombre */}
        <div className="flex items-start gap-4 mb-4">
          {/* Avatar/Foto */}
          <div className="flex-shrink-0">
            {doctor.user.profileImage ? (
              <Image
                src={doctorImageUrl}
                alt={`Dr. ${doctor.user.firstName} ${doctor.user.lastName}`}
                width={48}
                height={48}
                className="w-16 h-16 rounded-full object-cover shadow-lg"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {doctor.user.firstName[0]}{doctor.user.lastName[0]}
              </div>
            )}
          </div>

          {/* Info principal */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-card-foreground truncate group-hover:text-primary transition-colors">
              Dr. {doctor.user.firstName} {doctor.user.lastName}
            </h3>
            
            {/* Especialidad */}
            <div className="flex items-center gap-2 mt-1">
              <Stethoscope className="w-4 h-4 text-info flex-shrink-0" />
              <p className="text-sm text-muted-foreground truncate">
                {doctor.specialty.name}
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
            {renderStars(doctor.rating ?? 0)}
          </div>
          <span className="text-sm font-semibold text-card-foreground">
            {(doctor.rating ?? 0).toFixed(1)}
          </span>
          <span className="text-xs text-muted-foreground">
            ({doctor.attendedPatients} pacientes)
          </span>
        </div>

        {/* Información adicional */}
        <div className="space-y-3">
          {/* Clínica */}
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <Building2 className="w-5 h-5 text-info flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">Clínica</p>
              <p className="text-sm font-medium text-card-foreground truncate">
                {doctor.clinic.name}
              </p>
              {doctor.clinic.address && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {doctor.clinic.address}
                </p>
              )}
            </div>
          </div>

          {/* Grid de stats */}
          <div className="grid grid-cols-2 gap-3">
            {/* Experiencia */}
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-success flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Experiencia</p>
                <p className="text-sm font-semibold text-card-foreground">
                  {doctor.yearsOfExperience || 0} años
                </p>
              </div>
            </div>

            {/* Precio */}
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <DollarSign className="w-5 h-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Consulta</p>
                <p className="text-sm font-semibold text-card-foreground">
                  {formatPrice(doctor.consultationPrice)}
                </p>
              </div>
            </div>
          </div>

          {/* Estadísticas de pacientes */}
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-primary/5 to-info/5 border border-primary/20 rounded-lg">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">Pacientes atendidos:</span>
            </div>
            <span className="text-sm font-bold text-primary">
              {doctor.attendedPatients}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0">
        <Button 
          onClick={handleViewAvailability}
          className="w-full gap-2 group-hover:shadow-lg transition-all text-white"
          size="lg"
        >
          <Calendar className="w-4 h-4" />
          Ver Disponibilidad
        </Button>
      </CardFooter>
    </Card>
  );
}
