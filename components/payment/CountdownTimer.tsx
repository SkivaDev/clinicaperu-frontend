'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { formatTimeRemaining, getTimeRemainingMs } from '@/lib/payment-utils';

interface CountdownTimerProps {
  expiresAt: string;
  onExpire?: () => void;
}

/**
 * Componente de cuenta regresiva para pagos (HU-030)
 */
export function CountdownTimer({ expiresAt, onExpire }: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    // Calcular tiempo inicial
    setTimeRemaining(getTimeRemainingMs(expiresAt));

    const interval = setInterval(() => {
      const remaining = getTimeRemainingMs(expiresAt);
      setTimeRemaining(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const isUrgent = timeRemaining < 5 * 60 * 1000; // Menos de 5 minutos
  const isCritical = timeRemaining < 2 * 60 * 1000; // Menos de 2 minutos

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
        isCritical
          ? 'bg-error/10 border-error text-error'
          : isUrgent
          ? 'bg-warning/10 border-warning text-warning'
          : 'bg-primary/10 border-primary text-primary'
      }`}
    >
      <Clock className={`w-5 h-5 ${isCritical ? 'animate-pulse' : ''}`} />
      <div>
        <p className="text-xs font-medium">Tiempo restante</p>
        <p className="text-lg font-bold tabular-nums">
          {formatTimeRemaining(timeRemaining)}
        </p>
      </div>
    </div>
  );
}
