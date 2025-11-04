"use client";

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCalendar } from '@/hooks/useCalendar';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { CalendarView } from '@/components/calendar/CalendarView';
import { BookingModal } from '@/components/calendar/BookingModal';
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { CalendarScope, CalendarView as CalendarViewEnum, CalendarSlot } from '@/types/calendar';

const PatientDashboardPage = () => {
  const { user } = useAuth();
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  
  // Estados para controlar navegación y vista del calendario
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [currentView, setCurrentView] = useState<CalendarViewEnum>(CalendarViewEnum.WEEK);

  const { data, events, isLoading, refetch } = useCalendar({
    scope: CalendarScope.PATIENT,
    view: currentView,
    start: currentDate,
    includeUnavailable: false,
  });

  const { bookAppointment, isBooking, cancelAppointment, isCancelling } = useAppointmentMutations();

  const handleSlotClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setBookingModalOpen(true);
  };

  const handleAppointmentClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setDetailModalOpen(true);
  };

  const handleBooking = (data: { slotId: string; reason: string; notes?: string }) => {
    bookAppointment(data);
  };

  const handleCancelAppointment = (appointmentId: string) => {
    if (confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
      cancelAppointment(appointmentId);
      setDetailModalOpen(false);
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Mi Calendario</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Reserva tus citas y gestiona tu agenda
          </p>
        </div>
      </div>

      {/* Stats */}
      {data?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Slots Disponibles</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.available}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Slots Reservados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.booked}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Tasa de Ocupación</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.summary.totalSlots > 0 
                  ? ((data.summary.booked / data.summary.totalSlots) * 100).toFixed(1)
                  : 0}%
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Slots</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.totalSlots}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Calendario de Disponibilidad</CardTitle>
          <CardDescription>
            Haz clic en un slot verde para reservar tu cita
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CalendarView
            slots={data?.slots || []}
            onSelectSlot={handleSlotClick}
            onSelectAppointment={handleAppointmentClick}
            isLoading={isLoading}
            showNavigation={true}
            onViewChange={handleViewChange}
            onDateChange={handleDateChange}
          />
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

export default PatientDashboardPage;