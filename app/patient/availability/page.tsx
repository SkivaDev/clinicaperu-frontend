"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Calendar, 
  Clock, 
  AlertCircle,
  TrendingUp,
  Users,
  CheckCircle,
  Sparkles,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarView } from '@/components/calendar/CalendarView';
import { BookingModal } from '@/components/calendar/BookingModal';
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';
import { CheckoutModal } from '@/components/payment';
import { SearchHero } from '@/components/availability/SearchHero';
import { SpecialtyCard } from '@/components/availability/SpecialtyCard';
import { DoctorCard } from '@/components/availability/DoctorCard';
import { NextAvailableList } from '@/components/availability/NextAvailableList';
import { FiltersBar, Filters } from '@/components/availability/FiltersBar';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { usePatientAvailability } from '@/hooks/public/usePatientAvailability';
import { useAvailabilityFilters } from '@/hooks/useAvailabilityFilters';
import { useUrlSync } from '@/hooks/useUrlSync';
import { CalendarView as CalendarViewEnum, CalendarSlot, SlotStatus } from '@/types/calendar';
import { CalendarViewMode } from '@/types/availability';
import { parseISO } from 'date-fns';

type ViewMode = 'specialty' | 'doctor' | 'next-available' | 'calendar';

export default function PatientAvailabilityPage() {
  const router = useRouter();
  
  // ✅ Single source of truth: Filtros desde URL
  const urlFilters = useAvailabilityFilters();
  const { updateFilters, clearFilters: clearUrlFilters } = useUrlSync('/patient/availability');
  
  // Estados de UI
  const [viewMode, setViewMode] = useState<ViewMode>(
    urlFilters.doctorId ? 'calendar' : 'specialty'
  );
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  
  // Estados para checkout de pagos (HU-030)
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState<{
    paymentId: string;
    amount: number;
    currency: string;
    expiresAt: string;
    doctor: { firstName: string; lastName: string; specialty: string };
    slot?: { startAt: string };
  } | null>(null);
  
  // Estados para controlar navegación y vista del calendario
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<CalendarViewMode>(CalendarViewMode.WEEK);
  
  // ✅ Un solo hook inteligente que maneja ambos modos
  const { 
    // Modo dashboard general
    specialties, 
    doctors, 
    stats,
    // Modo calendario (cuando hay doctorId)
    doctor: selectedDoctor,
    slots: calendarSlots,
    dateRange,
    // Estados
    isLoading,
    isError,
    refetch
  } = usePatientAvailability({
    // Filtros dashboard general
    specialtyId: urlFilters.specialtyId,
    clinicId: urlFilters.clinicId,
    // Filtros modo calendario (solo cuando hay doctorId)
    ...(urlFilters.doctorId && {
      doctorId: urlFilters.doctorId,
      view: currentView,
      startDate: currentDate.toISOString(),
    }),
  });

  console.log("mis doctores", doctors)

  // Mutations
  const { bookAppointment, isBooking, cancelAppointment } = useAppointmentMutations();

  // ✅ Convertir slots del dashboard a CalendarSlot para el calendario
  const calendarSlotsFormatted = useMemo(() => {
    if (!calendarSlots || calendarSlots.length === 0 || !selectedDoctor) return [];
    
    const now = new Date();
    
    return calendarSlots
      .filter(slot => {
        try {
          const slotDate = parseISO(slot.startAt);
          return slotDate >= now;
        } catch (error) {
          console.error('Error parsing slot date:', slot.startAt);
          return false;
        }
      })
      .map(slot => ({
        id: slot.id,
        type: 'slot' as const,
        startAt: slot.startAt,
        endAt: slot.endAt,
        status: SlotStatus.FREE,
        isActive: true,
        doctor: {
          id: selectedDoctor.id,
          cmp: selectedDoctor.cmp,
          user: selectedDoctor.user,
        },
        specialty: selectedDoctor.specialty,
        clinic: selectedDoctor.clinic,
        schedule: {
          id: '',
          doctorId: selectedDoctor.id,
          dayOfWeek: 0,
          startTime: '',
          endTime: '',
          slotDuration: 30,
          isActive: true,
        },
      } as CalendarSlot));
  }, [calendarSlots, selectedDoctor]);

  // ✅ Filtrar slots por filtros UI (timeOfDay, date)
  const filteredSlots = useMemo(() => {
    let slots = [...calendarSlotsFormatted];

    // Filtro frontend: Horario del día
    if (urlFilters.timeOfDay && urlFilters.timeOfDay !== 'all') {
      slots = slots.filter(slot => {
        try {
          const hour = parseISO(slot.startAt).getHours();
          if (urlFilters.timeOfDay === 'morning') return hour >= 8 && hour < 12;
          if (urlFilters.timeOfDay === 'afternoon') return hour >= 12 && hour < 18;
          if (urlFilters.timeOfDay === 'evening') return hour >= 18 && hour <= 20;
          return true;
        } catch {
          return true;
        }
      });
    }

    // Filtro frontend: Fecha específica
    if (urlFilters.date) {
      slots = slots.filter(slot => {
        try {
          const slotDate = parseISO(slot.startAt);
          const filterDate = new Date(urlFilters.date!);
          return slotDate.toDateString() === filterDate.toDateString();
        } catch {
          return true;
        }
      });
    }

    return slots;
  }, [calendarSlotsFormatted, urlFilters.timeOfDay, urlFilters.date]);

  // ✅ Próximos 10 slots disponibles (para vista "next-available")
  const nextAvailableSlots = useMemo(() => {
    // Si estamos en vista de calendario, usar esos slots
    if (urlFilters.doctorId && filteredSlots.length > 0) {
      return [...filteredSlots]
        .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
        .slice(0, 10);
    }
    
    // Si no, crear slots sintéticos desde los doctores del dashboard
    const syntheticSlots: CalendarSlot[] = [];
    doctors.forEach(doctor => {
      doctor.nextAvailableSlots.forEach(slot => {
        syntheticSlots.push({
          id: slot.id,
          type: 'slot',
          startAt: slot.startAt,
          endAt: slot.endAt,
          status: SlotStatus.FREE,
          isActive: true,
          doctor: {
            id: doctor.id,
            cmp: doctor.cmp,
            user: doctor.user,
          },
          specialty: doctor.specialty,
          clinic: doctor.clinic,
          schedule: {
            id: '',
            doctorId: doctor.id,
            dayOfWeek: 0,
            startTime: '',
            endTime: '',
            slotDuration: 30,
            isActive: true,
          },
        });
      });
    });
    
    return syntheticSlots
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
      .slice(0, 10);
  }, [doctors, filteredSlots, urlFilters.doctorId]);

  // Sincronizar viewMode cuando cambia doctorId en URL
  useEffect(() => {
    if (urlFilters.doctorId && viewMode !== 'calendar') {
      setViewMode('calendar');
      setTimeout(() => {
        document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    } else if (!urlFilters.doctorId && viewMode === 'calendar' && !urlFilters.specialtyId) {
      setViewMode('specialty');
    }
  }, [urlFilters.doctorId, urlFilters.specialtyId, viewMode]);

  // Adaptar filtros para FiltersBar
  const filtersForBar: Filters = {
    specialtyId: urlFilters.specialtyId || '',
    search: urlFilters.search || '',
    priceRange: [0, 1000],
    timeOfDay: urlFilters.timeOfDay || 'all',
    date: urlFilters.date || '',
  };

  // Handlers
  const handleSlotClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setBookingModalOpen(true);
  };

  const handleAppointmentClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setDetailModalOpen(true);
  };

  const handleBooking = async (formData: { slotId: string; reason: string; notes?: string; paymentMethod: 'SIMULATED_CARD' | 'CASH_AT_CLINIC' }) => {
    bookAppointment(formData, {
      onSuccess: (data: any) => {
        setBookingModalOpen(false);
        
        if (formData.paymentMethod === 'SIMULATED_CARD' && data.payment.status === 'PENDING') {
          setCheckoutData({
            paymentId: data.paymentId,
            amount: data.payment.amount,
            currency: data.payment.currency,
            expiresAt: data.payment.expiresAt,
            doctor: data.doctor,
            slot: data.slot || selectedSlot,
          });
          setCheckoutModalOpen(true);
        } else if (formData.paymentMethod === 'CASH_AT_CLINIC') {
          setTimeout(() => {
            router.push('/patient/appointments');
          }, 2000);
        }
      },
    });
  };

  const handleCancelAppointment = (appointmentId: string) => {
    if (confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
      cancelAppointment(appointmentId);
      setDetailModalOpen(false);
    }
  };

  const handleSpecialtySelect = (specialtyId: string) => {
    updateFilters({ 
      specialtyId, 
      doctorId: null
    });
    setViewMode('doctor');
  };

  const handleDoctorViewSchedule = (doctorId: string) => {
    updateFilters({ 
      doctorId, 
      specialtyId: null,
      search: null
    });
    setViewMode('calendar');
    setTimeout(() => {
      document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleBookNow = (doctorId: string, slotId: string) => {
    // Buscar el slot en los datos del dashboard o del calendario
    let slot: CalendarSlot | undefined;
    
    if (filteredSlots.length > 0) {
      slot = filteredSlots.find(s => s.id === slotId);
    } else {
      // Crear slot sintético desde los datos del dashboard
      const doctor = doctors.find(d => d.id === doctorId);
      const slotData = doctor?.nextAvailableSlots.find(s => s.id === slotId);
      
      if (doctor && slotData) {
        slot = {
          id: slotData.id,
          type: 'slot',
          startAt: slotData.startAt,
          endAt: slotData.endAt,
          status: SlotStatus.FREE,
          isActive: true,
          doctor: {
            id: doctor.id,
            cmp: doctor.cmp,
            user: doctor.user,
          },
          specialty: doctor.specialty,
          clinic: doctor.clinic,
          schedule: {
            id: '',
            doctorId: doctor.id,
            dayOfWeek: 0,
            startTime: '',
            endTime: '',
            slotDuration: 30,
            isActive: true,
          },
        };
      }
    }
    
    if (slot) {
      handleSlotClick(slot);
    }
  };

  const handleViewChange = (view: CalendarViewEnum) => {
    // Mapear CalendarViewEnum a CalendarViewMode
    const viewMap: Record<CalendarViewEnum, CalendarViewMode> = {
      [CalendarViewEnum.DAY]: CalendarViewMode.DAY,
      [CalendarViewEnum.WEEK]: CalendarViewMode.WEEK,
      [CalendarViewEnum.MONTH]: CalendarViewMode.MONTH,
    };
    setCurrentView(viewMap[view]);
    // El refetch se hará automáticamente por el cambio en las dependencias del hook
  };

  const handleDateChange = (date: Date) => {
    setCurrentDate(date);
    // El refetch se hará automáticamente por el cambio en las dependencias del hook
  };

  const handleClearFilters = () => {
    clearUrlFilters();
    setViewMode('specialty');
  };
  
  const handleFiltersChange = (newFilters: Filters) => {
    updateFilters({
      specialtyId: newFilters.specialtyId || null,
      search: newFilters.search || null,
      timeOfDay: newFilters.timeOfDay !== 'all' ? newFilters.timeOfDay : null,
      date: newFilters.date || null,
    });
  };

  // Loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando disponibilidad...</p>
        </div>
      </div>
    );
  }

  // Error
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
      {/* Hero Section */}
      <SearchHero
        specialties={specialties.map(s => ({ 
          id: s.id, 
          name: s.name, 
          description: s.description, 
          isActive: true, 
          createdAt: new Date().toISOString(), 
          updatedAt: new Date().toISOString() 
        }))}
        onSelectSpecialty={handleSpecialtySelect}
        selectedSpecialtyId={urlFilters.specialtyId}
      />

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-success hover:shadow-xl transition-all duration-300 animate-slide-up">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Slots Disponibles</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.totalAvailableSlots || 0}</p>
                <p className="text-xs text-muted-foreground mt-2">Próximos 7 días</p>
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
                <p className="text-sm font-medium text-muted-foreground">Doctores Disponibles</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.availableDoctors || 0}</p>
                <p className="text-xs text-muted-foreground mt-2">Con horarios libres</p>
              </div>
              <div className="p-3 bg-info/10 rounded-lg">
                <Users className="w-8 h-8 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary hover:shadow-xl transition-all duration-300 animate-slide-up" style={{animationDelay: '0.2s'}}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Especialidades</p>
                <p className="text-3xl font-bold text-card-foreground mt-2">{specialties.length}</p>
                <p className="text-xs text-muted-foreground mt-2">Disponibles</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <FiltersBar
        specialties={specialties.map(s => ({ 
          id: s.id, 
          name: s.name, 
          description: s.description, 
          isActive: true, 
          createdAt: new Date().toISOString(), 
          updatedAt: new Date().toISOString() 
        }))}
        filters={filtersForBar}
        onFiltersChange={handleFiltersChange}
        onClear={handleClearFilters}
        isCompact={true}
      />

      {/* Indicador de doctor seleccionado */}
      {urlFilters.doctorId && (
        <Card className="border-l-4 border-l-primary animate-slide-down">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-card-foreground">
                    Viendo horarios de:{' '}
                    <span className="text-primary font-semibold">
                      Dr. {selectedDoctor?.user.firstName}{' '}
                      {selectedDoctor?.user.lastName}
                      {/* Dr. {doctors.find(d => d.id === urlFilters.doctorId)?.user.firstName}{' '} */}
                      {/* {doctors.find(d => d.id === urlFilters.doctorId)?.user.lastName} */}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {doctors.find(d => d.id === urlFilters.doctorId)?.specialty.name}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/patient/search-doctors')}
                  className="gap-2"
                >
                  ← Volver a búsqueda
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    updateFilters({ doctorId: null });
                    setViewMode('doctor');
                  }}
                  className="gap-2"
                >
                  <X className="w-4 h-4" />
                  Ver todos
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs de Vistas */}
      <Card className="animate-slide-up" style={{animationDelay: '0.3s'}}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Encuentra tu Cita Ideal
          </CardTitle>
          <CardDescription>
            Elige cómo deseas buscar tu cita médica
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="specialty" className="gap-2">
                <TrendingUp className="w-4 h-4" />
                Por Especialidad
              </TabsTrigger>
              <TabsTrigger value="doctor" className="gap-2">
                <Users className="w-4 h-4" />
                Por Doctor
              </TabsTrigger>
              <TabsTrigger value="next-available" className="gap-2">
                <Clock className="w-4 h-4" />
                Próximos
              </TabsTrigger>
              <TabsTrigger value="calendar" className="gap-2">
                <Calendar className="w-4 h-4" />
                Calendario
              </TabsTrigger>
            </TabsList>

            {/* Vista por Especialidad */}
            <TabsContent value="specialty" className="space-y-4">
              {specialties.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No hay especialidades disponibles</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {specialties.map((specialty) => (
                    <SpecialtyCard
                      key={specialty.id}
                      specialty={{ ...specialty, isActive: true, createdAt: '', updatedAt: '' }}
                      doctorCount={specialty.availableDoctors}
                      nextAvailableSlot={undefined}
                      onSelect={handleSpecialtySelect}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Vista por Doctor */}
            <TabsContent value="doctor" className="space-y-4">
              {doctors.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-semibold text-card-foreground">
                    No hay doctores disponibles
                  </p>
                  <p className="text-muted-foreground mt-2">
                    {urlFilters.specialtyId 
                      ? 'Intenta con otra especialidad o limpia los filtros'
                      : 'No hay horarios disponibles en este momento'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {doctors.map((doctor) => {
                    const nextSlot = doctor.nextAvailableSlots[0];
                    const syntheticSlot: CalendarSlot | undefined = nextSlot ? {
                      id: nextSlot.id,
                      type: 'slot',
                      startAt: nextSlot.startAt,
                      endAt: nextSlot.endAt,
                      status: SlotStatus.FREE,
                      isActive: true,
                      doctor: {
                        id: doctor.id,
                        cmp: doctor.cmp,
                        user: doctor.user,
                      },
                      specialty: doctor.specialty,
                      clinic: doctor.clinic,
                      schedule: {
                        id: '',
                        doctorId: doctor.id,
                        dayOfWeek: 0,
                        startTime: '',
                        endTime: '',
                        slotDuration: 30,
                        isActive: true,
                      },
                    } : undefined;

                    return (
                      <DoctorCard
                        key={doctor.id}
                        doctor={{
                          ...doctor,
                          yearsOfExperience: null,
                          attendedPatients: 0,
                          user: {
                            ...doctor.user,
                            gender: 'MALE' as const,
                          },
                          specialty: doctor.specialty,
                          clinic: {
                            ...doctor.clinic,
                            address: '',
                          },
                        }}
                        nextAvailableSlot={syntheticSlot}
                        onViewSchedule={handleDoctorViewSchedule}
                        onBookNow={handleBookNow}
                      />
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* Vista de Próximos Disponibles */}
            <TabsContent value="next-available">
              <NextAvailableList
                slots={nextAvailableSlots}
                onBookSlot={handleSlotClick}
                isLoading={isLoading}
              />
            </TabsContent>

            {/* Vista Calendario */}
            <TabsContent value="calendar" id="calendar-section">
              {filteredSlots.length > 0 ? (
                <CalendarView
                  slots={filteredSlots}
                  onSelectSlot={handleSlotClick}
                  onSelectAppointment={handleAppointmentClick}
                  isLoading={isLoading}
                  showNavigation={true}
                  onViewChange={handleViewChange}
                  onDateChange={handleDateChange}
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
                    {urlFilters.specialtyId || urlFilters.search
                      ? 'Intenta ajustar los filtros para ver más opciones'
                      : 'No hay horarios disponibles esta semana'}
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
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
            <li>Selecciona una especialidad o busca un doctor específico</li>
            <li>Revisa los horarios disponibles en las diferentes vistas</li>
            <li>Haz clic en "Reservar" o en un slot del calendario</li>
            <li>Completa el formulario con el motivo de tu consulta</li>
            <li>Elige tu método de pago (tarjeta o efectivo en clínica)</li>
            <li>Si pagas con tarjeta, completa el pago en los próximos 15 minutos</li>
            <li>Recibirás un email de confirmación una vez completado el pago</li>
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
