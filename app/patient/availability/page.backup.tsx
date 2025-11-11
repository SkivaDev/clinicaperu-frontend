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
import { CheckoutModal } from '@/components/payment';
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
import { useAvailabilityFilters } from '@/hooks/useAvailabilityFilters';
import { useUrlSync } from '@/hooks/useUrlSync';
import { CalendarScope, CalendarView as CalendarViewEnum, CalendarSlot, SlotStatus } from '@/types/calendar';
import { format, parseISO, startOfDay, endOfDay, setHours } from 'date-fns';
import { es } from 'date-fns/locale';

type ViewMode = 'specialty' | 'doctor' | 'next-available' | 'calendar';

export default function PatientAvailabilityPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  // ✅ Single source of truth: Filtros desde URL
  const urlFilters = useAvailabilityFilters();
  const { updateFilters, clearFilters: clearUrlFilters } = useUrlSync('/patient/availability');
  
  // Estados de UI (no relacionados con filtros)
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
    slot?: { startAt: string }; // Hacer slot opcional
  } | null>(null);
  
  // Estados para controlar navegación y vista del calendario
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<CalendarViewEnum>(CalendarViewEnum.WEEK);
  
  // Adaptar filtros para FiltersBar (componente existente)
  const filtersForBar: Filters = {
    specialtyId: urlFilters.specialtyId || '',
    search: urlFilters.search || '',
    priceRange: [0, 1000], // No está en URL aún, mantener default
    timeOfDay: urlFilters.timeOfDay || 'all',
    date: urlFilters.date || '',
  };

  // Aplicar debounce al filtro de búsqueda (500ms) - solo para UI
  const debouncedSearch = useDebounce(urlFilters.search || '', 500);
  
  // Sincronizar viewMode cuando cambia doctorId en URL
  useEffect(() => {
    if (urlFilters.doctorId && viewMode !== 'calendar') {
      setViewMode('calendar');
      // Scroll al calendario cuando viene de otra página
      setTimeout(() => {
        document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    } else if (!urlFilters.doctorId && viewMode === 'calendar' && !urlFilters.specialtyId) {
      // Si se limpia el doctor y no hay especialidad, volver a vista inicial
      setViewMode('specialty');
    }
  }, [urlFilters.doctorId, urlFilters.specialtyId, viewMode]);

  // ✅ Fetch data con filtros de backend desde URL
  const { specialties, isLoading: loadingSpecialties } = usePublicSpecialties();
  
  const { doctors, isLoading: loadingDoctors } = usePublicDoctors({
    specialtyId: urlFilters.specialtyId || undefined,
    search: debouncedSearch || undefined, // Debounce para reducir llamadas
  });
  
  // Debug logging
  console.log('🔍 Availability Debug:', {
    doctorsCount: doctors.length,
    specialtiesCount: specialties.length,
    urlFilters,
    loadingDoctors,
    loadingSpecialties,
  });

  const { data: calendarData, isLoading: loadingCalendar, isError, refetch } = useCalendar({
    scope: CalendarScope.PATIENT,
    view: currentView,
    start: currentDate,
    includeUnavailable: false,
    doctorId: urlFilters.doctorId, // ✅ Filtro desde URL
  });

  // Mutations
  const { bookAppointment, isBooking, cancelAppointment, isCancelling } = useAppointmentMutations();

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

  // ✅ Filtrar slots por filtros avanzados
  // Backend ya filtró por doctorId, aquí solo filtramos UI (timeOfDay, date, search)
  const filteredSlots = useMemo(() => {
    let slots = [...freeSlots];

    // Backend ya filtró por doctorId, pero validamos por seguridad
    if (urlFilters.doctorId) {
      slots = slots.filter(slot => slot.doctor.id === urlFilters.doctorId);
    }

    // Filtro por especialidad (puede estar en backend, pero validamos aquí también)
    if (urlFilters.specialtyId) {
      const selectedSpecialty = specialties.find(s => s.id === urlFilters.specialtyId);
      if (selectedSpecialty) {
        slots = slots.filter(slot => slot.specialty?.name === selectedSpecialty.name);
      }
    }

    // ✅ Filtro frontend: Búsqueda de doctor (solo UI, no afecta API)
    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      slots = slots.filter(slot => {
        const fullName = `${slot.doctor.user.firstName} ${slot.doctor.user.lastName}`.toLowerCase();
        return fullName.includes(searchLower);
      });
    }

    // ✅ Filtro frontend: Horario del día (solo UI)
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

    // ✅ Filtro frontend: Fecha específica (solo UI)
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
  }, [freeSlots, urlFilters.doctorId, urlFilters.specialtyId, urlFilters.timeOfDay, urlFilters.date, debouncedSearch, specialties]);

  // Agrupar slots por doctor para mostrar "próximo disponible"
  const doctorsWithNextSlot = useMemo(() => {
    const doctorMap = new Map<string, { doctor: typeof doctors[0] | null, nextSlot: CalendarSlot }>();
    
    // Ordenar slots por fecha
    const sortedSlots = [...filteredSlots].sort((a, b) => 
      new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
    );

    console.log('👥 Grouping slots by doctor:', {
      totalSlots: sortedSlots.length,
      totalDoctors: doctors.length,
      slotDoctorIds: [...new Set(sortedSlots.map(s => s.doctor.id))],
      publicDoctorIds: doctors.map(d => d.id),
    });

    // Primero, agrupar todos los slots por doctor
    sortedSlots.forEach(slot => {
      if (!doctorMap.has(slot.doctor.id)) {
        // Buscar el doctor en la lista de doctores públicos
        const publicDoctor = doctors.find(d => d.id === slot.doctor.id);
        
        if (publicDoctor) {
          // Si encontramos el doctor en la API pública, usarlo
          doctorMap.set(slot.doctor.id, { doctor: publicDoctor, nextSlot: slot });
        } else {
          // Si NO está en la API pública, crear un doctor sintético desde los datos del slot
          // Esto puede pasar si el doctor está inactivo pero tiene slots creados
          const syntheticDoctor: typeof doctors[0] = {
            id: slot.doctor.id,
            cmp: slot.doctor.cmp,
            yearsOfExperience: null,
            consultationPrice: null,
            attendedPatients: 0,
            rating: 0,
            user: {
              firstName: slot.doctor.user.firstName,
              lastName: slot.doctor.user.lastName,
              profileImage: null,
              gender: 'MALE' as const, // Default, no lo tenemos del slot
            },
            specialty: slot.specialty,
            clinic: {
              ...slot.clinic,
              address: '', // No lo tenemos del slot, usamos vacío
            },
          };
          
          console.warn('⚠️ Creating synthetic doctor from slot (doctor not in public API):', {
            doctorId: slot.doctor.id,
            doctorName: `${slot.doctor.user.firstName} ${slot.doctor.user.lastName}`,
            reason: 'Doctor might be inactive or filtered out',
          });
          
          doctorMap.set(slot.doctor.id, { doctor: syntheticDoctor, nextSlot: slot });
        }
      }
    });

    const result = Array.from(doctorMap.values()).filter(item => item.doctor !== null);
    console.log('👥 Final doctors with slots:', result.length);
    return result as { doctor: typeof doctors[0]; nextSlot: CalendarSlot }[];
  }, [filteredSlots, doctors]);

  // Contar slots por especialidad
  const specialtyStats = useMemo(() => {
    const stats = new Map<string, { count: number; nextSlot: CalendarSlot | null }>();
    
    const sortedSlots = [...filteredSlots].sort((a, b) => 
      new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
    );
    
    console.log('📊 Calculating specialty stats:', {
      totalSlots: sortedSlots.length,
      totalSpecialties: specialties.length,
      sampleSlot: sortedSlots[0]?.specialty,
      sampleSpecialty: specialties[0],
    });
    
    sortedSlots.forEach(slot => {
      // Buscar la especialidad por nombre para obtener el ID
      const specialty = specialties.find(s => s.name === slot.specialty.name);
      if (specialty) {
        const specialtyId = specialty.id;
        const current = stats.get(specialtyId) || { count: 0, nextSlot: null };
        stats.set(specialtyId, {
          count: current.count + 1,
          nextSlot: current.nextSlot || slot,
        });
      } else {
        console.warn('⚠️ Specialty not found for slot:', {
          slotSpecialtyName: slot.specialty.name,
          availableSpecialties: specialties.map(s => s.name),
        });
      }
    });

    console.log('📊 Specialty stats calculated:', stats.size, 'specialties');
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

    const result = {
      totalAvailable: filteredSlots.length,
      todayAvailable,
      doctorsAvailable: uniqueDoctors.size,
    };
    
    console.log('📈 Stats calculated:', result);
    return result;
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

  const handleBooking = async (formData: { slotId: string; reason: string; notes?: string; paymentMethod: 'SIMULATED_CARD' | 'CASH_AT_CLINIC' }) => {
    bookAppointment(formData, {
      onSuccess: (data: any) => {
        setBookingModalOpen(false);
        
        // HU-030: Si el pago es con tarjeta, abrir modal de checkout
        if (formData.paymentMethod === 'SIMULATED_CARD' && data.payment.status === 'PENDING') {
          console.log('Datos de checkout:', data); // Debug
          setCheckoutData({
            paymentId: data.paymentId,
            amount: data.payment.amount,
            currency: data.payment.currency,
            expiresAt: data.payment.expiresAt,
            doctor: data.doctor,
            slot: data.slot || selectedSlot, // Fallback al slot original
          });
          setCheckoutModalOpen(true);
        } else if (formData.paymentMethod === 'CASH_AT_CLINIC') {
          // Pago en efectivo: redirigir a citas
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
      doctorId: null // Limpiar doctor si había uno seleccionado
    });
    setViewMode('doctor');
  };

  const handleDoctorViewSchedule = (doctorId: string) => {
    updateFilters({ 
      doctorId, 
      specialtyId: null, // Limpiar especialidad
      search: null // Limpiar búsqueda
    });
    setViewMode('calendar');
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

  const handleClearFilters = () => {
    clearUrlFilters();
    setViewMode('specialty');
  };
  
  // Handler para cambios de filtros desde FiltersBar
  const handleFiltersChange = (newFilters: Filters) => {
    updateFilters({
      specialtyId: newFilters.specialtyId || null,
      search: newFilters.search || null,
      timeOfDay: newFilters.timeOfDay !== 'all' ? newFilters.timeOfDay : null,
      date: newFilters.date || null,
    });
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
        selectedSpecialtyId={urlFilters.specialtyId}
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
                      Dr. {doctors.find(d => d.id === urlFilters.doctorId)?.user.firstName}{' '}
                      {doctors.find(d => d.id === urlFilters.doctorId)?.user.lastName}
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
                    {urlFilters.specialtyId 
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
