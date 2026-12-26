"use client";

import { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Activity, 
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarView } from '@/components/calendar/CalendarView';
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';
import { useAuth } from '@/hooks/useAuth';
import { useCalendar } from '@/hooks/useCalendar';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { CalendarScope, CalendarView as CalendarViewEnum, CalendarSlot, AppointmentStatus, SlotStatus } from '@/types/calendar';
import { format, isToday, startOfMonth, isSameMonth } from 'date-fns';
import { es } from 'date-fns/locale';

export default function DoctorSchedulePage() {
  const { user } = useAuth();
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);  
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Estados para controlar navegación y vista del calendario
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<CalendarViewEnum>(CalendarViewEnum.WEEK);  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  
  // Estados para carga mensual optimizada
  const [currentMonthStart, setCurrentMonthStart] = useState<Date>(startOfMonth(new Date()));
  const [navDirection, setNavDirection] = useState<'prev' | 'next' | null>(null);                                                                      

  const { data, isLoading, isFetching, isError } = useCalendar({
    scope: CalendarScope.DOCTOR,
    view: CalendarViewEnum.MONTH, // Siempre cargar mes completo
    start: currentMonthStart, // Usar inicio del mes
    includeUnavailable: true,
    keepPrevious: true,
  });

  const { markAsAttended, isMarkingAttended } = useAppointmentMutations();

  const handleAppointmentClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setDetailModalOpen(true);
  };

  const handleMarkAttended = (appointmentId: string) => {
    markAsAttended(appointmentId);
  };

  // Callbacks para cuando cambian la vista o fecha en el calendario
  const handleViewChange = (view: CalendarViewEnum) => {
    setCurrentView(view);
    // Ya no es necesario refetch, la vista es solo UI
  };

  const handleDateChange = (date: Date) => {
    // Actualizar fecha visible del calendario
    setCurrentDate(date);
    
    // Detectar cambio de mes para nuevo fetch
    const newMonthStart = startOfMonth(date);
    
    if (!isSameMonth(newMonthStart, currentMonthStart)) {
      // Determinar dirección de navegación
      if (date > currentDate) {
        setNavDirection('next');
      } else {
        setNavDirection('prev');
      }
      
      // Actualizar mes actual (esto dispara nuevo fetch)
      setCurrentMonthStart(newMonthStart);
    }
  };
  
  // Limpiar dirección de navegación cuando termina el fetch
  useEffect(() => {
    if (!isFetching && navDirection) {
      setNavDirection(null);
    }
  }, [isFetching, navDirection]);
  
  // Derivar flags de loading por dirección
  const isPrevLoading = isFetching && navDirection === 'prev';
  const isNextLoading = isFetching && navDirection === 'next';

  // Calcular estadísticas del día
  const todayStats = useMemo(() => {
    if (!data?.slots) {
      return {
        totalSlots: 0,
        occupiedSlots: 0,
        occupancyRate: 0,
        upcomingAppointments: [],
        pendingCount: 0,
        confirmedCount: 0,
      };
    }

    // Filtrar slots del día actual
    const todaySlots = data.slots.filter(slot => isToday(new Date(slot.startAt)));
    
    const totalSlots = todaySlots.length;
    const occupiedSlots = todaySlots.filter(slot => slot.status === SlotStatus.BOOKED).length;
    const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;

    // Obtener próximas citas del día
    const now = new Date();
    const upcomingAppointments = todaySlots
      .filter(slot => slot.appointment && new Date(slot.startAt) > now)
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
      .slice(0, 5);

    // Contar por estado
    const pendingCount = todaySlots.filter(
      slot => slot.appointment?.status === AppointmentStatus.PENDING
    ).length;
    
    const confirmedCount = todaySlots.filter(
      slot => slot.appointment?.status === AppointmentStatus.CONFIRMED
    ).length;

    return {
      totalSlots,
      occupiedSlots,
      occupancyRate,
      upcomingAppointments,
      pendingCount,
      confirmedCount,
    };
  }, [data?.slots]);

  // Estadísticas generales de la semana
  const weekStats = useMemo(() => {
    if (!data?.summary) return null;

    return {
      totalSlots: data.summary.totalSlots,
      available: data.summary.available,
      booked: data.summary.booked,
      held: data.summary.held,
      blocked: data.summary.blocked,
      weekOccupancy: data.summary.totalSlots > 0 
        ? ((data.summary.booked / data.summary.totalSlots) * 100).toFixed(1)
        : '0',
    };
  }, [data?.summary]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando agenda...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error font-semibold">Error al cargar la agenda</p>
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
            Mi Agenda
          </h1>
          <p className="text-muted-foreground mt-1">
            Dr. {user?.firstName} {user?.lastName} - Gestión de disponibilidad y citas
          </p>
        </div>
        <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
          {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </div>
      </div>

      {/* Estadísticas del Día */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-info hover:shadow-xl transition-all duration-300 animate-slide-up">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Slots Hoy</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{todayStats.totalSlots}</p>
                <p className="text-xs text-muted-foreground mt-2">Slots disponibles para hoy</p>
              </div>
              <div className="p-3 bg-info/10 rounded-lg">
                <Calendar className="w-8 h-8 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.1s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Slots Ocupados</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{todayStats.occupiedSlots}</p>
                <p className="text-xs text-muted-foreground mt-2">de {todayStats.totalSlots} totales</p>
              </div>
              <div className="p-3 bg-success/10 rounded-lg">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tasa de Ocupación</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{todayStats.occupancyRate.toFixed(0)}%</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-success mr-1" />
                  <span className="text-xs text-muted-foreground">Hoy</span>
                </div>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Activity className="w-8 h-8 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-warning hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Próximas Citas</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{todayStats.upcomingAppointments.length}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {todayStats.pendingCount} pendientes, {todayStats.confirmedCount} confirmadas
                </p>
              </div>
              <div className="p-3 bg-warning/10 rounded-lg">
                <Clock className="w-8 h-8 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Estadísticas de la Semana */}
      {weekStats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground">Total Semana</p>
                <p className="text-2xl font-bold text-info mt-1">{weekStats.totalSlots}</p>
              </div>
              <Users className="w-6 h-6 text-info" />
            </div>
          </div>

          <div className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in" style={{animationDelay: '0.1s'}}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground">Disponibles</p>
                <p className="text-2xl font-bold text-success mt-1">{weekStats.available}</p>
              </div>
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
          </div>

          <div className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in" style={{animationDelay: '0.2s'}}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground">Reservados</p>
                <p className="text-2xl font-bold text-info mt-1">{weekStats.booked}</p>
              </div>
              <Calendar className="w-6 h-6 text-info" />
            </div>
          </div>

          <div className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in" style={{animationDelay: '0.3s'}}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground">En Espera</p>
                <p className="text-2xl font-bold text-warning mt-1">{weekStats.held}</p>
              </div>
              <Clock className="w-6 h-6 text-warning" />
            </div>
          </div>

          <div className="glass rounded-lg shadow p-4 hover:shadow-lg transition-all duration-300 animate-fade-in" style={{animationDelay: '0.4s'}}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground">Ocupación</p>
                <p className="text-2xl font-bold text-primary mt-1">{weekStats.weekOccupancy}%</p>
              </div>
              <Activity className="w-6 h-6 text-primary" />
            </div>
          </div>
        </div>
      )}

      {/* Calendario Principal */}
      <Card className="hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-info" />
            Mi Calendario
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Gestiona tu disponibilidad y visualiza tus citas
          </p>
        </CardHeader>
        <CardContent>
          <CalendarView
            slots={data?.slots || []}
            onSelectAppointment={handleAppointmentClick}
            isLoading={isLoading}
            showNavigation={true}
            onViewChange={handleViewChange}
            onDateChange={handleDateChange}
            isPrevLoading={isPrevLoading}
            isNextLoading={isNextLoading}
            minTime={new Date(1970, 1, 1, 8, 0, 0)}
            maxTime={new Date(1970, 1, 1, 20, 0, 0)}
          />
        </CardContent>
      </Card>

      {/* Próximas Citas del Día */}
      {todayStats.upcomingAppointments.length > 0 && (
        <Card className="hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2 text-warning" />
              Próximas Citas de Hoy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayStats.upcomingAppointments.map((slot) => (
                <div
                  key={slot.id}
                  onClick={() => handleAppointmentClick(slot)}
                  className="flex items-center justify-between p-4 bg-muted/50 hover:bg-muted rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-info/10 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-info" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-card-foreground truncate">
                        {slot.appointment?.patient.firstName} {slot.appointment?.patient.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        {slot.appointment?.reason || 'Sin motivo especificado'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-card-foreground">
                        {format(new Date(slot.startAt), 'HH:mm', { locale: es })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {slot.appointment?.status === AppointmentStatus.PENDING ? 'Pendiente' : 'Confirmada'}
                      </p>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${
                      slot.appointment?.status === AppointmentStatus.PENDING 
                        ? 'bg-warning' 
                        : 'bg-info'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leyenda de Colores */}
      <Card className="hover:shadow-xl transition-all duration-300 animate-fade-in">
        <CardHeader>
          <CardTitle className="text-base">Leyenda de Estados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-success" />
              <span className="text-sm text-muted-foreground">Slots FREE</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-info" />
              <span className="text-sm text-muted-foreground">Slots BOOKED / Citas CONFIRMED</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-warning" />
              <span className="text-sm text-muted-foreground">Citas PENDING</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{backgroundColor: '#6b7280'}} />
              <span className="text-sm text-muted-foreground">Citas CANCELLED / Slots BLOCKED</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-error" />
              <span className="text-sm text-muted-foreground">Citas NO_SHOW</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal de Detalle de Cita */}
      <AppointmentDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        slot={selectedSlot}
        canCancel={false}
        onMarkAttended={handleMarkAttended}
        isMarkingAttended={isMarkingAttended}
      />
    </div>
  );
}
