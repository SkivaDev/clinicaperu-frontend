"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Calendar,
  Filter,
  X,
  AlertCircle,
  Clock,
  CheckCircle,
  // Ban,
  // User
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AppointmentCard } from '@/components/patient/AppointmentCard';
import { CancelAppointmentModal } from '@/components/patient/CancelAppointmentModal';
import { RescheduleAppointmentModal } from '@/components/patient/RescheduleAppointmentModal';
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';
import { CheckoutModal } from '@/components/payment';
import { useAppointments } from '@/hooks/useAppointments';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import type { Appointment } from '@/types/appointment';
import { CalendarSlot, SlotStatus, AppointmentStatus } from '@/types/calendar';
import { isPast, isFuture } from 'date-fns';
// import { AppointmentStatus } from '@/types/patient';

type StatusFilter = 'ALL' | 'PENDING' | 'CONFIRMED' | 'ATTENDED' | 'CANCELLED';
type DateFilter = 'ALL' | 'UPCOMING' | 'PAST';

export default function PatientAppointmentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [dateFilter, setDateFilter] = useState<DateFilter>('ALL');
  const [showFilters, setShowFilters] = useState(false);
  
  // Modals state
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Estado para checkout (HU-030)
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState<{
    paymentId: string;
    amount: number;
    currency: string;
    expiresAt: string;
    doctor: { firstName: string; lastName: string; specialty: string };
    slot: { startAt: string };
  } | null>(null);

  // Fetch appointments
  const { appointments, isLoading, isError } = useAppointments();

  // Detectar filtro desde URL
  useEffect(() => {
    const filter = searchParams.get('filter');
    if (filter === 'pending_payment') {
      setStatusFilter('PENDING');
      // Opcional: abrir filtros para que el usuario vea por qué se filtró
      setShowFilters(true);
    }
  }, [searchParams]);
  
  // Mutations
  const { 
    cancelAppointment, 
    isCancelling, 
    rescheduleAppointment, 
    isRescheduling 
  } = useAppointmentMutations();

  // Filtrar citas
  const filteredAppointments = useMemo(() => {
    let filtered = appointments;

    // Filtro por estado
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(apt => apt.status === statusFilter);
    }

    // Filtro por fecha
    if (dateFilter === 'UPCOMING') {
      filtered = filtered.filter(apt => 
        apt.slot && isFuture(new Date(apt.slot.startAt))
      );
    } else if (dateFilter === 'PAST') {
      filtered = filtered.filter(apt => 
        apt.slot && isPast(new Date(apt.slot.startAt))
      );
    }

    // Ordenar por fecha (más recientes primero)
    return filtered.sort((a, b) => {
      if (!a.slot || !b.slot) return 0;
      return new Date(b.slot.startAt).getTime() - new Date(a.slot.startAt).getTime();
    });
  }, [appointments, statusFilter, dateFilter]);

  // Estadísticas
  const stats = useMemo(() => {
    const total = appointments.length;
    const upcoming = appointments.filter(apt => 
      apt.slot && isFuture(new Date(apt.slot.startAt)) && 
      (apt.status === 'PENDING' || apt.status === 'CONFIRMED')
    ).length;
    const pending = appointments.filter(apt => apt.status === 'PENDING').length;
    const confirmed = appointments.filter(apt => apt.status === 'CONFIRMED').length;

    return { total, upcoming, pending, confirmed };
  }, [appointments]);

  // Handlers
  const handleViewDetail = (appointment: Appointment) => {
    console.log('handleViewDetail called with:', appointment);
    setSelectedAppointment(appointment);
    setDetailModalOpen(true);
    console.log('detailModalOpen set to true');
  };

  const handleCancelClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setCancelModalOpen(true);
  };

  const handleRescheduleClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRescheduleModalOpen(true);
  };

  const handleConfirmCancel = () => {
    if (selectedAppointment) {
      cancelAppointment(selectedAppointment.id, {
        onSuccess: () => {
          setCancelModalOpen(false);
          setSelectedAppointment(null);
        },
      });
    }
  };

  const handleConfirmReschedule = (newSlotId: string) => {
    if (selectedAppointment) {
      rescheduleAppointment(
        { appointmentId: selectedAppointment.id, newSlotId },
        {
          onSuccess: () => {
            setRescheduleModalOpen(false);
            setSelectedAppointment(null);
          },
        }
      );
    }
  };

  const handlePayClick = (appointment: Appointment) => {
    if (!appointment.payment || !appointment.doctor || !appointment.slot) return;

    console.log('handlePayClick called with:', appointment.payment.amount);
    setCheckoutData({
      paymentId: appointment.payment.id,
      amount: Number(appointment.payment.amount),
      currency: appointment.payment.currency,
      expiresAt: appointment.payment.expiresAt || new Date(Date.now() + 15 * 60000).toISOString(),
      doctor: {
        firstName: appointment.doctor.user?.firstName || '',
        lastName: appointment.doctor.user?.lastName || '',
        specialty: appointment.doctor.specialty?.name || '',
      },
      slot: {
        startAt: appointment.slot.startAt.toString(),
      },
    });
    setCheckoutModalOpen(true);
  };

  const handleClearFilters = () => {
    setStatusFilter('ALL');
    setDateFilter('ALL');
  };

  const hasActiveFilters = statusFilter !== 'ALL' || dateFilter !== 'ALL';

  // Convertir Appointment a CalendarSlot para el modal
  const convertToCalendarSlot = (appointment: Appointment): CalendarSlot | null => {
    console.log('Converting appointment to CalendarSlot:', appointment);
    
    if (!appointment.slot || !appointment.doctor || !appointment.user) {
      console.warn('Missing required data for appointment:', {
        hasSlot: !!appointment.slot,
        hasDoctor: !!appointment.doctor,
        hasUser: !!appointment.user,
      });
      return null;
    }

    const calendarSlot: CalendarSlot = {
      id: appointment.slot.id,
      type: 'STANDARD',
      startAt: appointment.slot.startAt.toString(),
      endAt: appointment.slot.endAt.toString(),
      status: appointment.slot.status as SlotStatus,
      doctor: {
        id: appointment.doctor.id,
        cmp: appointment.doctor.cmp,
        user: {
          firstName: appointment.doctor.user?.firstName || '',
          lastName: appointment.doctor.user?.lastName || '',
        },
      },
      specialty: {
        id: appointment.doctor.specialty?.id || '',
        name: appointment.doctor.specialty?.name || '',
      },
      clinic: {
        id: appointment.doctor.clinic?.id || '',
        name: appointment.doctor.clinic?.name || '',
      },
      appointment: {
        id: appointment.id,
        status: appointment.status as AppointmentStatus,
        reason: appointment.reason || undefined,
        notes: appointment.notes || undefined,
        patient: {
          id: appointment.user.id,
          firstName: appointment.user.firstName,
          lastName: appointment.user.lastName,
          dni: appointment.user.dni,
        },
      },
    };

    console.log('Converted CalendarSlot:', calendarSlot);
    return calendarSlot;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando tus citas...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error font-semibold">Error al cargar las citas</p>
          <p className="text-muted-foreground mt-2">Por favor, intenta de nuevo más tarde</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-background text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between animate-slide-down">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Mis Citas Médicas
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestiona tus citas, cancela o reprograma según tu disponibilidad
          </p>
        </div>
        <Button
          variant={showFilters ? "default" : "outline"}
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2 text-white"
        >
          <Filter className="w-4 h-4" />
          Filtros
        </Button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-primary hover:shadow-xl transition-all duration-300 animate-slide-up">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total de Citas</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats.total}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Calendar className="w-8 h-8 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-info hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.1s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Próximas Citas</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats.upcoming}</p>
              </div>
              <div className="p-3 bg-info/10 rounded-lg">
                <Clock className="w-8 h-8 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-warning hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pendientes</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats.pending}</p>
              </div>
              <div className="p-3 bg-warning/10 rounded-lg">
                <AlertCircle className="w-8 h-8 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Confirmadas</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats.confirmed}</p>
              </div>
              <div className="p-3 bg-success/10 rounded-lg">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      {showFilters && (
        <Card className="border-l-4 border-l-info animate-slide-down">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-info" />
                Filtrar Citas
              </CardTitle>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Limpiar filtros
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Filtro por estado */}
              <div className="space-y-2">
                <Label htmlFor="status">Estado de la cita</Label>
                <select
                  id="status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="ALL">Todas</option>
                  <option value="PENDING">Pendientes</option>
                  <option value="CONFIRMED">Confirmadas</option>
                  <option value="ATTENDED">Atendidas</option>
                  <option value="CANCELLED">Canceladas</option>
                </select>
              </div>

              {/* Filtro por fecha */}
              <div className="space-y-2">
                <Label htmlFor="date">Fecha</Label>
                <select
                  id="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value as DateFilter)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="ALL">Todas</option>
                  <option value="UPCOMING">Próximas</option>
                  <option value="PAST">Pasadas</option>
                </select>
              </div>
            </div>

            {/* Resumen de filtros activos */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <span className="text-sm text-muted-foreground">Filtros activos:</span>
                {statusFilter !== 'ALL' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs">
                    Estado: {statusFilter}
                    <button onClick={() => setStatusFilter('ALL')}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {dateFilter !== 'ALL' && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-info/10 text-info rounded-full text-xs">
                    Fecha: {dateFilter === 'UPCOMING' ? 'Próximas' : 'Pasadas'}
                    <button onClick={() => setDateFilter('ALL')}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Lista de citas */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {filteredAppointments.length > 0 ? (
              <>
                Mostrando <span className="font-semibold text-card-foreground">{filteredAppointments.length}</span> cita{filteredAppointments.length !== 1 ? 's' : ''}
              </>
            ) : (
              'No se encontraron citas'
            )}
          </p>
        </div>

        {filteredAppointments.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAppointments.map((appointment, index) => (
              <div
                key={appointment.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <AppointmentCard
                  appointment={appointment}
                  onViewDetail={() => handleViewDetail(appointment)}
                  onCancel={() => handleCancelClick(appointment)}
                  onReschedule={() => handleRescheduleClick(appointment)}
                  onPay={() => handlePayClick(appointment)}
                />
              </div>
            ))}
          </div>
        ) : (
          <Card className="border-l-4 border-l-warning">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">
                No se encontraron citas
              </h3>
              <p className="text-muted-foreground text-center mb-4">
                {hasActiveFilters
                  ? 'Intenta ajustar los filtros para encontrar más resultados.'
                  : 'Aún no tienes citas agendadas.'}
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={handleClearFilters}>
                  Limpiar filtros
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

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

      <AppointmentDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        slot={selectedAppointment ? convertToCalendarSlot(selectedAppointment) : null}
        canCancel={false}
      />

      {/* HU-030: Modal de checkout de pago */}
      {checkoutData && (
        <CheckoutModal
          isOpen={checkoutModalOpen}
          onClose={() => setCheckoutModalOpen(false)}
          paymentId={checkoutData.paymentId}
          amount={checkoutData.amount}
          currency={checkoutData.currency}
          expiresAt={checkoutData.expiresAt}
          doctor={checkoutData.doctor}
          slot={checkoutData.slot}
        />
      )}
    </div>
  );
}
