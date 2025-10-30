'use client';

import { getPasswordStrength } from '@/lib/validations/profile';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password: string;
}

/**
 * Componente para mostrar la fortaleza de una contraseña
 * Muestra un indicador visual y texto descriptivo
 */
export function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps) {
  const { score, label, color } = getPasswordStrength(password);

  if (!password) return null;

  const getIcon = () => {
    if (score <= 2) return <ShieldAlert className="w-4 h-4" />;
    if (score <= 4) return <Shield className="w-4 h-4" />;
    return <ShieldCheck className="w-4 h-4" />;
  };

  const getBarColor = () => {
    if (score <= 2) return 'bg-error';
    if (score <= 4) return 'bg-warning';
    return 'bg-success';
  };

  const getBarWidth = () => {
    return `${(score / 6) * 100}%`;
  };

  return (
    <div className="space-y-2">
      {/* Barra de progreso */}
      <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
        <div
          className={`${getBarColor()} h-full transition-all duration-300`}
          style={{ width: getBarWidth() }}
        />
      </div>

      {/* Indicador de texto */}
      <div className={`flex items-center gap-2 text-sm ${color}`}>
        {getIcon()}
        <span className="font-medium">Fortaleza: {label}</span>
      </div>

      {/* Requisitos */}
      <div className="text-xs text-muted-foreground space-y-1">
        <p className={password.length >= 8 ? 'text-success' : ''}>
          {password.length >= 8 ? '✓' : '○'} Mínimo 8 caracteres
        </p>
        <p className={/[A-Z]/.test(password) ? 'text-success' : ''}>
          {/[A-Z]/.test(password) ? '✓' : '○'} Al menos una mayúscula
        </p>
        <p className={/[a-z]/.test(password) ? 'text-success' : ''}>
          {/[a-z]/.test(password) ? '✓' : '○'} Al menos una minúscula
        </p>
        <p className={/\d/.test(password) ? 'text-success' : ''}>
          {/\d/.test(password) ? '✓' : '○'} Al menos un número
        </p>
      </div>
    </div>
  );
}
