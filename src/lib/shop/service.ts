// Shop Service Layer
// API calls to shop edge function -- follows payment/service.ts pattern
// Supports dual-mode: Guest + Authenticated users

import { isDemoMode, DEMO_CATEGORIES, DEMO_REVIEWS, DEMO_ORDERS } from '@/lib/demo-data';
import type {
  Product,
  ProductCategory,
  ProductFilterParams,
  PaginatedResponse,
  Pagination,
  Order,
  CartItem,
  CustomerInfo,
  CheckoutRequest,
  CheckoutResponse,
  ProductReview,
  BookingSlot,
  BookingResource,
  BookingHold,
  Subscription,
  SubscriptionStatus,
  CourseEnrollment,
  CourseModule,
  CourseProgress,
  Fulfillment,
  Entitlement,
} from './types';

type ApiProductImage = string | { url?: string | null } | null;
type ApiProduct = Omit<Product, 'images'> & {
  images?: ApiProductImage[] | null;
};

function normalizeProductImages(images: ApiProduct['images']): string[] {
  if (!Array.isArray(images)) return [];

  return images
    .map((image) => {
      if (typeof image === 'string') return image;
      if (image && typeof image === 'object' && typeof image.url === 'string') return image.url;
      return null;
    })
    .filter((image): image is string => Boolean(image));
}

function normalizeProduct(product: ApiProduct): Product {
  return {
    ...product,
    images: normalizeProductImages(product.images),
  };
}

// Map backend error messages to user-friendly English
const SHOP_ERROR_MAP: Record<string, string> = {
  'Shop is not enabled for this project': 'Shop is not enabled for this project. Please enable it in the admin panel',
  'Payment integration not enabled': 'Payment gateway is not enabled. Please configure a payment gateway in settings',
  'Gateway configuration missing': 'Payment gateway configuration is incomplete. Please configure it in settings',
  'Order not found or already processed': 'Order not found or already processed',
  'Order not found': 'Order not found',
  'Product not found': 'Product not found',
  'Product is not active': 'This product is currently unavailable',
  'Insufficient stock': 'Insufficient stock',
  'Cart is empty': 'Cart is empty',
  'Authentication required': 'Please sign in to continue',
  'Invalid project_id format': 'Invalid project ID',
  'Each item needs product_id and quantity': 'Each item must include a product ID and quantity',
  'order_id and integration_id are required': 'Please select a payment gateway',
  'Payment verification failed': 'Payment verification failed. Please contact support',
  'Coupon not found': 'Coupon not found',
  'Coupon has expired': 'Coupon has expired',
  'Coupon usage limit reached': 'Coupon usage limit reached',
  'Coupon is not yet active': 'Coupon is not yet active',
  'No available spots': 'No available spots for this time',
  'Slot not found': 'Selected time slot not found',
  'Order has expired': 'This order has expired. Please create a new order',
  'Subscription product is not available': 'Subscription product is no longer available',
  'Request failed': 'Server communication error. Please try again',
};

function translateShopError(msg: string): string {
  if (SHOP_ERROR_MAP[msg]) return SHOP_ERROR_MAP[msg];
  if (msg.includes('not enabled') || msg.includes('not configured'))
    return 'This service is not enabled. Please enable it in the admin panel';
  if (msg.includes('Rate limit') || msg.includes('Too many'))
    return 'Too many requests. Please wait a moment and try again';
  if (msg.includes('not found'))
    return 'The requested item was not found';
  return msg;
}

function getBaseUrl(): string {
  const url = import.meta.env.VITE_API_URL || '';
  const projectId = import.meta.env.VITE_PROJECT_ID || '';
  if (!url || !projectId) {
    console.error('VITE_API_URL and VITE_PROJECT_ID must be configured');
  }
  return `${url}/functions/v1/shop/${projectId}`;
}

// Get auth token from storage (if user is logged in)
function getAuthToken(): string | null {
  // Check multiple possible storage locations
  const token = localStorage.getItem('auth_token') ||
                localStorage.getItem('supabase.auth.token') ||
                sessionStorage.getItem('auth_token');
  return token;
}

interface FetchOptions extends RequestInit {
  requireAuth?: boolean;
  authToken?: string;
}

async function fetchJson<T>(path: string, options?: FetchOptions): Promise<T> {
  const { requireAuth, authToken, ...fetchOptions } = options || {};

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string> || {}),
  };

  // Add auth header if available
  const token = authToken || getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else if (requireAuth) {
    throw new Error('Authentication required');
  }

  const res = await fetch(`${getBaseUrl()}${path}`, {
    ...fetchOptions,
    headers,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(translateShopError(data.error || 'Request failed'));
  return data;
}

export async function getProducts(
  params?: ProductFilterParams
): Promise<PaginatedResponse<Product>> {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.category) query.set('category', params.category);
  if (params?.search) query.set('search', params.search);
  if (params?.sort && params.sort !== 'default') query.set('sort', params.sort);
  if (params?.min_price) query.set('min_price', String(params.min_price));
  if (params?.max_price) query.set('max_price', String(params.max_price));

  const qs = query.toString();
  const data = await fetchJson<{ products: ApiProduct[]; pagination: Pagination }>(
    `/products${qs ? `?${qs}` : ''}`
  );
  return { data: data.products.map(normalizeProduct), pagination: data.pagination };
}

export async function getProduct(slug: string): Promise<Product> {
  const data = await fetchJson<{ product: ApiProduct }>(`/products/${encodeURIComponent(slug)}`);
  return normalizeProduct(data.product);
}

export async function getRelatedProducts(slug: string): Promise<Product[]> {
  const data = await fetchJson<{ products: ApiProduct[] }>(
    `/products/${encodeURIComponent(slug)}/related`
  );
  return data.products.map(normalizeProduct);
}

export async function getProductReviews(slug: string): Promise<ProductReview[]> {
  if (isDemoMode()) return DEMO_REVIEWS as ProductReview[];
  const data = await fetchJson<{ reviews: ProductReview[] }>(
    `/products/${encodeURIComponent(slug)}/reviews`
  );
  return data.reviews;
}

export async function submitReview(
  slug: string,
  review: { author_name: string; author_email?: string; rating: number; title?: string; content?: string }
): Promise<void> {
  await fetchJson(`/products/${encodeURIComponent(slug)}/reviews`, {
    method: 'POST',
    body: JSON.stringify(review),
  });
}

export async function getCategories(): Promise<ProductCategory[]> {
  if (isDemoMode()) return DEMO_CATEGORIES as ProductCategory[];
  const data = await fetchJson<{ categories: ProductCategory[] }>('/categories');
  return data.categories;
}

export async function createOrder(
  items: CartItem[],
  customerInfo: CustomerInfo,
  currency?: string
): Promise<Order> {
  const orderItems = items.map((item) => ({
    product_id: item.product.id,
    quantity: item.quantity,
    variant: item.variant,
    sku_id: item.sku_id,
    variant_choice: item.variant_choice,
  }));

  const data = await fetchJson<{ success: boolean; order: Order }>('/orders', {
    method: 'POST',
    body: JSON.stringify({
      items: orderItems,
      customer_info: customerInfo,
      currency,
    }),
  });
  return data.order;
}

export async function getOrder(orderNumber: string): Promise<Order> {
  if (isDemoMode()) {
    const order = DEMO_ORDERS.find(o => o.order_number === orderNumber);
    if (order) return order;
  }
  const data = await fetchJson<{ order: Order }>(`/orders/${encodeURIComponent(orderNumber)}`);
  return data.order;
}

export async function checkout(request: CheckoutRequest): Promise<CheckoutResponse> {
  return fetchJson<CheckoutResponse>('/checkout', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export interface VerifyPaymentRequest {
  track_id: string | number;
  order_number?: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  order_number?: string;
  status?: string;
  ref_number?: string;
  card_number?: string;
  already_paid?: boolean;
  error?: string;
}

export async function verifyShopPayment(request: VerifyPaymentRequest): Promise<VerifyPaymentResponse> {
  return fetchJson<VerifyPaymentResponse>('/verify-payment', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

// ========================================
// Authenticated User Endpoints
// ========================================

export interface MyOrdersResponse {
  orders: Order[];
  pagination: Pagination;
}

/**
 * Get current user's order history (requires authentication)
 */
export async function getMyOrders(
  params?: { page?: number; limit?: number },
  authToken?: string
): Promise<MyOrdersResponse> {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));

  const qs = query.toString();
  return fetchJson<MyOrdersResponse>(`/my-orders${qs ? `?${qs}` : ''}`, {
    requireAuth: true,
    authToken,
  });
}

/**
 * Link a guest order to current user's account (requires authentication)
 * Optionally verify phone number matches the order
 */
export async function linkOrderToAccount(
  orderNumber: string,
  verifyPhone?: string,
  authToken?: string
): Promise<{ success: boolean; message?: string }> {
  return fetchJson('/link-order', {
    method: 'POST',
    requireAuth: true,
    authToken,
    body: JSON.stringify({
      order_number: orderNumber,
      verify_phone: verifyPhone,
    }),
  });
}

/**
 * Create order with optional authentication
 * If authToken provided, order will be linked to user account
 */
export async function createOrderWithAuth(
  items: CartItem[],
  customerInfo: CustomerInfo,
  authToken?: string,
  currency?: string
): Promise<Order> {
  const orderItems = items.map((item) => ({
    product_id: item.product.id,
    quantity: item.quantity,
    variant: item.variant,
    sku_id: item.sku_id,
    variant_choice: item.variant_choice,
  }));

  const data = await fetchJson<{ success: boolean; order: Order }>('/orders', {
    method: 'POST',
    authToken,
    body: JSON.stringify({
      items: orderItems,
      customer_info: customerInfo,
      currency,
    }),
  });
  return data.order;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return getAuthToken() !== null;
}

// ========================================
// Booking Endpoints
// ========================================

export async function getBookingSlots(
  productId: string,
  date?: string
): Promise<{ slots: BookingSlot[]; resources: BookingResource[] }> {
  const query = new URLSearchParams();
  query.set('product_id', productId);
  if (date) query.set('date', date);
  return fetchJson(`/booking-slots?${query.toString()}`);
}

export async function holdBookingSlot(
  slotId: string,
  sessionId?: string,
  holdMinutes?: number
): Promise<BookingHold> {
  if (isDemoMode()) return { success: true, hold_id: 'demo-hold', held_until: new Date(Date.now() + 10*60*1000).toISOString(), slot_start: '', slot_end: '' } as any;
  return fetchJson<BookingHold>('/bookings/hold', {
    method: 'POST',
    body: JSON.stringify({ slot_id: slotId, session_id: sessionId, hold_minutes: holdMinutes }),
  });
}

// ========================================
// Subscription Endpoints
// ========================================

export async function getMySubscriptions(
  status?: SubscriptionStatus,
  authToken?: string
): Promise<Subscription[]> {
  const query = new URLSearchParams();
  if (status) query.set('status', status);
  const qs = query.toString();
  const data = await fetchJson<{ subscriptions: Subscription[] }>(
    `/my-subscriptions${qs ? `?${qs}` : ''}`,
    { requireAuth: true, authToken }
  );
  return data.subscriptions;
}

export async function cancelSubscription(
  id: string,
  immediate?: boolean,
  authToken?: string
): Promise<{ success: boolean }> {
  return fetchJson('/subscriptions/cancel', {
    method: 'POST',
    requireAuth: true,
    authToken,
    body: JSON.stringify({ subscription_id: id, immediate }),
  });
}

export async function renewSubscription(
  id: string,
  authToken?: string
): Promise<{ success: boolean; order?: Order }> {
  return fetchJson('/subscriptions/renew', {
    method: 'POST',
    requireAuth: true,
    authToken,
    body: JSON.stringify({ subscription_id: id }),
  });
}

// ========================================
// Course Endpoints
// ========================================

export async function getMyCourses(
  authToken?: string
): Promise<CourseEnrollment[]> {
  const data = await fetchJson<{ courses: CourseEnrollment[] }>('/my-courses', {
    requireAuth: true,
    authToken,
  });
  return data.courses;
}

export async function getCourseContent(
  courseId: string,
  authToken?: string
): Promise<{ modules: CourseModule[]; progress: CourseProgress[] }> {
  const data = await fetchJson<{ course: { modules: CourseModule[] }; progress: CourseProgress[] }>(`/courses/${encodeURIComponent(courseId)}`, {
    requireAuth: true,
    authToken,
  });
  return { modules: data.course?.modules || [], progress: data.progress || [] };
}

export async function updateCourseProgress(
  courseId: string,
  lessonId: string,
  moduleId: string,
  completed?: boolean,
  seconds?: number,
  authToken?: string
): Promise<{ success: boolean }> {
  return fetchJson(`/courses/${encodeURIComponent(courseId)}/progress`, {
    method: 'POST',
    requireAuth: true,
    authToken,
    body: JSON.stringify({ lesson_id: lessonId, module_id: moduleId, completed, progress_seconds: seconds }),
  });
}

// ========================================
// Fulfillment Endpoints
// ========================================

export async function getOrderFulfillments(
  orderId: string,
  authToken?: string
): Promise<{ fulfillments: Fulfillment[]; entitlements: Entitlement[]; access_token?: string }> {
  return fetchJson(`/orders/${encodeURIComponent(orderId)}/fulfillments`, {
    authToken,
  });
}

export interface DigitalFulfillmentWithToken extends Fulfillment {
  _access_token?: string;
}

export async function getMyDigitalFulfillments(
  authToken?: string
): Promise<DigitalFulfillmentWithToken[]> {
  // No standalone endpoint -- aggregate digital fulfillments from user's orders
  const { orders } = await getMyOrders({ limit: 50 }, authToken);
  const paidOrders = orders.filter((o) => o.status === 'paid' || o.status === 'delivered' || o.status === 'fulfilled' || o.status === 'completed');
  const all: DigitalFulfillmentWithToken[] = [];
  for (const order of paidOrders) {
    try {
      const { fulfillments, access_token } = await getOrderFulfillments(order.id, authToken);
      const digital = fulfillments?.filter(f => f.fulfillment_type === 'auto_download' || f.fulfillment_type === 'license_key');
      if (digital?.length) {
        all.push(...digital.map(f => ({ ...f, _access_token: access_token })));
      }
    } catch {
      // skip orders where fulfillment lookup fails
    }
  }
  return all;
}

export async function downloadFile(
  fulfillmentId: string,
  fileId: string,
  accessToken: string
): Promise<{ download_url: string }> {
  // Backend requires order's access_token as ?token= query param (not JWT)
  return fetchJson(`/download/${encodeURIComponent(fulfillmentId)}/${encodeURIComponent(fileId)}?token=${encodeURIComponent(accessToken)}`);
}
