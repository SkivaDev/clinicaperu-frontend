'use client';

import { VitalSigns } from '@/types/medical-record';
import { Activity, Droplet, Heart, Ruler, Weight } from 'lucide-react';

interface VitalSignsDisplayProps {
  vitalSigns?: VitalSigns;
}

export function VitalSignsDisplay({ vitalSigns }: VitalSignsDisplayProps) {
  if (!vitalSigns || Object.keys(vitalSigns).length === 0) {
    return (
      <div className="text-center py-6">
        <Activity className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
        <p className="text-sm text-muted-foreground">
          No se registraron signos vitales
        </p>
      </div>
    );
  }

  const signs = [
    {
      icon: Droplet,
      label: 'Presión Arterial',
      value: vitalSigns.bloodPressure,
      unit: 'mmHg',
      color: 'text-error',
      bgColor: 'bg-error/10',
    },
    {
      icon: Heart,
      label: 'Frecuencia Cardíaca',
      value: vitalSigns.heartRate,
      unit: 'bpm',
      color: 'text-error',
      bgColor: 'bg-error/10',
    },
    {
      icon: Activity,
      label: 'Temperatura',
      value: vitalSigns.temperature !== undefined 
        ? Number(vitalSigns.temperature).toFixed(1) 
        : undefined,
      unit: '°C',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      icon: Weight,
      label: 'Peso',
      value: vitalSigns.weight,
      unit: 'kg',
      color: 'text-info',
      bgColor: 'bg-info/10',
    },
    {
      icon: Ruler,
      label: 'Altura',
      value: vitalSigns.height,
      unit: 'cm',
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
  ];

  // Filtrar solo los signos que tienen valores
  const displayedSigns = signs.filter((sign) => sign.value !== undefined);

  if (displayedSigns.length === 0) {
    return (
      <div className="text-center py-6">
        <Activity className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
        <p className="text-sm text-muted-foreground">
          No se registraron signos vitales
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {displayedSigns.map((sign) => {
        const Icon = sign.icon;
        return (
          <div
            key={sign.label}
            className="flex items-center gap-3 p-4 rounded-lg border border-border bg-card/50 hover:bg-card transition-colors"
          >
            <div className={`p-3 rounded-lg ${sign.bgColor}`}>
              <Icon className={`w-5 h-5 ${sign.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                {sign.label}
              </p>
              <p className="text-lg font-bold text-foreground">
                {sign.value}
                {sign.unit && (
                  <span className="text-sm font-normal text-muted-foreground ml-1">
                    {sign.unit}
                  </span>
                )}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
