"use client";

import { useState } from 'react';
// import { useAuth } from '@/hooks/useAuth';
import { useAppointmentMutations } from '@/hooks/useAppointmentMutations';
import { useCalendar } from '@/hooks/useCalendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { PatientSearch } from '@/components/doctor/PatientSearch';
import { CalendarView } from '@/components/calendar/CalendarView';
import { CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { User as UserType } from '@/types/auth';
import { CalendarSlot, CalendarScope, CalendarView as CalendarViewEnum, SlotStatus } from '@/types/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function DoctorBookAppointmentPage() {
  // const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<UserType | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const { doctorBookAppointment, isDoctorBooking } = useAppointmentMutations();

  const { data: calendarData, isLoading: loadingCalendar } = useCalendar({
    scope: CalendarScope.DOCTOR,
    view: CalendarViewEnum.WEEK,
    includeUnavailable: false,
  });

  const freeSlots = calendarData?.slots?.filter(slot => slot.status === SlotStatus.FREE) || [];

  const handleSelectPatient = (patient: UserType) => {
    setSelectedPatient(patient);
  };

  const handleSelectSlot = (slot: CalendarSlot) => {
    setSelectedSlot(slot);
  };

  const handleSubmit = () => {
    if (!selectedPatient || !selectedSlot || !reason) return;

    doctorBookAppointment(
      {
        slotId: selectedSlot.id,
        patientId: selectedPatient.id,
        reason,
        notes: notes || undefined,
        paymentMethod: 'CASH_AT_CLINIC',
      },
      {
        onSuccess: () => {
          // Reset form
          setSelectedPatient(null);
          setSelectedSlot(null);
          setReason('');
          setNotes('');
          setStep(1);
        },
      }
    );
  };

  const canGoNext = () => {
    if (step === 1) return selectedPatient !== null;
    if (step === 2) return selectedSlot !== null;
    if (step === 3) return reason.trim().length > 0;
    return false;
  };

  return (
    <div className="space-y-6 bg-background text-foreground">
      {/* Header */}
      <div className="animate-slide-down">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
          Reservar Cita para Paciente
        </h1>
        <p className="text-muted-foreground mt-1">
          Agenda citas para tus pacientes de forma rápida
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                s === step
                  ? 'bg-primary text-white'
                  : s < step
                  ? 'bg-success text-white'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {s < step ? <CheckCircle className="w-5 h-5" /> : s}
            </div>
            <span className={`text-sm font-medium ${s === step ? 'text-primary' : 'text-muted-foreground'}`}>
              {s === 1 ? 'Paciente' : s === 2 ? 'Horario' : 'Detalles'}
            </span>
            {s < 3 && <ArrowRight className="w-4 h-4 text-muted-foreground ml-2" />}
          </div>
        ))}
      </div>

      {/* Content */}
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle>
            {step === 1 && 'Paso 1: Buscar Paciente'}
            {step === 2 && 'Paso 2: Seleccionar Horario'}
            {step === 3 && 'Paso 3: Detalles de la Cita'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <PatientSearch onSelectPatient={handleSelectPatient} selectedPatient={selectedPatient} />
          )}

          {step === 2 && (
            <div className="space-y-4">
              {selectedSlot && (
                <Card className="border-l-4 border-l-success">
                  <CardContent className="p-4">
                    <p className="font-semibold text-card-foreground">
                      {format(new Date(selectedSlot.startAt), 'PPP p', { locale: es })}
                    </p>
                  </CardContent>
                </Card>
              )}
              <CalendarView
                slots={freeSlots}
                onSelectSlot={handleSelectSlot}
                isLoading={loadingCalendar}
                minTime={new Date(1970, 1, 1, 8, 0, 0)}
                maxTime={new Date(1970, 1, 1, 20, 0, 0)}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              {/* Resumen */}
              <Card className="bg-muted/50">
                <CardContent className="p-4 space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Paciente:</p>
                    <p className="font-semibold">{selectedPatient?.firstName} {selectedPatient?.lastName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fecha y hora:</p>
                    <p className="font-semibold">
                      {selectedSlot && format(new Date(selectedSlot.startAt), 'PPP p', { locale: es })}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Formulario */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reason">Motivo de consulta *</Label>
                  <Input
                    id="reason"
                    placeholder="Ej: Control post-operatorio"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notas adicionales (opcional)</Label>
                  <textarea
                    id="notes"
                    placeholder="Información relevante sobre la cita..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep(Math.max(1, step - 1))}
          disabled={step === 1}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Anterior
        </Button>
        {step < 3 ? (
          <Button
            onClick={() => setStep(step + 1)}
            disabled={!canGoNext()}
            className="gap-2 text-white"
          >
            Siguiente
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={!canGoNext() || isDoctorBooking}
            className="gap-2 text-white"
          >
            {isDoctorBooking ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Reservando...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Confirmar reserva
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
