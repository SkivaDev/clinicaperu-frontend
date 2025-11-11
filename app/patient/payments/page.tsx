'use client';

import { useState } from 'react';
import { Search, RefreshCw, AlertCircle, FileText, Filter } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PaymentCard } from '@/components/payment';
import { usePaymentHistory } from '@/hooks/usePaymentHistory';
import { useRequestRefund } from '@/hooks/useRequestRefund';
import { Payment, PaymentStatus } from '@/types/payment';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { refundRequestSchema, RefundRequestFormData } from '@/lib/validations/payment';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

/**
 * Página de historial de pagos para pacientes (HU-030)
 */
export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | undefined>();
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);

  const { payments, pagination, isLoading, isError, refetch } = usePaymentHistory({
    page,
    limit: 20,
    status: statusFilter,
  });

  console.log("mis pagos", payments)

  const { requestRefund, isRequesting } = useRequestRefund();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RefundRequestFormData>({
    resolver: zodResolver(refundRequestSchema),
  });

  const handleRequestRefund = (paymentId: string) => {
    setSelectedPaymentId(paymentId);
    setRefundModalOpen(true);
  };

  const onSubmitRefund = (data: RefundRequestFormData) => {
    if (!selectedPaymentId) return;

    requestRefund(
      {
        paymentId: selectedPaymentId,
        data,
      },
      {
        onSuccess: () => {
          setRefundModalOpen(false);
          reset();
          setSelectedPaymentId(null);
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-5 bg-muted rounded w-32"></div>
                  <div className="h-4 bg-muted rounded w-24"></div>
                  <div className="h-20 bg-muted rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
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
              Error al cargar historial de pagos
            </h3>

            <p className="text-muted-foreground text-center mb-6">
              No pudimos cargar tu historial de pagos. Por favor, intenta de nuevo.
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
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Historial de Pagos</h1>
        <p className="text-muted-foreground">
          Consulta todos tus pagos y transacciones realizadas
        </p>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Filtro por estado */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Filtrar por estado
              </label>
              <select
                value={statusFilter || ''}
                onChange={(e) => {
                  setStatusFilter(e.target.value as PaymentStatus | undefined);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="">Todos los estados</option>
                <option value={PaymentStatus.COMPLETED}>Completados</option>
                <option value={PaymentStatus.PENDING}>Pendientes</option>
                <option value={PaymentStatus.FAILED}>Fallidos</option>
                <option value={PaymentStatus.REFUNDED}>Reembolsados</option>
                <option value={PaymentStatus.EXPIRED}>Expirados</option>
              </select>
            </div>

            {/* Botón de refresh */}
            <div className="flex items-end">
              <Button variant="outline" onClick={() => refetch()} className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Actualizar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de pagos */}
      {payments.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No se encontraron pagos"
          description={
            statusFilter
              ? 'No hay pagos con el estado seleccionado'
              : 'Aún no has realizado ningún pago'
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {payments.map((payment: Payment) => (
              <PaymentCard
                key={payment.id}
                payment={payment}
                onRequestRefund={handleRequestRefund}
              />
            ))}
          </div>

          {/* Paginación */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Anterior
              </Button>

              <span className="text-sm text-muted-foreground">
                Página {page} de {pagination.totalPages}
              </span>

              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={page === pagination.totalPages}
              >
                Siguiente
              </Button>
            </div>
          )}
        </>
      )}

      {/* Modal de solicitud de reembolso */}
      <Dialog open={refundModalOpen} onOpenChange={setRefundModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Solicitar Reembolso</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmitRefund)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-card-foreground mb-2">
                Razón del reembolso
              </label>
              <textarea
                {...register('reason')}
                rows={4}
                placeholder="Explica por qué solicitas el reembolso..."
                className="w-full px-4 py-3 border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground resize-none"
              />
              {errors.reason && (
                <p className="text-error text-xs mt-1">{errors.reason.message}</p>
              )}
            </div>

            <div className="bg-warning/10 border border-warning/20 rounded-lg p-3">
              <p className="text-xs text-warning">
                <strong>Nota:</strong> Los reembolsos solo están disponibles para citas
                canceladas con al menos 24 horas de anticipación. El proceso puede tomar
                de 5 a 7 días hábiles.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRefundModalOpen(false);
                  reset();
                }}
                disabled={isRequesting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isRequesting}>
                {isRequesting ? 'Procesando...' : 'Solicitar reembolso'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
