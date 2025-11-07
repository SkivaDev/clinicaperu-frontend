'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreditCard, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { simulatedCardSchema, SimulatedCardFormData } from '@/lib/validations/payment';
import { formatCardNumber, detectCardBrand } from '@/lib/payment-utils';

interface SimulatedCardFormProps {
  onSubmit: (data: SimulatedCardFormData) => void;
  isProcessing: boolean;
  disabled?: boolean;
}

/**
 * Formulario de tarjeta simulada para pagos (HU-030)
 */
export function SimulatedCardForm({
  onSubmit,
  isProcessing,
  disabled = false,
}: SimulatedCardFormProps) {
  const [cardBrand, setCardBrand] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<SimulatedCardFormData>({
    resolver: zodResolver(simulatedCardSchema),
  });

  const cardNumber = watch('cardNumber');

  // Auto-formatear número de tarjeta
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, '');
    const formatted = formatCardNumber(value);
    setValue('cardNumber', formatted);

    // Detectar marca de tarjeta
    if (value.length >= 4) {
      setCardBrand(detectCardBrand(value));
    } else {
      setCardBrand('');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Número de tarjeta */}
      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Número de tarjeta
        </label>
        <div className="relative">
          <input
            type="text"
            {...register('cardNumber')}
            onChange={handleCardNumberChange}
            placeholder="4242 4242 4242 4242"
            maxLength={19}
            disabled={disabled || isProcessing}
            className="w-full px-4 py-3 pl-12 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          {cardBrand && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary">
              {cardBrand}
            </span>
          )}
        </div>
        {errors.cardNumber && (
          <p className="text-error text-xs mt-1">{errors.cardNumber.message}</p>
        )}
      </div>

      {/* Nombre del titular */}
      <div>
        <label className="block text-sm font-medium text-card-foreground mb-2">
          Nombre del titular
        </label>
        <input
          type="text"
          {...register('cardholderName')}
          placeholder="JUAN PEREZ"
          disabled={disabled || isProcessing}
          className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground uppercase disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ textTransform: 'uppercase' }}
        />
        {errors.cardholderName && (
          <p className="text-error text-xs mt-1">{errors.cardholderName.message}</p>
        )}
      </div>

      {/* Fecha de expiración y CVV */}
      <div className="grid grid-cols-2 gap-4">
        {/* Expiración */}
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            Fecha de expiración
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              {...register('expiryMonth')}
              placeholder="MM"
              maxLength={2}
              disabled={disabled || isProcessing}
              className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground text-center disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <span className="text-muted-foreground text-2xl">/</span>
            <input
              type="text"
              {...register('expiryYear')}
              placeholder="YY"
              maxLength={2}
              disabled={disabled || isProcessing}
              className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground text-center disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          {(errors.expiryMonth || errors.expiryYear) && (
            <p className="text-error text-xs mt-1">
              {errors.expiryMonth?.message || errors.expiryYear?.message}
            </p>
          )}
        </div>

        {/* CVV */}
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            CVV
          </label>
          <div className="relative">
            <input
              type="text"
              {...register('cvv')}
              placeholder="123"
              maxLength={4}
              disabled={disabled || isProcessing}
              className="w-full px-4 py-3 pl-10 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground text-center disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
          {errors.cvv && (
            <p className="text-error text-xs mt-1">{errors.cvv.message}</p>
          )}
        </div>
      </div>

      {/* Aviso de simulación */}
      <div className="bg-info/10 border border-info/20 rounded-lg p-3">
        <p className="text-xs text-info">
          <strong>Nota:</strong> Este es un sistema de pagos simulado con fines educativos.
          Puedes usar cualquier número de tarjeta válido (ej: 4242 4242 4242 4242).
        </p>
      </div>

      {/* Botón de submit */}
      <Button
        type="submit"
        disabled={disabled || isProcessing}
        className="w-full"
        size="lg"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
            Procesando pago...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4 mr-2" />
            Procesar pago seguro
          </>
        )}
      </Button>
    </form>
  );
}
