// DashboardPage - user dashboard with tabs: orders, subscriptions, courses, downloads
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Loader2, ShoppingCart, Package, LogOut, ChevronRight, User, CreditCard, BookOpen, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { SubscriptionList } from '@/components/shop/subscriptions/SubscriptionList';
import { CourseCard } from '@/components/shop/courses/CourseCard';
import { FulfillmentStatusDisplay } from '@/components/shop/fulfillment/FulfillmentStatus';
import { DownloadButton } from '@/components/shop/fulfillment/DownloadButton';
import { LicenseKeyDisplay } from '@/components/shop/fulfillment/LicenseKeyDisplay';
import { PriceTag } from '@/components/shop/PriceTag';
import { UserMenu } from '@/components/auth/UserMenu';
import { useAuth } from '@/hooks/use-auth';
import { useMyOrders } from '@/hooks/use-my-orders';
import { useSubscriptions } from '@/hooks/use-subscriptions';
import { useMyCourses } from '@/hooks/use-courses';
import { useMyEntitlements } from '@/hooks/use-entitlements';
import type { Order } from '@/lib/shop/types';
import type { DigitalFulfillmentWithToken } from '@/lib/shop/service';

const STATUS_MAP: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: 'Pending', variant: 'outline' },
  paid: { label: 'Paid', variant: 'default' },
  processing: { label: 'Processing', variant: 'secondary' },
  shipped: { label: 'Shipped', variant: 'secondary' },
  delivered: { label: 'Delivered', variant: 'default' },
  partially_fulfilled: { label: 'Partially Fulfilled', variant: 'secondary' },
  fulfilled: { label: 'Fulfilled', variant: 'default' },
  completed: { label: 'Completed', variant: 'default' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
  refunded: { label: 'Refunded', variant: 'outline' },
  expired: { label: 'Expired', variant: 'destructive' },
};

function OrderCard({ order }: { order: Order }) {
  const status = STATUS_MAP[order.status] || STATUS_MAP.pending;
  const [expanded, setExpanded] = useState(false);
  const firstImage = order.items[0]?.product_snapshot?.image;

  return (
    <Card className="overflow-hidden hover:shadow-sm transition-shadow">
      <CardContent className="p-0">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left p-4 flex items-center gap-4"
        >
          {/* Thumbnail */}
          {firstImage ? (
            <img src={firstImage} alt="" className="h-14 w-14 rounded-lg object-cover shrink-0" />
          ) : (
            <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Package className="h-5 w-5 text-muted-foreground/40" />
            </div>
          )}

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-sm font-medium truncate">{order.order_number}</span>
              <Badge variant={status.variant} className="text-[10px] px-1.5 py-0 h-5 shrink-0">
                {status.label}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {new Date(order.created_at!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              {' · '}
              {order.items.length} item{order.items.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Price & Arrow */}
          <div className="flex items-center gap-2 shrink-0">
            <PriceTag price={order.total_amount} currency={order.currency} className="text-sm font-semibold" />
            <ChevronRight className={cn('h-4 w-4 text-muted-foreground transition-transform', expanded && 'rotate-90')} />
          </div>
        </button>

        {/* Expanded details */}
        {expanded && (
          <div className="px-4 pb-4 pt-0">
            <Separator className="mb-3" />
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground truncate mr-2">
                    {item.name}
                    {item.quantity > 1 && <span className="text-xs ml-1">x{item.quantity}</span>}
                  </span>
                  <PriceTag price={item.total} currency={order.currency} className="text-sm shrink-0" />
                </div>
              ))}
            </div>
            {order.fulfillments && order.fulfillments.length > 0 && (
              <div className="space-y-2 pt-3 mt-3 border-t">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Fulfillment</p>
                {order.fulfillments.map((f) => (
                  <FulfillmentStatusDisplay key={f.id} fulfillment={f} />
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DigitalFulfillmentsList({ fulfillments, download }: {
  fulfillments: DigitalFulfillmentWithToken[];
  download: (fulfillmentId: string, fileId: string, accessToken?: string) => Promise<{ download_url: string }>;
}) {
  if (fulfillments.length === 0) {
    return (
      <EmptyTab
        icon={Download}
        title="No downloads yet"
        description="Your digital purchases and license keys will appear here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {fulfillments.map((f) => {
        if (f.fulfillment_type === 'license_key' && f.license_key_masked) {
          return <LicenseKeyDisplay key={f.id} licenseKey={f.license_key_masked} />;
        }
        if (f.fulfillment_type === 'auto_download' && f.files) {
          return (
            <div key={f.id} className="space-y-2">
              {f.files.map((file) => (
                <DownloadButton
                  key={file.id}
                  fileName={file.file_name}
                  sizeBytes={file.file_size}
                  onDownload={() => download(f.id, file.id, f._access_token)}
                />
              ))}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

function EmptyTab({ icon: Icon, title, description, action }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="text-sm font-medium mb-1">{title}</p>
      <p className="text-xs text-muted-foreground max-w-xs">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex justify-center py-16">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );
}

function DashboardContent() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { orders, isLoading: ordersLoading } = useMyOrders();
  const { subscriptions, isLoading: subsLoading, cancel, renew } = useSubscriptions();
  const { courses, isLoading: coursesLoading } = useMyCourses();
  const { fulfillments: digitalFulfillments, isLoading: entLoading, download } = useMyEntitlements();

  // Stats
  const activeOrders = orders?.filter(o => !['cancelled', 'refunded', 'expired'].includes(o.status)).length || 0;
  const activeSubs = subscriptions?.filter(s => s.status === 'active').length || 0;
  const courseProgress = courses.length > 0
    ? Math.round(courses.reduce((acc, c) => acc + c.progress_percent, 0) / courses.length)
    : 0;

  return (
    <div className="min-h-screen bg-background" dir="ltr">
      <title>Dashboard</title>

      {/* Header - matches shop style */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/')} className="text-lg font-bold">
                Dashboard
              </button>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={() => navigate('/shop')}>
                <ShoppingCart className="h-5 w-5" />
              </Button>
              <UserMenu />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-3xl">
        {/* User card */}
        {user && (
          <div className="flex items-center justify-between mb-6 p-4 rounded-xl border bg-card">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">{user.email || user.phone || 'User'}</p>
                <p className="text-xs text-muted-foreground">{user.phone || 'Member'}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        )}

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="rounded-xl border bg-card p-3 text-center">
            <p className="text-2xl font-bold">{activeOrders}</p>
            <p className="text-[11px] text-muted-foreground">Orders</p>
          </div>
          <div className="rounded-xl border bg-card p-3 text-center">
            <p className="text-2xl font-bold">{activeSubs}</p>
            <p className="text-[11px] text-muted-foreground">Subscriptions</p>
          </div>
          <div className="rounded-xl border bg-card p-3 text-center">
            <p className="text-2xl font-bold">{courseProgress}%</p>
            <p className="text-[11px] text-muted-foreground">Course Progress</p>
          </div>
        </div>

        <Tabs defaultValue="orders" dir="ltr">
          <TabsList className="w-full grid grid-cols-4 h-10">
            <TabsTrigger value="orders" className="text-xs gap-1.5">
              <CreditCard className="h-3.5 w-3.5 hidden sm:block" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="text-xs gap-1.5">
              <Package className="h-3.5 w-3.5 hidden sm:block" />
              Subs
            </TabsTrigger>
            <TabsTrigger value="courses" className="text-xs gap-1.5">
              <BookOpen className="h-3.5 w-3.5 hidden sm:block" />
              Courses
            </TabsTrigger>
            <TabsTrigger value="downloads" className="text-xs gap-1.5">
              <Download className="h-3.5 w-3.5 hidden sm:block" />
              Files
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="mt-4">
            {ordersLoading ? <LoadingSpinner /> : !orders?.length ? (
              <EmptyTab
                icon={CreditCard}
                title="No orders yet"
                description="When you make a purchase, your orders will appear here."
                action={
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/shop">Browse Products</Link>
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {orders.map((order) => <OrderCard key={order.id} order={order} />)}
              </div>
            )}
          </TabsContent>

          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions" className="mt-4">
            <SubscriptionList
              subscriptions={subscriptions}
              isLoading={subsLoading}
              onCancel={cancel}
              onRenew={renew}
            />
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="mt-4">
            {coursesLoading ? <LoadingSpinner /> : !courses.length ? (
              <EmptyTab
                icon={BookOpen}
                title="No courses enrolled"
                description="Enroll in a course to start learning and track your progress."
              />
            ) : (
              <div className="space-y-3">
                {courses.map((c) => <CourseCard key={c.id} enrollment={c} />)}
              </div>
            )}
          </TabsContent>

          {/* Downloads/Licenses Tab */}
          <TabsContent value="downloads" className="mt-4">
            {entLoading ? <LoadingSpinner /> : (
              <DigitalFulfillmentsList fulfillments={digitalFulfillments} download={download} />
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
