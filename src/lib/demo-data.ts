// Demo mock data for previewing all pages
import type { Product, Order, Subscription, CourseEnrollment, CourseModule, CourseProgress, BookingSlot, BookingResource, Fulfillment, Entitlement } from './shop/types';
import type { BlogPost, BlogComment, BlogCategory } from './blog/types';

export function isDemoMode(): boolean {
  try {
    return localStorage.getItem('demo_mode') === 'true';
  } catch {
    return false;
  }
}

export function enableDemoMode() {
  localStorage.setItem('demo_mode', 'true');
  // Also set fake auth so dashboard works
  localStorage.setItem('auth_session', JSON.stringify({
    access_token: 'demo-token',
    user: { id: 'demo-user', phone: '+1 555 0123', email: 'demo@fardino.com' },
  }));
  localStorage.setItem('auth_token', 'demo-token');
}

export function disableDemoMode() {
  localStorage.removeItem('demo_mode');
  localStorage.removeItem('auth_session');
  localStorage.removeItem('auth_token');
}

// ===================== Products =====================

const IMG = 'https://images.unsplash.com/photo';

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'p1', name: 'Wireless Headphones Pro', slug: 'wireless-headphones-pro',
    description: '<p>Premium noise-cancelling wireless headphones with 40-hour battery life. Features adaptive EQ, spatial audio, and ultra-comfortable memory foam ear cushions.</p><h3>Key Features</h3><ul><li>Active Noise Cancellation</li><li>40-hour battery life</li><li>Bluetooth 5.3</li><li>Foldable design</li></ul>',
    price: 199.99, compare_price: 249.99, currency: 'USD', stock: 50,
    images: [`${IMG}/1505740420928-5e560c06d30e?w=800`, `${IMG}/1583394838336-d2bbafef8603?w=800`],
    category: 'Electronics', tags: ['audio', 'wireless', 'premium'],
    is_active: true, avg_rating: 4.7, review_count: 128,
    product_kind: 'physical', fulfillment_type: 'shipping',
    skus: [
      { id: 's1', sku: 'WHP-BLK', variant_combination: { Color: 'Black' }, price: 199.99, stock: 30, is_active: true },
      { id: 's2', sku: 'WHP-WHT', variant_combination: { Color: 'White' }, price: 199.99, stock: 15, is_active: true },
      { id: 's3', sku: 'WHP-BLU', variant_combination: { Color: 'Navy Blue' }, price: 209.99, stock: 5, is_active: true },
    ],
    created_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'p2', name: 'UI Design Masterclass', slug: 'ui-design-masterclass',
    description: '<p>Learn modern UI design from scratch. This comprehensive course covers Figma, design systems, typography, color theory, and responsive design patterns.</p>',
    price: 79.99, currency: 'USD', stock: 999,
    images: [`${IMG}/1611532736597-de2d4265fba3?w=800`],
    category: 'Courses', tags: ['design', 'ui', 'figma'],
    is_active: true, avg_rating: 4.9, review_count: 342,
    product_kind: 'course', fulfillment_type: 'course_access',
    created_at: '2025-02-01T10:00:00Z',
  },
  {
    id: 'p3', name: 'Premium WordPress Theme', slug: 'premium-wordpress-theme',
    description: '<p>A fully customizable, responsive WordPress theme with drag-and-drop builder. Includes 50+ pre-built templates and lifetime updates.</p>',
    price: 49.99, currency: 'USD', stock: 999,
    images: [`${IMG}/1467232004584-a241de8bcf5d?w=800`],
    category: 'Digital', tags: ['wordpress', 'theme', 'web'],
    is_active: true, avg_rating: 4.5, review_count: 89,
    product_kind: 'digital', fulfillment_type: 'auto_download',
    created_at: '2025-01-20T10:00:00Z',
  },
  {
    id: 'p4', name: 'JetBrains All Products License', slug: 'jetbrains-license',
    description: '<p>Annual license key for all JetBrains IDEs including IntelliJ IDEA, WebStorm, PyCharm, and more. Valid for one year from activation.</p>',
    price: 249.99, currency: 'USD', stock: 100,
    images: [`${IMG}/1629654297299-c8506221ca97?w=800`],
    category: 'Software', tags: ['ide', 'license', 'developer'],
    is_active: true, avg_rating: 4.8, review_count: 56,
    product_kind: 'license_key', fulfillment_type: 'license_key',
    created_at: '2025-01-25T10:00:00Z',
  },
  {
    id: 'p5', name: '1-on-1 Coaching Session', slug: 'coaching-session',
    description: '<p>Book a personal 60-minute coaching session with our experts. Topics include career advice, technical mentoring, and startup guidance.</p>',
    price: 120.00, currency: 'USD', stock: 20,
    images: [`${IMG}/1557804506-669a67965ba0?w=800`],
    category: 'Services', tags: ['coaching', 'mentoring', 'booking'],
    is_active: true, avg_rating: 5.0, review_count: 24,
    product_kind: 'booking', fulfillment_type: 'booking',
    booking_duration_minutes: 60,
    created_at: '2025-02-10T10:00:00Z',
  },
  {
    id: 'p6', name: 'Pro Membership', slug: 'pro-membership',
    description: '<p>Get unlimited access to all courses, premium templates, and exclusive member-only content. Billed monthly, cancel anytime.</p>',
    price: 29.99, currency: 'USD', stock: 999,
    images: [`${IMG}/1553877522-43269d4ea984?w=800`],
    category: 'Subscriptions', tags: ['membership', 'subscription', 'premium'],
    is_active: true, avg_rating: 4.6, review_count: 178,
    product_kind: 'subscription', fulfillment_type: 'none',
    billing_model: 'recurring', billing_period: 'month',
    created_at: '2025-03-01T10:00:00Z',
  },
  {
    id: 'p7', name: 'Mechanical Keyboard', slug: 'mechanical-keyboard',
    description: '<p>Cherry MX Brown switches, RGB backlighting, aluminum frame. Hot-swappable switches for easy customization.</p>',
    price: 149.99, compare_price: 179.99, currency: 'USD', stock: 0,
    images: [`${IMG}/1595225476474-87b43b56ec71?w=800`],
    category: 'Electronics', tags: ['keyboard', 'mechanical', 'gaming'],
    is_active: true, avg_rating: 4.4, review_count: 67,
    product_kind: 'physical', fulfillment_type: 'shipping',
    created_at: '2025-01-10T10:00:00Z',
  },
  {
    id: 'p8', name: 'Minimalist Desk Lamp', slug: 'minimalist-desk-lamp',
    description: '<p>Sleek LED desk lamp with adjustable color temperature and brightness. USB-C charging port built in.</p>',
    price: 59.99, currency: 'USD', stock: 35,
    images: [`${IMG}/1507473885765-e6ed057ab382?w=800`],
    category: 'Home', tags: ['lamp', 'desk', 'minimalist'],
    is_active: true, avg_rating: 4.3, review_count: 42,
    product_kind: 'physical', fulfillment_type: 'shipping',
    created_at: '2025-02-05T10:00:00Z',
  },
];

export const DEMO_CATEGORIES = [
  { id: 'c1', name: 'Electronics', slug: 'electronics', sort_order: 1 },
  { id: 'c2', name: 'Courses', slug: 'courses', sort_order: 2 },
  { id: 'c3', name: 'Digital', slug: 'digital', sort_order: 3 },
  { id: 'c4', name: 'Software', slug: 'software', sort_order: 4 },
  { id: 'c5', name: 'Services', slug: 'services', sort_order: 5 },
  { id: 'c6', name: 'Subscriptions', slug: 'subscriptions', sort_order: 6 },
  { id: 'c7', name: 'Home', slug: 'home', sort_order: 7 },
];

export const DEMO_REVIEWS = [
  { id: 'r1', author_name: 'Sarah M.', rating: 5, title: 'Absolutely love these!', content: 'Best headphones I\'ve ever owned. The noise cancellation is incredible.', is_verified_purchase: true, created_at: '2025-03-01T10:00:00Z' },
  { id: 'r2', author_name: 'James K.', rating: 4, title: 'Great value', content: 'Sound quality is excellent for the price. Battery lasts forever.', is_verified_purchase: true, created_at: '2025-02-20T10:00:00Z' },
  { id: 'r3', author_name: 'Alex P.', rating: 5, content: 'Comfortable for all-day wear. Highly recommend!', is_verified_purchase: false, created_at: '2025-02-15T10:00:00Z' },
];

// ===================== Orders =====================

export const DEMO_ORDERS: Order[] = [
  {
    id: 'o1', order_number: 'ORD-2025-001', status: 'delivered',
    total_amount: 199.99, currency: 'USD',
    items: [
      { product_id: 'p1', name: 'Wireless Headphones Pro', price: 199.99, quantity: 1, total: 199.99, variant: 'Black', product_snapshot: { product_kind: 'physical', fulfillment_type: 'shipping', image: `${IMG}/1505740420928-5e560c06d30e?w=200` } },
    ],
    customer_info: { name: 'Demo User', email: 'demo@fardino.com' },
    created_at: '2025-03-10T14:30:00Z',
  },
  {
    id: 'o2', order_number: 'ORD-2025-002', status: 'paid',
    total_amount: 79.99, currency: 'USD',
    items: [
      { product_id: 'p2', name: 'UI Design Masterclass', price: 79.99, quantity: 1, total: 79.99, product_snapshot: { product_kind: 'course', fulfillment_type: 'course_access', image: `${IMG}/1611532736597-de2d4265fba3?w=200` } },
    ],
    created_at: '2025-03-08T09:15:00Z',
  },
  {
    id: 'o3', order_number: 'ORD-2025-003', status: 'pending',
    total_amount: 49.99, currency: 'USD',
    items: [
      { product_id: 'p3', name: 'Premium WordPress Theme', price: 49.99, quantity: 1, total: 49.99, product_snapshot: { product_kind: 'digital', fulfillment_type: 'auto_download' } },
    ],
    expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    created_at: '2025-03-12T16:45:00Z',
  },
];

// ===================== Subscriptions =====================

export const DEMO_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub1', product_id: 'p6', status: 'active',
    billing_interval: 'month', price_per_period: 29.99, currency: 'USD',
    current_period_start: '2025-03-01T00:00:00Z',
    current_period_end: '2025-04-01T00:00:00Z',
    renewal_count: 3, created_at: '2024-12-01T00:00:00Z',
    product: { id: 'p6', name: 'Pro Membership', slug: 'pro-membership', images: [`${IMG}/1553877522-43269d4ea984?w=200`] },
  },
];

// ===================== Courses =====================

export const DEMO_COURSE_ENROLLMENTS: CourseEnrollment[] = [
  {
    id: 'ce1', course_id: 'p2', status: 'active',
    progress_percent: 45, completed_lessons: 9, enrolled_at: '2025-02-15T10:00:00Z',
    last_accessed_at: '2025-03-12T10:00:00Z',
    course: { id: 'p2', title: 'UI Design Masterclass', description: 'Learn modern UI design from scratch', thumbnail_url: `${IMG}/1611532736597-de2d4265fba3?w=400`, total_lessons: 20, total_duration_minutes: 600 },
  },
];

export const DEMO_COURSE_MODULES: CourseModule[] = [
  {
    id: 'm1', title: 'Getting Started',
    description: 'Introduction to UI design fundamentals',
    lessons: [
      { id: 'l1', title: 'Welcome & Course Overview', type: 'video', duration_minutes: 10, content_url: 'https://example.com/video1', sort_order: 1 },
      { id: 'l2', title: 'Setting Up Figma', type: 'video', duration_minutes: 15, content_url: 'https://example.com/video2', sort_order: 2 },
      { id: 'l3', title: 'Design Thinking Basics', type: 'text', content: '<h2>What is Design Thinking?</h2><p>Design thinking is a human-centered approach to innovation...</p>', sort_order: 3 },
    ],
  },
  {
    id: 'm2', title: 'Typography & Color',
    description: 'Master the foundations of visual design',
    lessons: [
      { id: 'l4', title: 'Typography Fundamentals', type: 'video', duration_minutes: 20, content_url: 'https://example.com/video3', sort_order: 1 },
      { id: 'l5', title: 'Color Theory', type: 'video', duration_minutes: 25, content_url: 'https://example.com/video4', sort_order: 2 },
      { id: 'l6', title: 'Quiz: Typography & Color', type: 'quiz', content: 'Test your knowledge!', sort_order: 3 },
    ],
  },
  {
    id: 'm3', title: 'Layout & Components',
    lessons: [
      { id: 'l7', title: 'Grid Systems', type: 'video', duration_minutes: 18, sort_order: 1 },
      { id: 'l8', title: 'Building a Design System', type: 'video', duration_minutes: 30, sort_order: 2 },
    ],
  },
];

export const DEMO_COURSE_PROGRESS: CourseProgress[] = [
  { lesson_id: 'l1', module_id: 'm1', completed: true, completed_at: '2025-02-16T10:00:00Z' },
  { lesson_id: 'l2', module_id: 'm1', completed: true, completed_at: '2025-02-17T10:00:00Z' },
  { lesson_id: 'l3', module_id: 'm1', completed: true, completed_at: '2025-02-18T10:00:00Z' },
  { lesson_id: 'l4', module_id: 'm2', completed: true, completed_at: '2025-02-20T10:00:00Z' },
  { lesson_id: 'l5', module_id: 'm2', completed: false, progress_seconds: 450 },
];

// ===================== Booking =====================

const today = new Date();
const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

function makeSlot(id: string, hour: number, date: Date, booked: number): BookingSlot {
  const start = new Date(date); start.setHours(hour, 0, 0, 0);
  const end = new Date(start); end.setMinutes(end.getMinutes() + 60);
  return { id, start_time: start.toISOString(), end_time: end.toISOString(), capacity: 3, booked_count: booked, available_spots: 3 - booked };
}

export const DEMO_BOOKING_RESOURCES: BookingResource[] = [
  { id: 'br1', name: 'Main Room', capacity: 3, timezone: 'America/New_York', slot_duration_minutes: 60 },
];

export const DEMO_BOOKING_SLOTS: BookingSlot[] = [
  makeSlot('bs1', 9, tomorrow, 0), makeSlot('bs2', 10, tomorrow, 1),
  makeSlot('bs3', 11, tomorrow, 2), makeSlot('bs4', 13, tomorrow, 0),
  makeSlot('bs5', 14, tomorrow, 0), makeSlot('bs6', 15, tomorrow, 3),
  makeSlot('bs7', 16, tomorrow, 1),
];

// ===================== Fulfillments & Entitlements =====================

export const DEMO_FULFILLMENTS: Fulfillment[] = [
  {
    id: 'f1', order_id: 'o2', product_id: 'p3', fulfillment_type: 'auto_download', status: 'fulfilled',
    files: [
      { id: 'file1', file_name: 'theme-v2.1.zip', file_size: 15_000_000, mime_type: 'application/zip' },
      { id: 'file2', file_name: 'documentation.pdf', file_size: 2_500_000, mime_type: 'application/pdf' },
    ],
    delivered_at: '2025-03-08T09:20:00Z',
  },
  {
    id: 'f2', order_id: 'o2', product_id: 'p4', fulfillment_type: 'license_key', status: 'fulfilled',
    license_key_masked: 'XXXX-XXXX-XXXX-7A3F',
    delivered_at: '2025-03-08T09:20:00Z',
  },
];

export const DEMO_ENTITLEMENTS: Entitlement[] = [
  { id: 'e1', entitlement_type: 'download_access', status: 'active', metadata: { product_name: 'Premium WordPress Theme' } },
  { id: 'e2', entitlement_type: 'license_access', status: 'active', metadata: { product_name: 'JetBrains License' } },
  { id: 'e3', entitlement_type: 'course_access', status: 'active', metadata: { product_name: 'UI Design Masterclass' } },
];

// ===================== Blog =====================

export const DEMO_BLOG_POSTS: BlogPost[] = [
  {
    id: 'bp1', title: '10 Tips for Building Scalable Web Applications',
    slug: '10-tips-scalable-web-apps',
    excerpt: 'Learn the essential patterns and practices for building web applications that scale gracefully from hundreds to millions of users.',
    content: `<h2>Introduction</h2><p>Building scalable web applications is both an art and a science. In this guide, we'll explore the top 10 tips that every developer should know.</p>
<h2>1. Start with a Solid Architecture</h2><p>Choose the right architecture pattern early. Whether it's microservices, serverless, or a modular monolith, your choice will impact everything downstream.</p>
<h2>2. Use Caching Strategically</h2><p>Caching is your best friend when it comes to performance. Use Redis or Memcached for frequently accessed data, and implement cache invalidation strategies carefully.</p>
<h2>3. Optimize Your Database</h2><p>Index your queries, use connection pooling, and consider read replicas for heavy read workloads. Don't forget to monitor slow queries.</p>
<h2>4. Implement Load Balancing</h2><p>Distribute traffic across multiple servers to prevent any single point of failure.</p>
<h2>5. Use CDNs for Static Assets</h2><p>Content Delivery Networks dramatically reduce load times for static files by serving them from locations closest to your users.</p>`,
    cover_image: `${IMG}/1461749280684-dccba630e2f6?w=800`,
    category: 'Engineering', tags: ['web', 'architecture', 'scalability'],
    status: 'published', views: 2450, reading_time: 8,
    published_at: '2025-03-10T08:00:00Z', created_at: '2025-03-10T08:00:00Z',
  },
  {
    id: 'bp2', title: 'The Future of AI in Product Design',
    slug: 'future-ai-product-design',
    excerpt: 'How artificial intelligence is transforming the way we design digital products, from generative UI to automated user testing.',
    content: `<h2>AI is Changing Everything</h2><p>The intersection of AI and product design is creating exciting new possibilities...</p><p>From automated layout generation to intelligent A/B testing, AI tools are becoming indispensable in the modern designer's toolkit.</p>`,
    cover_image: `${IMG}/1677442136019-21780ecad995?w=800`,
    category: 'Design', tags: ['ai', 'design', 'product'],
    status: 'published', views: 1830, reading_time: 6,
    published_at: '2025-03-08T10:00:00Z', created_at: '2025-03-08T10:00:00Z',
  },
  {
    id: 'bp3', title: 'Getting Started with Stripe Payments',
    slug: 'getting-started-stripe-payments',
    excerpt: 'A complete guide to integrating Stripe into your web application, from setup to handling webhooks.',
    cover_image: `${IMG}/1556742049-0cfed4f6a45d?w=800`,
    category: 'Tutorial', tags: ['stripe', 'payments', 'tutorial'],
    status: 'published', views: 3200, reading_time: 12,
    published_at: '2025-03-05T14:00:00Z', created_at: '2025-03-05T14:00:00Z',
  },
  {
    id: 'bp4', title: 'Why TypeScript is Worth the Learning Curve',
    slug: 'why-typescript-worth-learning',
    excerpt: 'From catching bugs at compile time to better IDE support, here\'s why TypeScript has become the standard for modern web development.',
    cover_image: `${IMG}/1516116216624-53e697fedbea?w=800`,
    category: 'Engineering', tags: ['typescript', 'javascript', 'web'],
    status: 'published', views: 4100, reading_time: 7,
    published_at: '2025-03-01T09:00:00Z', created_at: '2025-03-01T09:00:00Z',
  },
];

export const DEMO_BLOG_COMMENTS: BlogComment[] = [
  { id: 'bc1', post_id: 'bp1', author_name: 'DevGuru', content: 'Great article! The caching section was especially helpful.', is_approved: true, created_at: '2025-03-11T10:00:00Z' },
  { id: 'bc2', post_id: 'bp1', author_name: 'WebBuilder', content: 'I would also add message queues to this list. They are essential for decoupling services.', is_approved: true, created_at: '2025-03-11T14:30:00Z' },
  { id: 'bc3', post_id: 'bp1', author_name: 'Sarah Chen', content: 'Thanks for sharing! Bookmarked for future reference.', is_approved: true, created_at: '2025-03-12T08:15:00Z' },
];

export const DEMO_BLOG_CATEGORIES: BlogCategory[] = [
  { name: 'Engineering', count: 12 },
  { name: 'Design', count: 8 },
  { name: 'Tutorial', count: 15 },
  { name: 'Product', count: 6 },
];
