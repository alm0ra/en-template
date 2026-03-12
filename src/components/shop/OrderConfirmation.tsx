// OrderConfirmation - Shows order details before payment redirect
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Loader2, CreditCard, Copy, Check, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Order } from '@/lib/shop/types';
import { PriceTag } from './PriceTag';

interface OrderConfirmationProps {
  order: Order;
  onProceedToPayment: () => void;
  isRedirecting?: boolean;
  autoRedirectSeconds?: number;
  className?: string;
}

export function OrderConfirmation({
  order,
  onProceedToPayment,
  isRedirecting = false,
  autoRedirectSeconds = 5,
  className,
}: OrderConfirmationProps) {
  const [countdown, setCountdown] = useState(autoRedirectSeconds);
  const [copied, setCopied] = useState(false);

  // Auto-redirect countdown
  useEffect(() => {
    if (isRedirecting || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onProceedToPayment();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown, isRedirecting, onProceedToPayment]);

  const copyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.order_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const input = document.createElement('input');
      input.value = order.order_number;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Success Header */}
      <div className="text-center space-y-2">
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <Check className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold">Your order has been placed</h2>
        <p className="text-muted-foreground">
          Please note your order number
        </p>
      </div>

      {/* Order Number Card */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="pt-6">
          <div className="text-center space-y-3">
            <p className="text-sm text-muted-foreground">Order Number</p>
            <div className="flex items-center justify-center gap-2">
              <p
                className="text-3xl font-bold font-mono tracking-widest select-all"
              >
                {order.order_number}
              </p>
              <Button
                variant="ghost"
                size="icon"
                onClick={copyOrderNumber}
                className="h-8 w-8"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              You will need this number to track your order
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.items && order.items.length > 0 && (
            <>
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>
                    {item.name} x {item.quantity}
                    {item.variant && <span className="text-muted-foreground"> ({item.variant})</span>}
                  </span>
                  <PriceTag price={item.total} currency={order.currency || 'USD'} />
                </div>
              ))}
              <Separator className="my-1" />
            </>
          )}
          <div className="flex justify-between font-bold">
            <span>Amount Due</span>
            <PriceTag price={order.total_amount} currency={order.currency || 'USD'} />
          </div>
        </CardContent>
      </Card>

      {/* Expiry Warning */}
      <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg p-3">
        <Clock className="h-4 w-4 shrink-0" />
        <p>
          This order is valid for 15 minutes. If payment is not completed, the order will be cancelled.
        </p>
      </div>

      {/* Payment Button */}
      <Button
        onClick={onProceedToPayment}
        disabled={isRedirecting}
        className="w-full gap-2"
        size="lg"
      >
        {isRedirecting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Redirecting to payment gateway...
          </>
        ) : (
          <>
            <CreditCard className="h-5 w-5" />
            Pay Now ({countdown}s)
          </>
        )}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        You will be automatically redirected to the payment gateway
      </p>
    </div>
  );
}

export default OrderConfirmation;
