"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Calendar, 
  Clock, 
  Filter,
  Search,
  X,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Users
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CalendarView } from '@/components/calendar/CalendarView';
import { BookingModal } from '@/components/calendar/BookingModal';
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';
import { useAuth } from '@/hooks/useAuth';
import { useCalendar } from '@/hooks/useCalendar';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { useDoctors } from '@/hooks/useDoctors';
import { CalendarScope, CalendarView as CalendarViewEnum, CalendarSlot, SlotStatus } from '@/types/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function PatientAvailabilityPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filtros
  const [doctorId, setDoctorId] = useState<string>(searchParams.get('doctorId') || '');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch doctors for filter
  const { doctors, isLoading: loadingDoctors } = useDoctors();

  // Fetch calendar data
  const { data, isLoading, isError } = useCalendar({
    scope: CalendarScope.PATIENT,
    view: CalendarViewEnum.WEEK,
    includeUnavailable: false,
    doctorId: doctorId || undefined,
  });

  // Mutations
  const { bookAppointment, isBooking, cancelAppointment, isCancelling } = useAppointmentMutations();

  // Filtrar solo slots FREE
  const freeSlots = useMemo(() => {
    if (!data?.slots) return [];
    return data.slots.filter(slot => slot.status === SlotStatus.FREE);
  }, [data?.slots]);

  // Filtrar doctores por búsqueda
  const filteredDoctors = useMemo(() => {
    if (!doctors) return [];
    if (!searchTerm) return doctors;
    
    const term = searchTerm.toLowerCase();
    return doctors.filter(doctor => {
      const fullName = `${doctor.user?.firstName} ${doctor.user?.lastName}`.toLowerCase();
      const specialty = doctor.specialty?.name?.toLowerCase() || '';
      return fullName.includes(term) || specialty.includes(term);
    });
  }, [doctors, searchTerm]);

  // Estadísticas
  const stats = useMemo(() => {
    if (!data?.summary) {
      return {
        totalAvailable: 0,
        todayAvailable: 0,
        doctorsAvailable: 0,
      };
    }

    // Contar doctores únicos con slots disponibles
    const uniqueDoctors = new Set(
      freeSlots.map(slot => slot.doctor.id)
    );

    // Contar slots disponibles hoy
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAvailable = freeSlots.filter(slot => {
      const slotDate = new Date(slot.startAt);
      return slotDate >= today && slotDate < tomorrow;
    }).length;

    return {
      totalAvailable: data.summary.available,
      todayAvailable,
      doctorsAvailable: uniqueDoctors.size,
    };
  }, [data?.summary, freeSlots]);

  // Handlers
  const handleSlotClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setBookingModalOpen(true);
  };

  const handleAppointmentClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setDetailModalOpen(true);
  };

  const handleBooking = async (formData: { slotId: string; reason: string; notes?: string }) => {
    bookAppointment(formData, {
      onSuccess: () => {
        setBookingModalOpen(false);
        // Redireccionar a mis citas después de 2 segundos
        setTimeout(() => {
          router.push('/patient/appointments');
        }, 2000);
      },
    });
  };

  const handleCancelAppointment = (appointmentId: string) => {
    if (confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
      cancelAppointment(appointmentId);
      setDetailModalOpen(false);
    }
  };

  const handleDoctorFilter = (selectedDoctorId: string) => {
    setDoctorId(selectedDoctorId);
    // Actualizar URL con query param
    if (selectedDoctorId) {
      router.push(`/patient/availability?doctorId=${selectedDoctorId}`);
    } else {
      router.push('/patient/availability');
    }
  };

  const clearFilters = () => {
    setDoctorId('');
    setSearchTerm('');
    router.push('/patient/availability');
  };

  if (isLoading || loadingDoctors) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando disponibilidad...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error font-semibold">Error al cargar la disponibilidad</p>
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
            Disponibilidad de Doctores
          </h1>
          <p className="text-muted-foreground mt-1">
            Encuentra y reserva tu cita médica
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showFilters ? "default" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            Filtros
          </Button>
        </div>
      </div>

      {/* Filtros */}
      {showFilters && (
        <Card className="border-l-4 border-l-info animate-slide-down">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-info" />
                Filtrar Disponibilidad
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="w-4 h-4 mr-1" />
                Limpiar
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Búsqueda de doctor */}
            <div>
              <Label htmlFor="search">Buscar Doctor</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Nombre o especialidad..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Lista de doctores */}
            {searchTerm && (
              <div className="max-h-64 overflow-y-auto space-y-2">
                {filteredDoctors.length > 0 ? (
                  filteredDoctors.map((doctor) => (
                    <button
                      key={doctor.id}
                      onClick={() => {
                        handleDoctorFilter(doctor.id);
                        setSearchTerm('');
                        setShowFilters(false);
                      }}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        doctorId === doctor.id
                          ? 'bg-primary/10 border-primary'
                          : 'bg-muted/50 border-border hover:bg-muted'
                      }`}
                    >
                      <p className="font-semibold text-card-foreground">
                        Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {doctor.specialty?.name} - CMP {doctor.cmp}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-4">
                    No se encontraron doctores
                  </p>
                )}
              </div>
            )}

            {/* Doctor seleccionado */}
            {doctorId && !searchTerm && (
              <div className="p-3 bg-primary/10 border border-primary rounded-lg">
                <p className="text-sm text-muted-foreground">Filtrando por:</p>
                <p className="font-semibold text-card-foreground">
                  {doctors?.find(d => d.id === doctorId)?.user?.firstName}{' '}
                  {doctors?.find(d => d.id === doctorId)?.user?.lastName}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-success hover:shadow-xl transition-all duration-300 animate-slide-up">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Slots Disponibles</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats.totalAvailable}</p>
                <p className="text-xs text-muted-foreground mt-2">Esta semana</p>
              </div>
              <div className="p-3 bg-success/10 rounded-lg">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-info hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.1s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Disponibles Hoy</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats.todayAvailable}</p>
                <p className="text-xs text-muted-foreground mt-2">Horarios libres</p>
              </div>
              <div className="p-3 bg-info/10 rounded-lg">
                <Clock className="w-8 h-8 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Doctores Disponibles</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats.doctorsAvailable}</p>
                <p className="text-xs text-muted-foreground mt-2">Con horarios libres</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="w-8 h-8 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calendario */}
      <Card className="hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.3s'}}>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-info" />
            Calendario de Disponibilidad
          </CardTitle>
          <CardDescription>
            Haz clic en un slot verde para reservar tu cita. Solo se muestran horarios disponibles.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {freeSlots.length > 0 ? (
            <CalendarView
              slots={freeSlots}
              onSelectSlot={handleSlotClick}
              onSelectAppointment={handleAppointmentClick}
              isLoading={isLoading}
              minTime={new Date(1970, 1, 1, 8, 0, 0)}
              maxTime={new Date(1970, 1, 1, 20, 0, 0)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-96 text-center">
              <AlertCircle className="w-16 h-16 text-muted-foreground mb-4" />
              <p className="text-lg font-semibold text-card-foreground">
                No hay slots disponibles
              </p>
              <p className="text-muted-foreground mt-2">
                {doctorId 
                  ? 'Este doctor no tiene horarios disponibles esta semana. Intenta con otro doctor.'
                  : 'No hay horarios disponibles esta semana. Intenta más tarde.'}
              </p>
              {doctorId && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-4"
                >
                  Ver todos los doctores
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Información de ayuda */}
      <Card className="border-l-4 border-l-warning animate-fade-in">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-warning" />
            Cómo reservar tu cita
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            <li>Busca un horario disponible (marcado en verde) en el calendario</li>
            <li>Haz clic en el slot que prefieras</li>
            <li>Completa el formulario con el motivo de tu consulta</li>
            <li>Confirma tu reserva</li>
            <li>Recibirás un email de confirmación automáticamente</li>
          </ol>
        </CardContent>
      </Card>

      {/* Modals */}
      <BookingModal
        open={bookingModalOpen}
        onOpenChange={setBookingModalOpen}
        slot={selectedSlot}
        onSubmit={handleBooking}
        isLoading={isBooking}
      />

      <AppointmentDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        slot={selectedSlot}
        canCancel={true}
        onCancel={handleCancelAppointment}
      />
    </div>
  );
}
