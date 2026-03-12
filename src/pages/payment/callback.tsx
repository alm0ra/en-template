// Payment Callback Page
// Handles payment verification and updates shop order status

import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { verifyPayment, extractTrackIdFromUrl } from '@/lib/payment/service';
import { verifyShopPayment } from '@/lib/shop/service';
import { clearCart } from '@/lib/shop/cart';
import { isValidGateway } from '@/lib/payment';
import type { PaymentGateway } from '@/lib/payment';

// Auto-detect gateway from URL params
function detectGatewayFromParams(params: URLSearchParams): PaymentGateway {
  const explicit = params.get('gateway');
  if (explicit && isValidGateway(explicit)) {
    return explicit;
  }

  if (params.has('session_id')) return 'stripe';
  if (params.has('trackId') || params.has('track_id')) return 'oxapay';

  return 'stripe';
}

type VerifyStatus = 'verifying' | 'success' | 'failed';

export default function PaymentCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialOrderNumber = searchParams.get('orderNumber');
  const gateway = detectGatewayFromParams(searchParams);
  const trackId = extractTrackIdFromUrl(gateway, searchParams);

  const [status, setStatus] = useState<VerifyStatus>(() => (trackId ? 'verifying' : 'failed'));
  const [refNumber, setRefNumber] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(initialOrderNumber);
  const [error, setError] = useState<string | null>(() => (trackId ? null : 'Tracking ID not found'));

  useEffect(() => {
    if (!trackId) return;

    const verify = async () => {
      try {
        // Step 1: Verify with payment gateway
        const gatewayResult = await verifyPayment(gateway, { trackId });

        if (!gatewayResult.success) {
          setStatus('failed');
          setError(gatewayResult.error || 'Payment verification failed');
          return;
        }

        // Step 2: Update shop order status
        const shopResult = await verifyShopPayment({
          track_id: trackId,
          order_number: initialOrderNumber || undefined,
        });

        // Extract order_number from verify response (gateway may strip URL params)
        if (shopResult.order_number) {
          setOrderNumber(shopResult.order_number);
        }

        if (shopResult.success) {
          setStatus('success');
          setRefNumber(shopResult.ref_number || gatewayResult.data?.refNumber || null);
          setCardNumber(shopResult.card_number || gatewayResult.data?.cardNumber || null);
          clearCart();
        } else {
          // Gateway verified but shop update failed - still show success
          setStatus('success');
          setRefNumber(gatewayResult.data?.refNumber || null);
          setCardNumber(gatewayResult.data?.cardNumber || null);
          clearCart();
          console.warn('Shop order update failed:', shopResult.error);
        }
      } catch (err) {
        setStatus('failed');
        setError(err instanceof Error ? err.message : 'Payment verification error');
      }
    };

    verify();
  }, [gateway, initialOrderNumber, trackId]);

  const handleGoToOrder = () => {
    if (orderNumber) {
      navigate(`/order/${orderNumber}`);
    } else {
      navigate('/order'); // Go to order tracking page
    }
  };

  const handleRetry = () => {
    // Reset state and try again
    setStatus('verifying');
    setError(null);
    window.location.reload();
  };

  const handleGoToCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-muted/30"
      dir="ltr"
    >
      {/* Background Pattern */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 -right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md">
        <CardContent className="pt-8 pb-6">
          {status === 'verifying' && (
            <div className="text-center space-y-4">
              <Loader2 className="w-16 h-16 mx-auto text-primary animate-spin" />
              <h2 className="text-xl font-bold">Verifying Payment</h2>
              <p className="text-muted-foreground">Please wait...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-green-600">Payment Successful</h2>
              <p className="text-muted-foreground">Your order has been placed successfully</p>

              {orderNumber && (
                <div className="bg-muted/50 rounded-lg p-3 space-y-1">
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="text-lg font-bold font-mono">{orderNumber}</p>
                </div>
              )}

              {refNumber && (
                <div className="bg-muted/50 rounded-lg p-3 space-y-1">
                  <p className="text-sm text-muted-foreground">Reference Number</p>
                  <p className="font-mono text-sm">{refNumber}</p>
                </div>
              )}

              {cardNumber && (
                <p className="text-sm text-muted-foreground">
                  Paid with card: <span className="font-mono">{cardNumber}</span>
                </p>
              )}

              <Button onClick={handleGoToOrder} className="w-full mt-4">
                View Order
              </Button>
            </div>
          )}

          {status === 'failed' && (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-12 h-12 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-red-600">Payment Failed</h2>
              <p className="text-muted-foreground">{error || 'Payment was not completed'}</p>

              <div className="space-y-2">
                <Button onClick={handleRetry} variant="outline" className="w-full gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Retry Verification
                </Button>
                <Button onClick={handleGoToCheckout} variant="ghost" className="w-full">
                  Back to Checkout
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
