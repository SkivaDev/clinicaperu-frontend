'use client';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, CreditCard, User, FileText } from 'lucide-react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PaymentStatusBadge } from './PaymentStatusBadge';
import { Payment } from '@/types/payment';
import { formatCurrency, getPaymentMethodLabel, canRequestRefund } from '@/lib/payment-utils';

interface PaymentCardProps {
  payment: Payment;
  onRequestRefund?: (paymentId: string) => void;
}

/**
 * Tarjeta para mostrar un pago en el historial (HU-030)
 */
export function PaymentCard({ payment, onRequestRefund }: PaymentCardProps) {
  const showRefundButton = canRequestRefund(payment) && onRequestRefund;

  return (
    <Card className="hover:shadow-lg transition-all duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            {payment.appointment?.doctor?.user && (
              <>
                <h3 className="font-semibold text-lg">
                  Dr. {payment.appointment.doctor.user.firstName}{' '}
                  {payment.appointment.doctor.user.lastName}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {payment.appointment.doctor.specialty?.name}
                </p>
              </>
            )}
          </div>
          <PaymentStatusBadge status={payment.status} />
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-3 text-sm">
          {/* Fecha de cita */}
          {payment.appointment?.slot && (
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>Fecha de cita:</span>
              </div>
              <span className="font-medium">
                {format(
                  new Date(payment.appointment.slot.startAt),
                  "dd 'de' MMMM, yyyy HH:mm",
                  { locale: es }
                )}
              </span>
            </div>
          )}

          {/* Monto */}
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Monto:</span>
            <span className="font-bold text-lg text-primary">
              {formatCurrency(payment.amount, payment.currency)}
            </span>
          </div>

          {/* Método de pago */}
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Método:</span>
            <span>{getPaymentMethodLabel(payment.paymentMethod)}</span>
          </div>

          {/* Transaction ID */}
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Transaction ID:</span>
            <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
              {payment.transactionId}
            </code>
          </div>

          {/* Tarjeta (si aplica) */}
          {payment.metadata?.lastFourDigits && payment.metadata?.cardBrand && (
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CreditCard className="w-4 h-4" />
                <span>Tarjeta:</span>
              </div>
              <span>
                {payment.metadata.cardBrand} •••• {payment.metadata.lastFourDigits}
              </span>
            </div>
          )}

          {/* Fecha de pago */}
          {payment.paidAt && (
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Pagado el:</span>
              <span>
                {format(new Date(payment.paidAt), "dd/MM/yyyy HH:mm", { locale: es })}
              </span>
            </div>
          )}

          {/* Reembolsado */}
          {payment.refundedAt && (
            <div className="flex justify-between items-center text-warning">
              <span>Reembolsado el:</span>
              <span>
                {format(new Date(payment.refundedAt), "dd/MM/yyyy HH:mm", { locale: es })}
              </span>
            </div>
          )}

          {/* Razón de fallo */}
          {payment.failureReason && (
            <div className="bg-error/10 border border-error/20 rounded p-2 mt-2">
              <p className="text-xs text-error">
                <strong>Razón del fallo:</strong> {payment.failureReason}
              </p>
            </div>
          )}
        </div>

        {/* Botón de reembolso */}
        {showRefundButton && (
          <Button
            variant="outline"
            className="w-full mt-4"
            onClick={() => onRequestRefund(payment.id)}
          >
            <FileText className="w-4 h-4 mr-2" />
            Solicitar reembolso
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
