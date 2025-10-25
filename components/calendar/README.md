# Calendar Components

Componentes del sistema de calendario interactivo para ClinicaPerú.

## Componentes

### CalendarView
Vista principal del calendario usando react-big-calendar.

```tsx
import { CalendarView } from '@/components/calendar/CalendarView';

<CalendarView
  slots={data?.slots || []}
  onSelectSlot={handleSlotClick}
  onSelectAppointment={handleAppointmentClick}
  isLoading={isLoading}
/>
```

**Props:**
- `slots`: Array de CalendarSlot
- `onSelectSlot?`: Callback al hacer click en slot libre
- `onSelectAppointment?`: Callback al hacer click en cita
- `defaultView?`: 'week' | 'day' (default: 'week')
- `minTime?`: Hora de inicio (default: 8am)
- `maxTime?`: Hora de fin (default: 8pm)
- `isLoading?`: Estado de carga

### BookingModal
Modal para reservar citas (pacientes).

```tsx
import { BookingModal } from '@/components/calendar/BookingModal';

<BookingModal
  open={bookingModalOpen}
  onOpenChange={setBookingModalOpen}
  slot={selectedSlot}
  onSubmit={handleBooking}
  isLoading={isBooking}
/>
```

**Props:**
- `open`: boolean - Estado del modal
- `onOpenChange`: (open: boolean) => void
- `slot`: CalendarSlot | null - Slot seleccionado
- `onSubmit`: (data: BookingFormData) => void
- `isLoading?`: boolean

### AppointmentDetailModal
Modal para ver detalles de citas.

```tsx
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';

<AppointmentDetailModal
  open={detailModalOpen}
  onOpenChange={setDetailModalOpen}
  slot={selectedSlot}
  canCancel={true}
  onCancel={handleCancelAppointment}
/>
```

**Props:**
- `open`: boolean
- `onOpenChange`: (open: boolean) => void
- `slot`: CalendarSlot | null
- `canCancel?`: boolean - Mostrar botón cancelar
- `onCancel?`: (appointmentId: string) => void

## Hooks

### useAppointmentMutations

```tsx
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';

const {
  bookAppointment,
  isBooking,
  cancelAppointment,
  isCancelling,
} = useAppointmentMutations();

// Reservar cita
bookAppointment({
  slotId: 'slot-id',
  reason: 'Consulta general',
  notes: 'Notas opcionales',
});

// Cancelar cita
cancelAppointment('appointment-id');
```

## Colores por Estado

### Slots
- **FREE**: Verde (#10b981)
- **BOOKED**: Azul (#3b82f6)
- **HELD**: Amarillo (#f59e0b)
- **BLOCKED**: Gris (#6b7280)

### Appointments
- **CONFIRMED**: Azul (#3b82f6)
- **PENDING**: Amarillo (#f59e0b)
- **CANCELLED**: Gris (#6b7280)
- **ATTENDED**: Verde (#10b981)
- **NO_SHOW**: Rojo (#ef4444)

## Ejemplo Completo

```tsx
'use client';

import { useState } from 'react';
import { useCalendar } from '@/hooks/useCalendar';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { CalendarView } from '@/components/calendar/CalendarView';
import { BookingModal } from '@/components/calendar/BookingModal';
import { AppointmentDetailModal } from '@/components/calendar/AppointmentDetailModal';
import { CalendarScope, CalendarView as CalendarViewEnum, CalendarSlot } from '@/types/calendar';

export default function MyCalendar() {
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const { data, isLoading } = useCalendar({
    scope: CalendarScope.PATIENT,
    view: CalendarViewEnum.WEEK,
  });

  const { bookAppointment, isBooking } = useAppointmentMutations();

  return (
    <>
      <CalendarView
        slots={data?.slots || []}
        onSelectSlot={(slot) => {
          setSelectedSlot(slot);
          setBookingModalOpen(true);
        }}
        onSelectAppointment={(slot) => {
          setSelectedSlot(slot);
          setDetailModalOpen(true);
        }}
        isLoading={isLoading}
      />

      <BookingModal
        open={bookingModalOpen}
        onOpenChange={setBookingModalOpen}
        slot={selectedSlot}
        onSubmit={bookAppointment}
        isLoading={isBooking}
      />

      <AppointmentDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        slot={selectedSlot}
      />
    </>
  );
}
```
