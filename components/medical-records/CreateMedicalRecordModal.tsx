'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createMedicalRecordSchema,
  CreateMedicalRecordFormData,
} from '@/lib/validations/medical-record';
import { useCreateMedicalRecord } from '@/hooks/useCreateMedicalRecord';
import { Appointment } from '@/types/appointment';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  FileText,
  Save,
  User,
  Calendar,
  Activity,
  Droplet,
  Heart,
  Ruler,
  Weight,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface CreateMedicalRecordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  onSuccess?: () => void;
}

export function CreateMedicalRecordModal({
  open,
  onOpenChange,
  appointment,
  onSuccess,
}: CreateMedicalRecordModalProps) {
  const { createMedicalRecord, isCreating } = useCreateMedicalRecord();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<CreateMedicalRecordFormData>({
    resolver: zodResolver(createMedicalRecordSchema),
    defaultValues: {
      appointmentId: appointment?.id || '',
      recordType: 'CONSULTATION',
      diagnosis: '',
      prescription: '',
      notes: '',
      vitalSigns: undefined,
    },
  });

  const [showVitalSigns, setShowVitalSigns] = useState(false);

  // Log validation errors
  if (Object.keys(errors).length > 0) {
    console.log("❌ Form validation errors:", errors);
  }

  const onSubmit = async (data: CreateMedicalRecordFormData) => {
    if (!appointment) return;

    console.log("submit medical record", data);
    
    // Clean vital signs - remove NaN and empty strings
    let cleanedVitalSigns = undefined;
    if (showVitalSigns && data.vitalSigns) {
      const vs = data.vitalSigns;
      cleanedVitalSigns = {
        bloodPressure: vs.bloodPressure && vs.bloodPressure !== '' ? vs.bloodPressure : undefined,
        heartRate: vs.heartRate && !isNaN(vs.heartRate) ? vs.heartRate : undefined,
        temperature: vs.temperature && !isNaN(vs.temperature) ? vs.temperature : undefined,
        weight: vs.weight && !isNaN(vs.weight) ? vs.weight : undefined,
        height: vs.height && !isNaN(vs.height) ? vs.height : undefined,
      };
      
      // If all vital signs are undefined, don't send the object
      if (Object.values(cleanedVitalSigns).every(v => v === undefined)) {
        cleanedVitalSigns = undefined;
      }
    }

    // Clean empty optional fields
    const cleanData = {
      ...data,
      appointmentId: appointment.id,
      prescription: data.prescription || undefined,
      notes: data.notes || undefined,
      vitalSigns: cleanedVitalSigns,
    };

    console.log("cleaned data to send:", cleanData);

    createMedicalRecord(cleanData, {
      onSuccess: () => {
        reset();
        setShowVitalSigns(false);
        onOpenChange(false);
        onSuccess?.();
      },
    });
  };

  const handleClose = () => {
    reset();
    setShowVitalSigns(false);
    onOpenChange(false);
  };

  if (!appointment) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Crear Expediente Médico
          </DialogTitle>
          <DialogDescription>
            Complete los detalles del expediente médico para esta consulta
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          {/* Patient & Appointment Info */}
          <div className="p-4 bg-muted/50 rounded-lg space-y-3">
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Paciente</p>
                <p className="text-sm font-semibold text-foreground">
                  {appointment.user?.firstName} {appointment.user?.lastName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Fecha de consulta</p>
                <p className="text-sm font-semibold text-foreground">
                  {appointment.slot && format(new Date(appointment.slot.startAt), 'PPP', { locale: es })}
                </p>
              </div>
            </div>
            {appointment.reason && (
              <div className="flex items-start gap-3">
                <Activity className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Motivo de consulta</p>
                  <p className="text-sm text-foreground">{appointment.reason}</p>
                </div>
              </div>
            )}
          </div>

          {/* Record Type */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Tipo de Consulta <span className="text-error">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'CONSULTATION', label: 'Consulta', color: 'info' },
                { value: 'FOLLOW_UP', label: 'Seguimiento', color: 'success' },
                { value: 'EMERGENCY', label: 'Emergencia', color: 'error' },
              ].map((type) => (
                <label
                  key={type.value}
                  className={`
                    relative flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all
                    ${
                      watch('recordType') === type.value
                        ? `border-${type.color} bg-${type.color}/10`
                        : 'border-border hover:border-primary/50'
                    }
                  `}
                >
                  <input
                    type="radio"
                    value={type.value}
                    {...register('recordType')}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{type.label}</span>
                </label>
              ))}
            </div>
            {errors.recordType && (
              <p className="text-xs text-error">{errors.recordType.message}</p>
            )}
          </div>

          {/* Diagnosis */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Diagnóstico <span className="text-error">*</span>
            </label>
            <textarea
              {...register('diagnosis')}
              rows={4}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Describa el diagnóstico completo..."
            />
            {errors.diagnosis && (
              <p className="text-xs text-error">{errors.diagnosis.message}</p>
            )}
          </div>

          {/* Prescription */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Receta Médica
            </label>
            <textarea
              {...register('prescription')}
              rows={4}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Medicamentos, dosis, duración..."
            />
            {errors.prescription && (
              <p className="text-xs text-error">{errors.prescription.message}</p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Notas Adicionales
            </label>
            <textarea
              {...register('notes')}
              rows={3}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Observaciones, recomendaciones..."
            />
            {errors.notes && (
              <p className="text-xs text-error">{errors.notes.message}</p>
            )}
          </div>

          {/* Vital Signs Toggle */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showVitalSigns"
              checked={showVitalSigns}
              onChange={(e) => setShowVitalSigns(e.target.checked)}
              className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
            />
            <label
              htmlFor="showVitalSigns"
              className="text-sm font-medium text-foreground cursor-pointer"
            >
              Agregar signos vitales
            </label>
          </div>

          {/* Vital Signs */}
          {showVitalSigns && (
            <div className="p-4 border border-border rounded-lg space-y-4">
              <h4 className="text-sm font-semibold text-foreground">
                Signos Vitales
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Blood Pressure */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Droplet className="w-4 h-4 text-error" />
                    Presión Arterial
                  </label>
                  <input
                    type="text"
                    {...register('vitalSigns.bloodPressure')}
                    placeholder="120/80"
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  {errors.vitalSigns?.bloodPressure && (
                    <p className="text-xs text-error">
                      {errors.vitalSigns.bloodPressure.message}
                    </p>
                  )}
                </div>

                {/* Heart Rate */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Heart className="w-4 h-4 text-error" />
                    Frecuencia Cardíaca (bpm)
                  </label>
                  <input
                    type="number"
                    {...register('vitalSigns.heartRate', {
                      valueAsNumber: true,
                    })}
                    placeholder="72"
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  {errors.vitalSigns?.heartRate && (
                    <p className="text-xs text-error">
                      {errors.vitalSigns.heartRate.message}
                    </p>
                  )}
                </div>

                {/* Temperature */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Activity className="w-4 h-4 text-warning" />
                    Temperatura (°C)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    {...register('vitalSigns.temperature', {
                      valueAsNumber: true,
                    })}
                    placeholder="36.5"
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  {errors.vitalSigns?.temperature && (
                    <p className="text-xs text-error">
                      {errors.vitalSigns.temperature.message}
                    </p>
                  )}
                </div>

                {/* Weight */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Weight className="w-4 h-4 text-info" />
                    Peso (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    {...register('vitalSigns.weight', {
                      valueAsNumber: true,
                    })}
                    placeholder="70.5"
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  {errors.vitalSigns?.weight && (
                    <p className="text-xs text-error">
                      {errors.vitalSigns.weight.message}
                    </p>
                  )}
                </div>

                {/* Height */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-success" />
                    Altura (cm)
                  </label>
                  <input
                    type="number"
                    {...register('vitalSigns.height', {
                      valueAsNumber: true,
                    })}
                    placeholder="170"
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  {errors.vitalSigns?.height && (
                    <p className="text-xs text-error">
                      {errors.vitalSigns.height.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isCreating}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isCreating}
              className="flex-1 gap-2"
            >
              {isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar Expediente
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
