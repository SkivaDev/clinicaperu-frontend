'use client';

import { Appointment } from '@/types/appointment';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar,
  Clock,
  User,
  Stethoscope,
  FileText,
  AlertCircle,
  Ban,
  RefreshCw,
  Eye,
  CreditCard
} from 'lucide-react';
import { format, isPast, differenceInHours } from 'date-fns';
import { es } from 'date-fns/locale';
import { getCdnUrl } from '@/lib/cdn';
import Image from 'next/image';

interface AppointmentCardProps {
  appointment: Appointment;
  onViewDetail: () => void;
  onCancel: () => void;
  onReschedule: () => void;
  onPay?: () => void;
}

export function AppointmentCard({ 
  appointment, 
  onViewDetail, 
  onCancel, 
  onReschedule,
  onPay
}: AppointmentCardProps) {
  
  // Verificar si la cita es pasada
  const isAppointmentPast = appointment.slot ? isPast(new Date(appointment.slot.startAt)) : false;
  
  // Verificar si se puede cancelar/reprogramar (más de 24 horas de anticipación)
  const canModify = appointment.slot 
    ? differenceInHours(new Date(appointment.slot.startAt), new Date()) > 24
    : false;

  // Verificar si hay pago pendiente
  const isPendingPayment = appointment.status === 'PENDING' && 
                           appointment.payment?.status === 'PENDING';

  // Solo permitir cancelar/reprogramar si está PENDING o CONFIRMED
  const isModifiable = (appointment.status === 'PENDING' || appointment.status === 'CONFIRMED') && canModify && !isAppointmentPast;

  // Generar URL de la imagen del doctor
  const doctorImageUrl = getCdnUrl(appointment.doctor?.user?.profileImage ?? '');

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { label: 'Pendiente', className: 'bg-warning/10 text-warning border-warning/20' },
      CONFIRMED: { label: 'Confirmada', className: 'bg-info/10 text-info border-info/20' },
      ATTENDED: { label: 'Atendida', className: 'bg-success/10 text-success border-success/20' },
      CANCELLED: { label: 'Cancelada', className: 'bg-error/10 text-error border-error/20' },
      NO_SHOW: { label: 'No asistió', className: 'bg-error/10 text-error border-error/20' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING;
    
    return (
      <Badge variant="outline" className={`font-medium ${config.className}`}>
        {config.label}
      </Badge>
    );
  };

  if (!appointment.slot) {
    return null;
  }

  return (
    <Card className="hover:shadow-xl transition-all duration-300 border-l-4 border-l-primary group">
      <CardContent className="p-6">
        {/* Header con doctor */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4 flex-1">
            {/* Avatar del doctor */}
            <div className="flex-shrink-0">
              {appointment.doctor?.user?.profileImage ? (
                <Image
                  src={doctorImageUrl}
                  alt={`Dr. ${appointment.doctor.user.firstName} ${appointment.doctor.user.lastName}`}
                  width={48}
                  height={48}
                  className="w-14 h-14 rounded-full object-cover shadow-lg"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {appointment.doctor?.user?.firstName?.[0]}{appointment.doctor?.user?.lastName?.[0]}
                </div>
              )}
            </div>

            {/* Info del doctor */}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-card-foreground truncate">
                Dr. {appointment.doctor?.user?.firstName} {appointment.doctor?.user?.lastName}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Stethoscope className="w-4 h-4 text-info flex-shrink-0" />
                <p className="text-sm text-muted-foreground truncate">
                  {appointment.doctor?.specialty?.name}
                </p>
              </div>
            </div>
          </div>

          {/* Badge de estado */}
          <div className="flex-shrink-0">
            {getStatusBadge(appointment.status)}
          </div>
        </div>

        {/* Información de la cita */}
        <div className="space-y-3">
          {/* Fecha y hora */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Calendar className="w-5 h-5 text-info flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Fecha</p>
                <p className="text-sm font-semibold text-card-foreground">
                  {format(new Date(appointment.slot.startAt), 'PPP', { locale: es })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Clock className="w-5 h-5 text-info flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Horario</p>
                <p className="text-sm font-semibold text-card-foreground">
                  {format(new Date(appointment.slot.startAt), 'p', { locale: es })}
                </p>
              </div>
            </div>
          </div>

          {/* Motivo */}
          {appointment.reason && (
            <div className="flex items-start gap-3 p-3 bg-gradient-to-r from-primary/5 to-info/5 border border-primary/20 rounded-lg">
              <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">Motivo de consulta</p>
                <p className="text-sm text-card-foreground line-clamp-2">
                  {appointment.reason}
                </p>
              </div>
            </div>
          )}

          {/* Advertencia si no se puede modificar */}
          {!canModify && !isAppointmentPast && (appointment.status === 'PENDING' || appointment.status === 'CONFIRMED') && (
            <div className="flex items-start gap-2 p-3 bg-warning/10 border border-warning/20 rounded-lg">
              <AlertCircle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                No se puede cancelar o reprogramar citas con menos de 24 horas de anticipación
              </p>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0 flex gap-2 flex-wrap">
        {/* Botón Pagar (Prioridad Alta) */}
        {isPendingPayment && onPay && (
          <Button
            onClick={onPay}
            className="w-full mb-2 gap-2 bg-gradient-to-r from-primary to-info hover:shadow-lg transition-all duration-300"
          >
            <CreditCard className="w-4 h-4" />
            Completar Pago
          </Button>
        )}

        {/* Botón Ver detalle */}
        <Button
          variant="outline"
          onClick={onViewDetail}
          className="flex-1 gap-2"
        >
          <Eye className="w-4 h-4" />
          Ver detalle
        </Button>

        {/* Botón Reprogramar */}
        {isModifiable && (
          <Button
            variant="outline"
            onClick={onReschedule}
            className="flex-1 gap-2 text-info border-info hover:bg-info/10"
          >
            <RefreshCw className="w-4 h-4" />
            Reprogramar
          </Button>
        )}

        {/* Botón Cancelar */}
        {isModifiable && (
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1 gap-2 text-error border-error hover:bg-error/10"
          >
            <Ban className="w-4 h-4" />
            Cancelar
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
