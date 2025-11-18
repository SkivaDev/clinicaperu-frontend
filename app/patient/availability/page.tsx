"use client";

import { useState, useMemo, useEffect, Suspense } from 'react';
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
import { startOfMonth, isSameMonth, format } from 'date-fns';
import { es } from 'date-fns/locale';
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
import { Specialty } from '@/types/specialty';
import { parseISO } from 'date-fns';
import { toast } from 'sonner';

type ViewMode = 'specialty' | 'doctor' | 'next-available' | 'calendar';

function PatientAvailabilityPageContent() {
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
  
  // Estados para carga mensual optimizada
  const [currentMonthStart, setCurrentMonthStart] = useState<Date>(startOfMonth(new Date()));
  const [navDirection, setNavDirection] = useState<'prev' | 'next' | null>(null);
  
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
    isFetching,
    isError,
    refetch
  } = usePatientAvailability({
    // Filtros dashboard general
    specialtyId: urlFilters.specialtyId,
    clinicId: urlFilters.clinicId,
    // Filtros modo calendario (solo cuando hay doctorId)
    ...(urlFilters.doctorId && {
      doctorId: urlFilters.doctorId,
      view: CalendarViewMode.MONTH, // Siempre cargar mes completo
      startDate: currentMonthStart.toISOString(), // Usar inicio del mes
    }),
  });

  const specialtiesForUi: Specialty[] = specialties.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    doctorsCount: s.availableDoctors,
    activeDoctorsCount: s.availableDoctors,
    upComingAppointmentsCount: s.availableSlots,
  }));

  // Mutations
  const { bookAppointment, isBooking, cancelAppointment } = useAppointmentMutations();

  // ===== HELPERS DE FILTRADO =====
  
  // Helper: Filtrar slots por franja horaria
  const filterSlotsByTimeOfDay = (slots: CalendarSlot[], timeOfDay?: 'all' | 'morning' | 'afternoon' | 'evening') => {
    if (!timeOfDay || timeOfDay === 'all') return slots;
    
    return slots.filter(slot => {
      try {
        const hour = parseISO(slot.startAt).getHours();
        if (timeOfDay === 'morning') return hour >= 8 && hour < 12;
        if (timeOfDay === 'afternoon') return hour >= 12 && hour < 18;
        if (timeOfDay === 'evening') return hour >= 18 && hour <= 20;
        return true;
      } catch {
        return true;
      }
    });
  };
  
  // Helper: Filtrar slots por fecha específica
  const filterSlotsByDate = (slots: CalendarSlot[], date?: string) => {
    if (!date) return slots;
    
    return slots.filter(slot => {
      try {
        const slotDate = parseISO(slot.startAt);
        const filterDate = new Date(date);
        return slotDate.toDateString() === filterDate.toDateString();
      } catch {
        return true;
      }
    });
  };

  // ✅ Convertir slots del dashboard a CalendarSlot para el calendario
  const calendarSlotsFormatted = useMemo(() => {
    if (!calendarSlots || calendarSlots.length === 0 || !selectedDoctor) return [];
    
    // No filtrar por fecha "futura" - permitir ver slots históricos cuando se navega a meses pasados
    return calendarSlots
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

  // ✅ Filtrar slots del calendario por filtros UI (timeOfDay, date)
  const filteredSlots = useMemo(() => {
    let slots = [...calendarSlotsFormatted];
    
    // Aplicar filtro de horario
    slots = filterSlotsByTimeOfDay(slots, urlFilters.timeOfDay);
    
    // Aplicar filtro de fecha
    slots = filterSlotsByDate(slots, urlFilters.date);

    return slots;
  }, [calendarSlotsFormatted, urlFilters.timeOfDay, urlFilters.date]);

  // ✅ Próximos 10 slots disponibles (para vista "next-available")
  // SIEMPRE aplica filtros de horario y fecha
  const nextAvailableSlots = useMemo(() => {
    let slots: CalendarSlot[] = [];
    
    // Si hay doctor seleccionado, usar slots del calendario ya filtrados
    if (urlFilters.doctorId && filteredSlots.length > 0) {
      slots = [...filteredSlots];
    } else {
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
      
      slots = syntheticSlots;
      
      // Aplicar filtros de horario y fecha a slots sintéticos
      slots = filterSlotsByTimeOfDay(slots, urlFilters.timeOfDay);
      slots = filterSlotsByDate(slots, urlFilters.date);
    }
    
    return slots
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
      .slice(0, 10);
  }, [doctors, filteredSlots, urlFilters.doctorId, urlFilters.timeOfDay, urlFilters.date]);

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

  // Sincronizar cambio de fecha (FiltersBar) con el calendario
  useEffect(() => {
    if (!urlFilters.date) return;

    try {
      const date = new Date(urlFilters.date);
      if (isNaN(date.getTime())) return;

      // Actualizar fecha visible del calendario
      setCurrentDate(date);

      // Asegurar que el mes actual del calendario coincide con la fecha filtrada
      const newMonthStart = startOfMonth(date);
      if (!isSameMonth(newMonthStart, currentMonthStart)) {
        setCurrentMonthStart(newMonthStart);
      }

      // Si hay doctor seleccionado, asegurarnos de estar en la vista Calendario y hacer scroll
      if (urlFilters.doctorId) {
        if (viewMode !== 'calendar') {
          setViewMode('calendar');
        }
        setTimeout(() => {
          document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    } catch {
      // Ignorar fechas inválidas
    }
  }, [urlFilters.date, urlFilters.doctorId, viewMode, currentMonthStart]);

  // Adaptar filtros para FiltersBar
  const filtersForBar: Filters = {
    specialtyId: urlFilters.specialtyId || '',
    timeOfDay: urlFilters.timeOfDay || 'all',
    date: urlFilters.date || '',
  };

  const hasTimeOrDateFilter =
    (urlFilters.timeOfDay && urlFilters.timeOfDay !== 'all') || !!urlFilters.date;

  // Doctores filtrados por disponibilidad (timeOfDay/date) para la vista "doctor"
  const filteredDoctorsForList = useMemo(() => {
    // Si no hay filtros de horario/fecha, usar la lista completa
    if (!hasTimeOrDateFilter) {
      return doctors;
    }

    return doctors.filter((doctor) => {
      if (!doctor.nextAvailableSlots || doctor.nextAvailableSlots.length === 0) {
        return false;
      }

      return doctor.nextAvailableSlots.some((slot) => {
        try {
          const slotDate = parseISO(slot.startAt);

          // Filtro de fecha
          if (urlFilters.date) {
            const filterDate = new Date(urlFilters.date);
            if (slotDate.toDateString() !== filterDate.toDateString()) {
              return false;
            }
          }

          // Filtro de franja horaria
          if (urlFilters.timeOfDay && urlFilters.timeOfDay !== 'all') {
            const hour = slotDate.getHours();
            if (urlFilters.timeOfDay === 'morning' && !(hour >= 8 && hour < 12)) return false;
            if (urlFilters.timeOfDay === 'afternoon' && !(hour >= 12 && hour < 18)) return false;
            if (urlFilters.timeOfDay === 'evening' && !(hour >= 18 && hour <= 20)) return false;
          }

          return true;
        } catch {
          return false;
        }
      });
    });
  }, [doctors, hasTimeOrDateFilter, urlFilters.timeOfDay, urlFilters.date]);

  // Handlers
  const handleSlotClick = (slot: CalendarSlot) => {
    // Validar que el slot no esté en el pasado
    try {
      const slotDate = parseISO(slot.startAt);
      const now = new Date();
      
      if (slotDate < now) {
        toast.error('No puedes reservar este horario', {
          description: 'Este horario ya pasó. Por favor selecciona un horario futuro.',
        });
        return;
      }
    } catch (error) {
      console.error('Error validating slot date:', error);
      toast.error('Error al validar el horario');
      return;
    }
    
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

  const handleClearFilters = () => {
    clearUrlFilters();
    setViewMode('specialty');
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
  
  const handleFiltersChange = (newFilters: Filters) => {
    updateFilters({
      specialtyId: newFilters.specialtyId || null,
      timeOfDay: newFilters.timeOfDay !== 'all' ? newFilters.timeOfDay : null,
      date: newFilters.date || null,
    });
  };

  // Helper para generar mensajes contextuales cuando no hay slots
  const getEmptyMessage = () => {
    // Si hay filtro de fecha específica
    if (urlFilters.date) {
      return {
        title: 'No hay slots para la fecha seleccionada',
        description: 'Este día no tiene horarios disponibles. Prueba con otra fecha o limpia el filtro.',
        action: (
          <Button
            onClick={() => updateFilters({ date: null })}
            variant="outline"
            size="sm"
          >
            Limpiar filtro de fecha
          </Button>
        ),
      };
    }
    
    // Si hay filtro de horario
    if (urlFilters.timeOfDay && urlFilters.timeOfDay !== 'all') {
      const timeLabels = {
        morning: 'mañana',
        afternoon: 'tarde',
        evening: 'noche',
      };
      return {
        title: 'No hay slots en este horario',
        description: `No hay horarios disponibles en la ${timeLabels[urlFilters.timeOfDay]}. Prueba con otro rango horario.`,
        action: (
          <Button
            onClick={() => updateFilters({ timeOfDay: 'all' })}
            variant="outline"
            size="sm"
          >
            Ver todos los horarios
          </Button>
        ),
      };
    }
    
    // Mensaje por defecto
    return {
      title: 'No hay slots en este período',
      description: 'Usa los controles de navegación arriba para explorar otros períodos o meses.',
      action: null,
    };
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
        specialties={specialtiesForUi}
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
        specialties={specialtiesForUi}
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

      {/* Indicador de filtros activos (fecha/horario) */}
      {hasTimeOrDateFilter && (
        <Card className="border-l-4 border-l-warning animate-slide-down bg-warning/5">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                <div className="p-2 bg-warning/10 rounded-lg">
                  <Clock className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-sm font-medium text-card-foreground">
                    Filtros activos:
                    {urlFilters.date && (
                      <span className="ml-2 text-warning font-semibold">
                        📅 {format(new Date(urlFilters.date), 'PPP', { locale: es })}
                      </span>
                    )}
                    {urlFilters.timeOfDay && urlFilters.timeOfDay !== 'all' && (
                      <span className="ml-2 text-warning font-semibold">
                        🕐 {urlFilters.timeOfDay === 'morning' ? 'Mañana' : 
                            urlFilters.timeOfDay === 'afternoon' ? 'Tarde' : 'Noche'}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Los resultados mostrados están filtrados. Limpia los filtros para ver todos los horarios.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateFilters({ date: null, timeOfDay: 'all' })}
                  className="gap-2"
                >
                  <X className="w-4 h-4" />
                  Limpiar filtros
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
              {hasTimeOrDateFilter && (
                <p className="text-xs text-muted-foreground">
                  Estás filtrando por horario y/o fecha. Estos filtros se aplican al ver{' '}
                  <span className="font-medium">Próximos</span> y{' '}
                  <span className="font-medium">Calendario</span>, pero las especialidades mostradas no se ocultan por disponibilidad puntual.
                </p>
              )}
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
                      specialty={{
                        id: specialty.id,
                        name: specialty.name,
                        description: specialty.description,
                        isActive: true,
                        createdAt: '',
                        updatedAt: '',
                        doctorsCount: specialty.availableDoctors,
                        activeDoctorsCount: specialty.availableDoctors,
                        upComingAppointmentsCount: specialty.availableSlots,
                      }}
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
              {filteredDoctorsForList.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-semibold text-card-foreground">
                    No hay doctores disponibles
                  </p>
                  <p className="text-muted-foreground mt-2">
                    {hasTimeOrDateFilter
                      ? 'No hay doctores con disponibilidad que coincida con los filtros seleccionados. Prueba cambiando la franja horaria o la fecha.'
                      : urlFilters.specialtyId
                        ? 'Intenta con otra especialidad o limpia los filtros'
                        : 'No hay horarios disponibles en este momento'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredDoctorsForList.map((doctor) => {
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
              <CalendarView
                slots={filteredSlots}
                onSelectSlot={handleSlotClick}
                onSelectAppointment={handleAppointmentClick}
                isLoading={isLoading}
                showNavigation={true}
                onViewChange={handleViewChange}
                onDateChange={handleDateChange}
                isPrevLoading={isPrevLoading}
                isNextLoading={isNextLoading}
                minTime={new Date(1970, 1, 1, 8, 0, 0)}
                maxTime={new Date(1970, 1, 1, 20, 0, 0)}
                showEmptyMessage={filteredSlots.length === 0 && !isLoading}
                emptyMessage={getEmptyMessage()}
              />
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
            <li>Haz clic en &ldquo;Reservar&rdquo; o en un slot del calendario</li>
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

export default function PatientAvailabilityPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-96">
          <div className="text-center animate-fade-in">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando disponibilidad...</p>
          </div>
        </div>
      }
    >
      <PatientAvailabilityPageContent />
    </Suspense>
  );
}
