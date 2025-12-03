'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertTriangle, Loader2, Calendar, User, X, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { SimulatedCardForm } from './SimulatedCardForm';
import { CountdownTimer } from './CountdownTimer';
import { useProcessPayment } from '@/hooks/useProcessPayment';
import { SimulatedCardFormData } from '@/lib/validations/payment';
import { formatCurrency } from '@/lib/payment-utils';

// Tipos para confetti
type ConfettiOptions = {
  particleCount?: number;
  spread?: number;
  origin?: { x?: number; y?: number };
};

type ConfettiFunction = (options?: ConfettiOptions) => Promise<null> | null;

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  paymentId: string;
  amount: number;
  currency?: string;
  expiresAt: string;
  doctor: { firstName: string; lastName: string; specialty: string };
  slot?: { startAt: string }; // Hacer slot opcional
}

/**
 * Modal de checkout para procesar pagos con tarjeta (HU-030)
 */
export function CheckoutModal({
  isOpen,
  onClose,
  paymentId,
  amount,
  currency = 'PEN',
  expiresAt,
  doctor,
  slot,
}: CheckoutModalProps) {
  const router = useRouter();
  const { processPayment, isProcessing, isSuccess, isError, isExpired, error, data } = useProcessPayment();
  const [retryCount, setRetryCount] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);

  // Manejar intento de cierre del modal
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Si ya pagó o expiró, permitir cerrar
      if (isSuccess || isExpired) {
        onClose();
        return;
      }
      // Si no, mostrar confirmación
      setShowExitConfirmation(true);
    }
  };

  // Confirmar salida y redirigir a pendientes
  const handleConfirmExit = () => {
    setShowExitConfirmation(false);
    onClose();
    router.push('/patient/appointments?filter=pending_payment');
    toast.info('Puedes completar tu pago más tarde desde "Mis Citas"', {
      duration: 5000,
    });
  };

  // Cancelar salida
  const handleCancelExit = () => {
    setShowExitConfirmation(false);
  };

  // Manejar expiración del tiempo
  const handleExpire = () => {
    toast.error('El tiempo para pagar ha expirado');
    onClose();
    router.push('/patient/appointments');
  };

  // Manejar submit del formulario
  const handleSubmit = (formData: SimulatedCardFormData) => {
    setLocalError(null);

    processPayment(
      {
        paymentId,
        data: {
          simulatedCardData: formData,
        },
      },
      {
        onError: () => {
          setRetryCount((prev) => prev + 1);

          if (retryCount >= 4) {
            toast.error('Demasiados intentos fallidos. Contacta con soporte.');
            setTimeout(() => onClose(), 3000);
          }
        },
      }
    );
  };

  // Manejar expiración desde el backend (error 410)
  useEffect(() => {
    if (isExpired) {
      setTimeout(() => {
        onClose();
        router.push('/patient/appointments');
      }, 2000);
    }
  }, [isExpired, onClose, router]);

  // Manejar éxito
  useEffect(() => {
    if (isSuccess && data && typeof window !== 'undefined') {
      // Animación de confetti con import dinámico
      import('canvas-confetti')
        .then((module) => {
          const confetti = module.default || module;
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        })
        .catch(() => {
          console.warn('canvas-confetti no disponible');
        });

      setTimeout(() => {
        router.push('/patient/appointments');
        onClose();
      }, 2000);
    }
  }, [isSuccess, data, router, onClose]);

  // Extraer mensaje de error
  useEffect(() => {
    if (isError && error) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      const errorMessage = axiosError?.response?.data?.message || 'Error al procesar el pago';
      setLocalError(errorMessage);
    }
  }, [isError, error]);

  // Validar que todos los datos necesarios estén presentes (después de hooks)
  if (!paymentId || !amount || !expiresAt || !doctor) {
    return null;
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-2xl font-bold">Completar pago</DialogTitle>
              {/* <button
                onClick={() => handleOpenChange(false)}
                disabled={isProcessing}
                className="rounded-full p-1 hover:bg-muted transition-colors disabled:opacity-50 text-muted-foreground"
              >
                <X className="w-5 h-5" />
                <span className="sr-only">Cerrar</span>
              </button> */}
            </div>
          </DialogHeader>

          <div className="space-y-6">
          {/* Countdown Timer */}
          <CountdownTimer expiresAt={expiresAt} onExpire={handleExpire} />

          {/* Resumen de la cita */}
          <div className="bg-card border border-border rounded-lg p-4 space-y-3">
            <h3 className="font-semibold text-card-foreground mb-3">Resumen de tu cita</h3>

            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Doctor</p>
                <p className="font-medium text-card-foreground">
                  Dr. {doctor.firstName} {doctor.lastName}
                </p>
                <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Fecha y hora</p>
                <p className="font-medium text-card-foreground">
                  {slot ? format(new Date(slot.startAt), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es }) : 'Cargando...'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {slot ? format(new Date(slot.startAt), 'HH:mm', { locale: es }) : '--:--'} hrs
                </p>
              </div>
            </div>

            <div className="border-t border-border pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total a pagar:</span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(amount, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Estado de éxito */}
          {isSuccess && data && (
            <Alert className="border-success bg-success/10">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <AlertTitle className="text-success">¡Pago procesado exitosamente!</AlertTitle>
              <AlertDescription className="text-success/80">
                Tu cita ha sido confirmada. Transaction ID: {data.payment.transactionId}
              </AlertDescription>
            </Alert>
          )}

          {/* Estado de error */}
          {localError && !isProcessing && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error al procesar el pago</AlertTitle>
              <AlertDescription>
                {localError}
                {retryCount < 4 && (
                  <button
                    onClick={() => setLocalError(null)}
                    className="underline ml-2 font-medium"
                  >
                    Intentar nuevamente
                  </button>
                )}
              </AlertDescription>
            </Alert>
          )}

          {/* Estado de procesamiento */}
          {isProcessing && (
            <div className="text-center py-8 space-y-4">
              <Loader2 className="animate-spin h-12 w-12 mx-auto text-primary" />
              <div>
                <p className="font-medium text-card-foreground">
                  Procesando tu pago de forma segura...
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Esto puede tomar unos segundos. Por favor, no cierres esta ventana.
                </p>
              </div>
            </div>
          )}

          {/* Formulario de tarjeta */}
          {!isSuccess && !isProcessing && (
            <SimulatedCardForm
              onSubmit={handleSubmit}
              isProcessing={isProcessing}
              disabled={isProcessing || isSuccess}
            />
          )}

          {/* Mensaje de reintentos */}
          {retryCount > 0 && retryCount < 5 && (
            <p className="text-xs text-muted-foreground text-center">
              Intento {retryCount} de 5
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>

    {/* Modal de confirmación de salida */}
    <Dialog open={showExitConfirmation} onOpenChange={setShowExitConfirmation}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-warning-foreground">
            <AlertCircle className="h-5 w-5 text-warning" />
            ¿Deseas salir sin pagar?
          </DialogTitle>
          <DialogDescription className="pt-2">
            Tu cita permanecerá reservada por el tiempo restante del contador.
            Si no completas el pago antes de que expire, la cita será cancelada.
          </DialogDescription>
        </DialogHeader>
        
        <div className="bg-muted/50 p-3 rounded-md my-2">
           <p className="text-sm font-medium text-muted-foreground">
             Puedes retomar el pago desde la sección <span className="text-foreground font-semibold">"Mis Citas"</span>.
           </p>
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2">
          <Button variant="outline" onClick={handleConfirmExit}>
            Salir y pagar después
          </Button>
          <Button onClick={handleCancelExit} className="bg-primary text-white">
            Continuar pagando
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
