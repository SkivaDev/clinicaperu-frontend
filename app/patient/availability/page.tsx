"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
import { SearchHero } from '@/components/availability/SearchHero';
import { SpecialtyCard } from '@/components/availability/SpecialtyCard';
import { DoctorCard } from '@/components/availability/DoctorCard';
import { NextAvailableList } from '@/components/availability/NextAvailableList';
import { FiltersBar, Filters } from '@/components/availability/FiltersBar';
import { useAuth } from '@/hooks/useAuth';
import { useCalendar } from '@/hooks/useCalendar';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { usePublicDoctors } from '@/hooks/public/usePublicDoctors';
import { usePublicSpecialties } from '@/hooks/public/usePublicSpecialties';
import { useDebounce } from '@/hooks/useDebounce';
import { CalendarScope, CalendarView as CalendarViewEnum, CalendarSlot, SlotStatus } from '@/types/calendar';
import { format, parseISO, startOfDay, endOfDay, setHours } from 'date-fns';
import { es } from 'date-fns/locale';

type ViewMode = 'specialty' | 'doctor' | 'next-available' | 'calendar';

export default function PatientAvailabilityPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  
  // Obtener doctorId de URL si existe
  const doctorIdFromUrl = searchParams.get('doctorId');
  
  // Estados principales
  const [viewMode, setViewMode] = useState<ViewMode>(doctorIdFromUrl ? 'calendar' : 'specialty');
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>(doctorIdFromUrl || undefined);
  
  // Estados para controlar navegación y vista del calendario
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<CalendarViewEnum>(CalendarViewEnum.WEEK);
  
  // Filtros
  const [filters, setFilters] = useState<Filters>({
    specialtyId: searchParams.get('specialtyId') || '',
    search: '',
    priceRange: [0, 1000],
    timeOfDay: 'all',
    date: '',
  });

  // Aplicar debounce al filtro de búsqueda (500ms)
  const debouncedSearch = useDebounce(filters.search, 500);

  // Fetch data
  const { specialties, isLoading: loadingSpecialties } = usePublicSpecialties();
  
  const { doctors, isLoading: loadingDoctors } = usePublicDoctors({
    specialtyId: filters.specialtyId || undefined,
    search: debouncedSearch || undefined,
  });

  const { data: calendarData, isLoading: loadingCalendar, isError, refetch } = useCalendar({
    scope: CalendarScope.PATIENT,
    view: currentView,
    start: currentDate,
    includeUnavailable: false,
    doctorId: selectedDoctorId, // Filtrar por doctor seleccionado si existe
  });

  // Mutations
  const { bookAppointment, isBooking, cancelAppointment, isCancelling } = useAppointmentMutations();

  // Sincronizar estado cuando cambian los parámetros de URL (solo al montar o cuando cambia la URL externamente)
  useEffect(() => {
    const doctorIdFromParams = searchParams.get('doctorId');
    const specialtyIdFromParams = searchParams.get('specialtyId');
    
    // Solo actualizar si el parámetro existe y es diferente al estado actual
    if (doctorIdFromParams && doctorIdFromParams !== selectedDoctorId) {
      setSelectedDoctorId(doctorIdFromParams);
      setViewMode('calendar');
      // Scroll al calendario cuando viene de otra página
      setTimeout(() => {
        document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    } else if (!doctorIdFromParams && selectedDoctorId) {
      // Si no hay doctorId en URL pero hay uno seleccionado, limpiarlo (ej: botón back)
      setSelectedDoctorId(undefined);
    }
    
    if (specialtyIdFromParams && specialtyIdFromParams !== filters.specialtyId) {
      setFilters(prev => ({ ...prev, specialtyId: specialtyIdFromParams }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get('doctorId'), searchParams.get('specialtyId')]);

  // Filtrar solo slots FREE y futuros
  const freeSlots = useMemo(() => {
    if (!calendarData?.slots) return [];
    const now = new Date();
    
    return calendarData.slots.filter(slot => {
      // Solo slots FREE
      if (slot.status !== SlotStatus.FREE) return false;
      
      // Solo slots futuros (startAt >= ahora)
      try {
        const slotDate = parseISO(slot.startAt);
        return slotDate >= now;
      } catch (error) {
        console.error('Error parsing slot date:', slot.startAt);
        return false;
      }
    });
  }, [calendarData?.slots]);

  console.log(calendarData);

  // Filtrar slots por filtros avanzados
  const filteredSlots = useMemo(() => {
    let slots = [...freeSlots];

    // Filtro por doctor seleccionado (prioridad más alta)
    if (selectedDoctorId) {
      slots = slots.filter(slot => slot.doctor.id === selectedDoctorId);
    }

    // Filtro por especialidad
    if (filters.specialtyId) {
      const selectedSpecialty = specialties.find(s => s.id === filters.specialtyId);
      if (selectedSpecialty) {
        slots = slots.filter(slot => slot.specialty?.name === selectedSpecialty.name);
      }
    }

    // Filtro por búsqueda de doctor (usando valor con debounce)
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      slots = slots.filter(slot => {
        const fullName = `${slot.doctor.user.firstName} ${slot.doctor.user.lastName}`.toLowerCase();
        return fullName.includes(searchLower);
      });
    }

    // Filtro por horario del día
    if (filters.timeOfDay !== 'all') {
      slots = slots.filter(slot => {
        try {
          const hour = parseISO(slot.startAt).getHours();
          if (filters.timeOfDay === 'morning') return hour >= 8 && hour < 12;
          if (filters.timeOfDay === 'afternoon') return hour >= 12 && hour < 18;
          if (filters.timeOfDay === 'evening') return hour >= 18 && hour <= 20;
          return true;
        } catch {
          return true;
        }
      });
    }

    // Filtro por fecha específica
    if (filters.date) {
      slots = slots.filter(slot => {
        try {
          const slotDate = parseISO(slot.startAt);
          const filterDate = new Date(filters.date);
          return slotDate.toDateString() === filterDate.toDateString();
        } catch {
          return true;
        }
      });
    }

    return slots;
  }, [freeSlots, selectedDoctorId, filters.specialtyId, filters.timeOfDay, filters.date, debouncedSearch, specialties]);

  // Agrupar slots por doctor para mostrar "próximo disponible"
  const doctorsWithNextSlot = useMemo(() => {
    const doctorMap = new Map<string, { doctor: typeof doctors[0], nextSlot: CalendarSlot }>();
    
    // Ordenar slots por fecha
    const sortedSlots = [...filteredSlots].sort((a, b) => 
      new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
    );

    sortedSlots.forEach(slot => {
      if (!doctorMap.has(slot.doctor.id)) {
        const doctor = doctors.find(d => d.id === slot.doctor.id);
        if (doctor) {
          doctorMap.set(slot.doctor.id, { doctor, nextSlot: slot });
        }
      }
    });

    return Array.from(doctorMap.values());
  }, [filteredSlots, doctors]);

  // Contar slots por especialidad
  const specialtyStats = useMemo(() => {
    const stats = new Map<string, { count: number; nextSlot: CalendarSlot | null }>();
    
    const sortedSlots = [...filteredSlots].sort((a, b) => 
      new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
    );
    // console.log("sortedSlots", sortedSlots);
    sortedSlots.forEach(slot => {
      // Buscar la especialidad por nombre para obtener el ID
      // console.log("slot", slot);
      // console.log("slot", slot.doctor.specialty.name);
      const specialty = specialties.find(s => s.name == slot.specialty.name);
      // console.log("specialty", specialty);
      if (specialty) {
        const specialtyId = specialty.id;
        const current = stats.get(specialtyId) || { count: 0, nextSlot: null };
        // console.log("current", current);
        stats.set(specialtyId, {
          count: current.count + 1,
          nextSlot: current.nextSlot || slot,
        });
      }
    });

    return stats;
  }, [filteredSlots, specialties]);

  // Próximos 10 slots disponibles
  const nextAvailableSlots = useMemo(() => {
    return [...filteredSlots]
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
      .slice(0, 10);
  }, [filteredSlots]);

  // Estadísticas
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAvailable = filteredSlots.filter(slot => {
      const slotDate = new Date(slot.startAt);
      return slotDate >= today && slotDate < tomorrow;
    }).length;

    const uniqueDoctors = new Set(filteredSlots.map(slot => slot.doctor.id));

    return {
      totalAvailable: filteredSlots.length,
      todayAvailable,
      doctorsAvailable: uniqueDoctors.size,
    };
  }, [filteredSlots]);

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

  const handleSpecialtySelect = (specialtyId: string) => {
    setFilters(prev => ({ ...prev, specialtyId }));
    setViewMode('doctor');
    // Actualizar URL
    if (specialtyId) {
      router.replace(`/patient/availability?specialtyId=${specialtyId}`, { scroll: false });
    }
  };

  const handleDoctorViewSchedule = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
    setFilters(prev => ({ ...prev, specialtyId: '', search: '' }));
    setViewMode('calendar');
    // Actualizar URL
    router.replace(`/patient/availability?doctorId=${doctorId}`, { scroll: false });
    // Scroll al calendario
    setTimeout(() => {
      document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleBookNow = (doctorId: string, slotId: string) => {
    const slot = filteredSlots.find(s => s.id === slotId);
    if (slot) {
      handleSlotClick(slot);
    }
  };

  // Callbacks para cuando cambian la vista o fecha en el calendario
  const handleViewChange = (view: CalendarViewEnum) => {
    setCurrentView(view);
    refetch();
  };

  const handleDateChange = (date: Date) => {
    setCurrentDate(date);
    refetch();
  };

  const clearFilters = () => {
    setFilters({
      specialtyId: '',
      search: '',
      priceRange: [0, 1000],
      timeOfDay: 'all',
      date: '',
    });
    setSelectedDoctorId(undefined);
  };

  // Loading
  if (loadingSpecialties || loadingDoctors || loadingCalendar) {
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
        specialties={specialties}
        onSelectSpecialty={handleSpecialtySelect}
        selectedSpecialtyId={filters.specialtyId}
      />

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

      {/* Filtros */}
      <FiltersBar
        specialties={specialties}
        filters={filters}
        onFiltersChange={setFilters}
        onClear={clearFilters}
        isCompact={true}
      />

      {/* Indicador de doctor seleccionado */}
      {selectedDoctorId && (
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
                      Dr. {doctors.find(d => d.id === selectedDoctorId)?.user.firstName}{' '}
                      {doctors.find(d => d.id === selectedDoctorId)?.user.lastName}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {doctors.find(d => d.id === selectedDoctorId)?.specialty.name}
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
                    setSelectedDoctorId(undefined);
                    setViewMode('doctor');
                    router.replace('/patient/availability', { scroll: false });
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
                  {specialties.map((specialty) => {
                    const stats = specialtyStats.get(specialty.id);
                    return (
                      <SpecialtyCard
                        key={specialty.id}
                        specialty={specialty}
                        doctorCount={stats?.count || 0}
                        nextAvailableSlot={stats?.nextSlot?.startAt}
                        onSelect={handleSpecialtySelect}
                      />
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* Vista por Doctor */}
            <TabsContent value="doctor" className="space-y-4">
              {doctorsWithNextSlot.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-semibold text-card-foreground">
                    No hay doctores disponibles
                  </p>
                  <p className="text-muted-foreground mt-2">
                    {filters.specialtyId 
                      ? 'Intenta con otra especialidad o limpia los filtros'
                      : 'No hay horarios disponibles en este momento'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {doctorsWithNextSlot.map(({ doctor, nextSlot }) => (
                    <DoctorCard
                      key={doctor.id}
                      doctor={doctor}
                      nextAvailableSlot={nextSlot}
                      onViewSchedule={handleDoctorViewSchedule}
                      onBookNow={handleBookNow}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Vista de Próximos Disponibles */}
            <TabsContent value="next-available">
              <NextAvailableList
                slots={nextAvailableSlots}
                onBookSlot={handleSlotClick}
                isLoading={loadingCalendar}
              />
            </TabsContent>

            {/* Vista Calendario */}
            <TabsContent value="calendar" id="calendar-section">
              {filteredSlots.length > 0 ? (
                <CalendarView
                  slots={filteredSlots}
                  onSelectSlot={handleSlotClick}
                  onSelectAppointment={handleAppointmentClick}
                  isLoading={loadingCalendar}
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
                    {filters.specialtyId || filters.search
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
            <li>Confirma tu reserva y recibirás un email de confirmación</li>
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
