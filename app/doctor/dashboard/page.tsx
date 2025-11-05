"use client";

import { useState } from 'react';
import { Calendar, Clock, Users, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CalendarView } from '@/components/calendar/CalendarView';
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';
import { useAuth } from '@/hooks/useAuth';
import { useCalendar } from '@/hooks/useCalendar';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { CalendarScope, CalendarView as CalendarViewEnum, CalendarSlot } from '@/types/calendar';

export default function DoctorDashboardPage() {
  const { user } = useAuth();
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const { data, isLoading } = useCalendar({
    scope: CalendarScope.DOCTOR,
    view: CalendarViewEnum.WEEK,
    includeUnavailable: true,
  });

  const { markAsAttended, isMarkingAttended } = useAppointmentMutations();

  const handleAppointmentClick = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
    setDetailModalOpen(true);
  };

  const handleMarkAttended = (appointmentId: string) => {
    markAsAttended(appointmentId);
  };

  // Calculate stats from data
  const stats = data?.summary ? [
    { 
      name: 'Citas Reservadas', 
      value: data.summary.booked.toString(), 
      icon: Calendar, 
      change: `${data.summary.booked} de ${data.summary.totalSlots}`,
      changeType: 'neutral' as const
    },
    { 
      name: 'Slots Disponibles', 
      value: data.summary.available.toString(), 
      icon: Clock, 
      change: `${data.summary.held} en espera`,
      changeType: 'neutral' as const
    },
    { 
      name: 'Ocupación', 
      value: `${data.summary.totalSlots > 0 ? ((data.summary.booked / data.summary.totalSlots) * 100).toFixed(0) : 0}%`, 
      icon: Activity, 
      change: `${data.summary.booked} citas`,
      changeType: 'neutral' as const
    },
    { 
      name: 'Bloqueados', 
      value: data.summary.blocked.toString(), 
      icon: Users, 
      change: `${data.summary.totalSlots} total`,
      changeType: 'neutral' as const
    },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Bienvenido, Dr. {user?.firstName} {user?.lastName}
          </h2>
          <p className="text-muted-foreground">
            Aquí está tu agenda de la semana
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      {data?.summary && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.name} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.name}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-gray-500">
                  {stat.change}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Mi Agenda Semanal</CardTitle>
          <CardDescription>
            Vista de tus horarios y citas programadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CalendarView
            slots={data?.slots || []}
            onSelectAppointment={handleAppointmentClick}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      {/* Appointment Detail Modal */}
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