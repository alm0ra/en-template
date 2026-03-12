// OrderStatus - order tracking with fulfillment display
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, Package, Clock, CheckCircle2, XCircle, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCheckout } from '@/hooks/use-checkout';
import { useFulfillments } from '@/hooks/use-fulfillments';
import { PriceTag } from './PriceTag';
import { FulfillmentStatusDisplay } from './fulfillment/FulfillmentStatus';
import { DownloadButton } from './fulfillment/DownloadButton';
import { LicenseKeyDisplay } from './fulfillment/LicenseKeyDisplay';

interface OrderStatusProps {
  orderNumber?: string;
  className?: string;
}

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: 'Pending Payment', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  paid: { label: 'Paid', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-800', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  partially_fulfilled: { label: 'Partially Fulfilled', color: 'bg-blue-100 text-blue-800', icon: Package },
  fulfilled: { label: 'Fulfilled', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle },
  refunded: { label: 'Refunded', color: 'bg-gray-100 text-gray-800', icon: XCircle },
  expired: { label: 'Expired', color: 'bg-orange-100 text-orange-800', icon: Clock },
};

export function OrderStatus({ orderNumber: initialOrderNumber, className }: OrderStatusProps) {
  const [input, setInput] = useState(initialOrderNumber || '');
  const { trackOrder, isLoading, error, order } = useCheckout();

  // Fetch fulfillments when order is loaded and paid
  const shouldFetchFulfillments = order && order.status !== 'pending' && order.status !== 'expired';
  const { fulfillments, entitlements, download } = useFulfillments(
    shouldFetchFulfillments ? order.id : undefined
  );

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      await trackOrder(input.trim());
    }
  };

  const statusInfo = order ? STATUS_MAP[order.status] || STATUS_MAP.pending : null;

  return (
    <div className={cn('space-y-6', className)}>
      <form onSubmit={handleTrack} className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter your order number"
          className="flex-1"
        />
        <Button type="submit" disabled={isLoading} className="gap-2">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Track
        </Button>
      </form>

      {error && <p className="text-sm text-destructive text-center">{error}</p>}

      {order && statusInfo && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Order {order.order_number}</CardTitle>
              <Badge className={statusInfo.color}>
                <statusInfo.icon className="h-3.5 w-3.5 mr-1" />
                {statusInfo.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.items && order.items.length > 0 && (
              <>
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{item.name} x {item.quantity}</span>
                    <PriceTag price={item.total} currency={order.currency} />
                  </div>
                ))}
                <Separator />
              </>
            )}
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <PriceTag price={order.total_amount} currency={order.currency} />
            </div>
            {order.created_at && (
              <p className="text-xs text-muted-foreground">
                Order Date: {new Date(order.created_at).toLocaleDateString('en-US')}
              </p>
            )}

            {/* Fulfillment Status */}
            {fulfillments.length > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Delivery Status</p>
                  {fulfillments.map((f) => (
                    <FulfillmentStatusDisplay key={f.id} fulfillment={f} />
                  ))}
                </div>
              </>
            )}

            {/* Downloads & License Keys from fulfillments */}
            {fulfillments.some(f => f.fulfillment_type === 'auto_download' || f.fulfillment_type === 'license_key') && (
              <>
                <Separator />
                <div className="space-y-3">
                  <p className="text-sm font-medium">Your Access</p>
                  {fulfillments.map((f) => {
                    if (f.fulfillment_type === 'license_key' && f.license_key_masked) {
                      return (
                        <LicenseKeyDisplay
                          key={f.id}
                          licenseKey={f.license_key_masked}
                        />
                      );
                    }
                    if (f.fulfillment_type === 'auto_download' && f.files) {
                      return (
                        <div key={f.id} className="space-y-2">
                          {f.files.map((file) => (
                            <DownloadButton
                              key={file.id}
                              fileName={file.file_name}
                              sizeBytes={file.file_size}
                              onDownload={() => download(f.id, file.id)}
                            />
                          ))}
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default OrderStatus;
