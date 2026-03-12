// OrderHistory - displays authenticated user's order history
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ChevronRight, RefreshCw, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMyOrders } from '@/hooks/use-my-orders';
import { PriceTag } from './PriceTag';
import type { Order } from '@/lib/shop/types';

interface OrderHistoryProps {
  onOrderClick?: (order: Order) => void;
  onLoginClick?: () => void;
  className?: string;
}

export function OrderHistory({ onOrderClick, onLoginClick, className }: OrderHistoryProps) {
  const { orders, isLoading, error, isLoggedIn, hasMore, loadMore, refresh } = useMyOrders();

  // Not logged in state
  if (!isLoggedIn) {
    return (
      <Card className={cn('', className)}>
        <CardContent className="py-12 text-center space-y-4">
          <LogIn className="w-12 h-12 mx-auto text-muted-foreground" />
          <div className="space-y-2">
            <h3 className="font-medium">Log in to view your order history</h3>
            <p className="text-sm text-muted-foreground">
              Sign in to your account to see all your orders
            </p>
          </div>
          {onLoginClick && (
            <Button onClick={onLoginClick} className="gap-2">
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  // Loading state
  if (isLoading && orders.length === 0) {
    return (
      <div className={cn('space-y-3', className)}>
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="py-4">
              <div className="flex justify-between items-center">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className={cn('', className)}>
        <CardContent className="py-8 text-center space-y-4">
          <p className="text-destructive">{error}</p>
          <Button variant="outline" onClick={refresh} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (orders.length === 0) {
    return (
      <Card className={cn('', className)}>
        <CardContent className="py-12 text-center space-y-4">
          <Package className="w-12 h-12 mx-auto text-muted-foreground" />
          <div className="space-y-2">
            <h3 className="font-medium">No orders yet</h3>
            <p className="text-sm text-muted-foreground">
              Your orders will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Orders list
  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex justify-between items-center">
        <h2 className="font-bold">My Orders</h2>
        <Button variant="ghost" size="sm" onClick={refresh} disabled={isLoading}>
          <RefreshCw className={cn('w-4 h-4', isLoading && 'animate-spin')} />
        </Button>
      </div>

      <div className="space-y-3">
        {orders.map((order) => (
          <Card
            key={order.id}
            className={cn(
              'cursor-pointer transition-shadow hover:shadow-md',
              onOrderClick && 'hover:border-primary/50'
            )}
            onClick={() => onOrderClick?.(order)}
          >
            <CardContent className="py-4">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-medium">
                      {order.order_number}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {order.items?.length || 0} items
                    {order.created_at && (
                      <span className="mx-2">&bull;</span>
                    )}
                    {order.created_at && formatDate(order.created_at)}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PriceTag price={order.total_amount} currency={order.currency} />
                  {onOrderClick && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={loadMore} disabled={isLoading}>
            {isLoading ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}
    </div>
  );
}

// Helper: Format date in English
function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

// Helper: Order status badge
function OrderStatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: 'Pending Payment', variant: 'outline' },
    paid: { label: 'Paid', variant: 'default' },
    processing: { label: 'Processing', variant: 'secondary' },
    shipped: { label: 'Shipped', variant: 'secondary' },
    delivered: { label: 'Delivered', variant: 'default' },
    cancelled: { label: 'Cancelled', variant: 'destructive' },
    refunded: { label: 'Refunded', variant: 'destructive' },
    expired: { label: 'Expired', variant: 'destructive' },
  };

  const config = statusConfig[status] || { label: status, variant: 'outline' as const };

  return (
    <Badge variant={config.variant} className="text-xs">
      {config.label}
    </Badge>
  );
}

export default OrderHistory;
