'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { RefreshCw, AlertCircle, CheckCircle, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { usePendingCashPayments } from '@/hooks/usePendingCashPayments';
import { useMarkCashPaid } from '@/hooks/useMarkCashPaid';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { markCashPaidSchema, MarkCashPaidFormData } from '@/lib/validations/payment';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { formatCurrency } from '@/lib/payment-utils';
import { Payment } from '@/types/payment';

/**
 * Página de administración para marcar pagos en efectivo (ADMIN) (HU-030)
 */
export default function CashPaymentsPage() {
  const { payments, isLoading, isError, refetch } = usePendingCashPayments();
  const { markCashPaid, isMarking } = useMarkCashPaid();

  const [markPaidModalOpen, setMarkPaidModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<MarkCashPaidFormData>({
    resolver: zodResolver(markCashPaidSchema),
  });

  const openMarkPaidDialog = (payment: Payment) => {
    setSelectedPayment(payment);
    setMarkPaidModalOpen(true);
  };

  const onSubmitMarkPaid = (data: MarkCashPaidFormData) => {
    if (!selectedPayment) return;

    markCashPaid(
      {
        paymentId: selectedPayment.id,
        data,
      },
      {
        onSuccess: () => {
          setMarkPaidModalOpen(false);
          reset();
          setSelectedPayment(null);
        },
      }
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2"></div>
          <div className="h-4 bg-muted rounded w-96"></div>
        </div>

        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="border-l-4 border-l-error max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12 px-6">
            <div className="rounded-full bg-error/10 p-6 mb-4">
              <AlertCircle className="w-12 h-12 text-error" />
            </div>

            <h3 className="text-xl font-semibold text-card-foreground mb-2 text-center">
              Error al cargar pagos pendientes
            </h3>

            <p className="text-muted-foreground text-center mb-6">
              No pudimos cargar los pagos en efectivo pendientes. Por favor, intenta de nuevo.
            </p>

            <Button onClick={() => refetch()} variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Pagos en Efectivo Pendientes
          </h1>
          <p className="text-muted-foreground">
            Confirma los pagos recibidos en recepción
          </p>
        </div>

        <Button onClick={() => refetch()} variant="outline" className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Actualizar
        </Button>
      </div>

      {/* Estadística */}
      <Card className="border-l-4 border-l-warning">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-warning/10 p-4">
                <DollarSign className="w-8 h-8 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{payments.length}</p>
                <p className="text-sm text-muted-foreground">
                  Pago{payments.length !== 1 ? 's' : ''} pendiente{payments.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total a cobrar</p>
              <p className="text-2xl font-bold text-warning">
                {formatCurrency(
                  payments.reduce((sum, p) => sum + p.amount, 0),
                  payments[0]?.currency || 'PEN'
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de pagos */}
      {payments.length === 0 ? (
        <EmptyState
          icon={CheckCircle}
          title="No hay pagos pendientes"
          description="Todos los pagos en efectivo han sido confirmados"
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Paciente
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Doctor
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Fecha Cita
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Monto
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="font-medium text-foreground">
                            {payment.appointment?.user?.firstName}{' '}
                            {payment.appointment?.user?.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {payment.appointment?.user?.email}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {payment.appointment?.doctor?.user && (
                          <div>
                            <p className="font-medium text-foreground">
                              Dr. {payment.appointment.doctor.user.firstName}{' '}
                              {payment.appointment.doctor.user.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {payment.appointment.doctor.specialty?.name}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {payment.appointment?.slot && (
                          <div>
                            <p className="font-medium text-foreground">
                              {format(
                                new Date(payment.appointment.slot.startAt),
                                'dd/MM/yyyy',
                                { locale: es }
                              )}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {format(
                                new Date(payment.appointment.slot.startAt),
                                'HH:mm',
                                { locale: es }
                              )}{' '}
                              hrs
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-bold text-lg text-primary">
                          {formatCurrency(payment.amount, payment.currency)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Button
                          size="sm"
                          onClick={() => openMarkPaidDialog(payment)}
                          className="gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Marcar como pagado
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal de confirmación de pago */}
      <Dialog open={markPaidModalOpen} onOpenChange={setMarkPaidModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Pago en Efectivo</DialogTitle>
          </DialogHeader>

          {selectedPayment && (
            <div className="space-y-4">
              {/* Resumen */}
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Paciente:</span>
                  <span className="font-medium">
                    {selectedPayment.appointment?.user?.firstName}{' '}
                    {selectedPayment.appointment?.user?.lastName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Monto:</span>
                  <span className="font-bold text-lg text-primary">
                    {formatCurrency(selectedPayment.amount, selectedPayment.currency)}
                  </span>
                </div>
              </div>

              {/* Formulario */}
              <form onSubmit={handleSubmit(onSubmitMarkPaid)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-2">
                    Notas (opcional)
                  </label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    placeholder="Ej: Pago recibido en efectivo por recepcionista María"
                    className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground resize-none"
                  />
                  {errors.notes && (
                    <p className="text-error text-xs mt-1">{errors.notes.message}</p>
                  )}
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setMarkPaidModalOpen(false);
                      reset();
                      setSelectedPayment(null);
                    }}
                    disabled={isMarking}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isMarking}>
                    {isMarking ? 'Procesando...' : 'Confirmar pago'}
                  </Button>
                </DialogFooter>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
