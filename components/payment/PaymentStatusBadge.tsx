import { Badge } from '@/components/ui/badge';
import { PaymentStatus } from '@/types/payment';
import { getPaymentStatusLabel, getPaymentStatusVariant } from '@/lib/payment-utils';

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

/**
 * Badge para mostrar estado de pago (HU-030)
 */
export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  return (
    <Badge variant={getPaymentStatusVariant(status)}>
      {getPaymentStatusLabel(status)}
    </Badge>
  );
}
