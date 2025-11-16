"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, User, Activity, AlertCircle, CheckCircle, XCircle, ChevronRight, Bell, MapPin, Phone, Search, Plus, FileText } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAppointments } from '@/hooks/useAppointments';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { CancelAppointmentModal } from '@/components/patient/CancelAppointmentModal';
import { RescheduleAppointmentModal } from '@/components/patient/RescheduleAppointmentModal';
import { Appointment } from '@/types/appointment';
import { format, isPast, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';
import Image from 'next/image';
import { getCdnUrl } from '@/lib/cdn';

const PatientDashboard = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { appointments, isLoading } = useAppointments();
  const { cancelAppointment, rescheduleAppointment, isCancelling, isRescheduling } = useAppointmentMutations();
  
  // Estado para manejar el tiempo en el cliente y evitar hydration mismatch
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setCurrentTime(new Date().toLocaleTimeString('es-PE'));
    
    // Actualizar el tiempo cada segundo
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('es-PE'));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Estados para modales
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);

  // Filtrar citas
  const upcomingAppointments = appointments
    .filter(apt => ['PENDING', 'CONFIRMED'].includes(apt.status))
    .filter(apt => apt.slot && !isPast(new Date(apt.slot.startAt)))
    .sort((a, b) => {
      if (!a.slot || !b.slot) return 0;
      return new Date(a.slot.startAt).getTime() - new Date(b.slot.startAt).getTime();
    })
    .slice(0, 3); // Solo mostrar las próximas 3

  const recentAppointments = appointments
    .filter(apt => ['ATTENDED', 'CANCELLED', 'NO_SHOW'].includes(apt.status) || (apt.slot && isPast(new Date(apt.slot.startAt))))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5); // Últimas 5 citas

  // Calcular estadísticas
  const stats = {
    totalAppointments: appointments.length,
    upcomingAppointments: upcomingAppointments.length,
    completedAppointments: appointments.filter(apt => apt.status === 'ATTENDED').length,
    cancelledAppointments: appointments.filter(apt => apt.status === 'CANCELLED').length
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      CONFIRMED: "bg-success/10 text-success border-success/20",
      PENDING: "bg-warning/10 text-warning border-warning/20",
      ATTENDED: "bg-info/10 text-info border-info/20",
      CANCELLED: "bg-error/10 text-error border-error/20",
      NO_SHOW: "bg-muted/10 text-muted-foreground border-muted/20"
    };
    return colors[status] || colors.PENDING;
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, any> = {
      CONFIRMED: CheckCircle,
      PENDING: Clock,
      ATTENDED: CheckCircle,
      CANCELLED: XCircle,
      NO_SHOW: AlertCircle
    };
    const Icon = icons[status] || Clock;
    return <Icon className="w-4 h-4" />;
  };

  const getStatusText = (status: string) => {
    const texts: Record<string, string> = {
      CONFIRMED: "Confirmada",
      PENDING: "Pendiente",
      ATTENDED: "Atendida",
      CANCELLED: "Cancelada",
      NO_SHOW: "No asistió"
    };
    return texts[status] || status;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return "Hoy";
    if (isTomorrow) return "Mañana";

    return date.toLocaleDateString('es-PE', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
  };

  const getDaysUntil = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Funciones para manejar acciones
  const handleViewAppointmentDetail = (appointment: Appointment) => {
    // Aquí puedes implementar navegación a detalles o modal
    console.log('Ver detalle de cita:', appointment);
  };

  const handleCancelAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setCancelModalOpen(true);
  };

  const handleRescheduleAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRescheduleModalOpen(true);
  };

  const handleConfirmCancel = () => {
    if (selectedAppointment) {
      cancelAppointment(selectedAppointment.id);
      setCancelModalOpen(false);
      setSelectedAppointment(null);
    }
  };

  const handleConfirmReschedule = (newSlotId: string) => {
    if (selectedAppointment) {
      rescheduleAppointment({ appointmentId: selectedAppointment.id, newSlotId });
      setRescheduleModalOpen(false);
      setSelectedAppointment(null);
    }
  };

  // Funciones de navegación
  const handleNewAppointment = () => {
    router.push('/patient/availability');
  };

  const handleViewAllAppointments = () => {
    router.push('/patient/appointments');
  };
  
  const handleFindSpecialist = () => {
    router.push('/patient/search-doctors');
  };

  const handleViewHistory = () => {
    router.push('/patient/appointments');
  };

  const handleMyDoctors = () => {
    router.push('/patient/my-doctors');
  };

  const handleMedicalHistory = () => {
    router.push('/patient/medical-history');
  };

  return (
    <div className="space-y-6 bg-background text-foreground">
      <div className="flex items-center justify-between animate-slide-down">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
              Hola, {user?.firstName || 'Usuario'}
              <span className="text-muted-foreground"> 👋</span>
          </h1>
          <p className="text-muted-foreground mt-1">Bienvenido a tu panel de salud</p>
        </div>
        {isClient && (
          <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
            Última actualización: {currentTime}
          </div>
        )}
      </div>

      <main className="py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-card-border/30 backdrop-blur rounded-xl p-6 border border-card-border hover:border-primary/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-info/10">
                <Calendar className="w-6 h-6 text-info" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">PRÓXIMAS</span>
            </div>
            <h3 className="text-3xl font-bold text-foreground mb-1">
              {isLoading ? (
                <div className="animate-pulse bg-muted/50 h-8 w-12 rounded"></div>
              ) : (
                stats.upcomingAppointments
              )}
            </h3>
            <p className="text-sm text-muted-foreground">Citas agendadas</p>
          </div>

          <div className="bg-card-border/30 backdrop-blur rounded-xl p-6 border border-card-border hover:border-success/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-success/10">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">COMPLETADAS</span>
            </div>
            <h3 className="text-3xl font-bold text-foreground mb-1">
              {isLoading ? (
                <div className="animate-pulse bg-muted/50 h-8 w-12 rounded"></div>
              ) : (
                stats.completedAppointments
              )}
            </h3>
            <p className="text-sm text-muted-foreground">Citas atendidas</p>
          </div>

          <div className="bg-card-border/30 backdrop-blur rounded-xl p-6 border border-card-border hover:border-primary/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">TOTAL</span>
            </div>
            <h3 className="text-3xl font-bold text-foreground mb-1">
              {isLoading ? (
                <div className="animate-pulse bg-muted/50 h-8 w-12 rounded"></div>
              ) : (
                stats.totalAppointments
              )}
            </h3>
            <p className="text-sm text-muted-foreground">Todas las citas</p>
          </div>

          <div className="bg-gradient-to-br from-primary/10 to-primary/5 backdrop-blur rounded-xl p-6 border border-primary/20 hover:border-primary/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-primary/20">
                <Plus className="w-6 h-6 text-primary" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              Agendar Cita
            </h3>
            <button
              onClick={handleNewAppointment}
              className="text-sm text-primary font-medium hover:underline flex items-center gap-1 mt-2"
            >
              Nueva cita
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Próximas Citas */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Próximas Citas
              </h2>
              <button
                onClick={handleViewAllAppointments}
                className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
              >
                Ver todas
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                // Loading state for upcoming appointments
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-card-border/30 backdrop-blur rounded-xl p-6 border border-card-border">
                    <div className="animate-pulse">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-muted/50 rounded-full"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-muted/50 rounded w-32"></div>
                            <div className="h-3 bg-muted/50 rounded w-24"></div>
                          </div>
                        </div>
                        <div className="h-6 bg-muted/50 rounded-full w-20"></div>
                      </div>
                      <div className="space-y-2 mb-4">
                        <div className="h-4 bg-muted/50 rounded w-48"></div>
                        <div className="h-4 bg-muted/50 rounded w-40"></div>
                      </div>
                      <div className="flex gap-2 pt-4 border-t border-border">
                        <div className="flex-1 h-8 bg-muted/50 rounded-lg"></div>
                        <div className="h-8 bg-muted/50 rounded-lg w-20"></div>
                        <div className="h-8 bg-muted/50 rounded-lg w-20"></div>
                      </div>
                    </div>
                  </div>
                ))
              ) : upcomingAppointments.length > 0 ? (
                upcomingAppointments.map((appointment) => {
                  if (!appointment.slot) return null;

                  const daysUntil = differenceInDays(new Date(appointment.slot.startAt), new Date());
                  const isUrgent = daysUntil <= 1;

                  return (
                    <div
                      key={appointment.id}
                      className={`bg-card-border/30 backdrop-blur rounded-xl p-6 border transition-all duration-300 hover:shadow-lg hover:scale-[1.01] ${
                        isUrgent
                          ? 'border-warning/50 bg-warning/5'
                          : 'border-card-border hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            {appointment.doctor?.user?.profileImage ? (
                              <Image
                                src={getCdnUrl(appointment.doctor.user.profileImage)}
                                alt={`Dr. ${appointment.doctor.user.firstName} ${appointment.doctor.user.lastName}`}
                                width={48}
                                height={48}
                                className="w-full h-full rounded-full object-cover"
                                onError={(e) => {
                                  console.log('Error loading image:', appointment.doctor?.user?.profileImage);
                                  const target = e.currentTarget;
                                  target.style.display = 'none';
                                  const nextElement = target.nextElementSibling as HTMLElement;
                                  if (nextElement) {
                                    nextElement.style.display = 'flex';
                                  }
                                }}
                              />
                            ) : null}
                            <User className="w-6 h-6 text-primary" style={{ display: appointment.doctor?.user?.profileImage ? 'none' : 'flex' }} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground text-lg">
                              Dr. {appointment.doctor?.user?.firstName} {appointment.doctor?.user?.lastName}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {appointment.doctor?.specialty?.name}
                            </p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 ${getStatusColor(appointment.status)}`}>
                          {getStatusIcon(appointment.status)}
                          {getStatusText(appointment.status)}
                        </span>
                      </div>

                      <div className="space-y-3 mb-4">
                        <div className="flex items-center gap-3 text-sm">
                          <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <span className="text-foreground font-medium">
                            {format(new Date(appointment.slot.startAt), 'PPP', { locale: es })}
                          </span>
                          <span className="text-muted-foreground">•</span>
                          <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <span className="text-foreground">{format(new Date(appointment.slot.startAt), 'p', { locale: es })}</span>
                          {isUrgent && (
                            <>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-warning font-medium">¡Próximamente!</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-start gap-3 text-sm">
                          <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-foreground font-medium">
                              {appointment.doctor?.clinic?.name}
                            </p>
                            <p className="text-muted-foreground text-xs">
                              {appointment.doctor?.clinic?.address}
                            </p>
                          </div>
                        </div>

                        {appointment.reason && (
                          <div className="flex items-start gap-3 text-sm">
                            <Activity className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                            <p className="text-muted-foreground">
                              {appointment.reason}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 pt-4 border-t border-border">
                        <button
                          onClick={() => handleViewAppointmentDetail(appointment)}
                          className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity text-sm"
                        >
                          Ver detalles
                        </button>
                        <button
                          onClick={() => handleRescheduleAppointment(appointment)}
                          className="px-4 py-2 border border-border rounded-lg font-medium hover:bg-muted transition-colors text-sm text-foreground"
                        >
                          Reagendar
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(appointment)}
                          className="px-4 py-2 border border-error/30 text-error rounded-lg font-medium hover:bg-error/10 transition-colors text-sm"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-card-border/30 backdrop-blur rounded-xl p-12 border border-dashed border-card-border text-center">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No tienes citas programadas
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Agenda tu próxima consulta médica
                  </p>
                  <button
                    onClick={handleNewAppointment}
                    className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
                  >
                    Agendar cita
                  </button>
                </div>
              )}

            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Historial Reciente */}
            <div className="bg-card-border/30 backdrop-blur rounded-xl p-6 border border-card-border">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Historial Reciente
              </h3>
              <div className="space-y-3">
                {isLoading ? (
                  // Loading state for recent appointments
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
                      <div className="w-10 h-10 bg-muted/50 rounded-full animate-pulse"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-muted/50 rounded animate-pulse w-24"></div>
                        <div className="h-2 bg-muted/50 rounded animate-pulse w-16"></div>
                        <div className="h-2 bg-muted/50 rounded animate-pulse w-20"></div>
                      </div>
                    </div>
                  ))
                ) : recentAppointments.length > 0 ? (
                  recentAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => handleViewAppointmentDetail(appointment)}
                    >
                      <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-5 h-5 text-success" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          Dr. {appointment.doctor?.user?.firstName} {appointment.doctor?.user?.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {appointment.doctor?.specialty?.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {appointment.slot ? new Date(appointment.slot.startAt).toLocaleDateString('es-PE', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          }) : 'Fecha no disponible'}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">No hay citas recientes</p>
                  </div>
                )}
              </div>
              {recentAppointments.length > 0 && (
                <button
                  onClick={handleViewHistory}
                  className="w-full mt-4 text-sm text-primary font-medium hover:underline"
                >
                  Ver historial completo
                </button>
              )}
            </div>

            {/* Acciones Rápidas */}
            <div className="bg-card-border/30 backdrop-blur rounded-xl p-6 border border-card-border">
              <h3 className="font-semibold text-foreground mb-4">
                Acciones Rápidas
              </h3>
              <div className="space-y-2">
                <button
                  onClick={handleNewAppointment}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                >
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Calendar className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    Agendar nueva cita
                  </span>
                </button>
                <button
                  onClick={handleFindSpecialist}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                >
                  <div className="p-2 rounded-lg bg-info/10">
                    <Search className="w-4 h-4 text-info" />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    Buscar especialista
                  </span>
                </button>
                <button
                  onClick={handleMyDoctors}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                >
                  <div className="p-2 rounded-lg bg-success/10">
                    <Activity className="w-4 h-4 text-success" />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    Mis doctores
                  </span>
                </button>
                <button
                  onClick={handleMedicalHistory}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                >
                  <div className="p-2 rounded-lg bg-warning/10">
                    <FileText className="w-4 h-4 text-warning" />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    Historial médico
                  </span>
                </button>
              </div>
            </div>

            {/* Contacto de Emergencia */}
            <div className="bg-gradient-to-br from-error/10 to-error/5 backdrop-blur rounded-xl p-6 border border-error/20">
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-error" />
                ¿Emergencia?
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Llama inmediatamente al número de emergencias
              </p>
              <button className="w-full flex items-center justify-center gap-2 p-3 bg-error text-white rounded-lg font-medium hover:opacity-90 transition-opacity">
                <Phone className="w-4 h-4" />
                <span>106 - Emergencias</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <CancelAppointmentModal
        open={cancelModalOpen}
        onOpenChange={setCancelModalOpen}
        appointment={selectedAppointment}
        onConfirm={handleConfirmCancel}
        isLoading={isCancelling}
      />

      <RescheduleAppointmentModal
        open={rescheduleModalOpen}
        onOpenChange={setRescheduleModalOpen}
        appointment={selectedAppointment}
        onConfirm={handleConfirmReschedule}
        isLoading={isRescheduling}
      />
    </div>
  );
};

export default PatientDashboard;