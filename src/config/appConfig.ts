// =============================================
// MASHA MART - Application Configuration
// Maps from business.config.md
// =============================================

export const appConfig = {
  // Brand Identity
  brand: {
    app_name: 'Masha Mart',
    app_slug: 'mashamart',
    tagline: 'Shop Smart, Live Better',
    logo_url: '/logo.png',
    logo_dark_url: '/logo_dark.png',
    support_email: 'support@mashamart.com',
    support_phone: '+880-1700-000000',
    website_url: 'https://mashamart.com',
  },

  // Theme & Colors
  theme: {
    primary_color: '#E91E63',
    primary_light: '#F48FB1',
    primary_dark: '#C2185B',
    secondary_color: '#FF6F00',
    secondary_light: '#FFB300',
    secondary_dark: '#E65100',
    background_color: '#F9F9F9',
    surface_color: '#FFFFFF',
    error_color: '#D32F2F',
    success_color: '#388E3C',
    warning_color: '#F57C00',
    font_family_primary: 'Poppins',
    font_family_secondary: 'Roboto',
    dark_mode_support: false,
    default_theme: 'light' as 'light' | 'dark' | 'system',
  },

  // Locale & Region
  locale: {
    default_language: 'en',
    currency: {
      code: 'BDT',
      symbol: '৳',
      position: 'prefix' as 'prefix' | 'suffix',
      decimal_places: 0,
    },
    timezone: 'Asia/Dhaka',
    date_format: 'DD/MM/YYYY',
    phone_prefix: '+880',
  },

  // Business Model
  business: {
    type: 'single_vendor' as const,
    enable_variants: true,
    track_inventory: true,
    low_stock_threshold: 5,
    enable_reviews: true,
    review_requires_purchase: true,
    min_review_chars: 20,
    allow_review_images: true,
    max_images_per_product: 8,
  },

  // Payment Methods
  payments: {
    currency: 'BDT',
    methods: {
      cash_on_delivery: {
        enabled: true,
        label: 'Cash on Delivery',
        icon: 'banknote',
        extra_fee: 0,
      },
      bkash: {
        enabled: true,
        label: 'bKash',
        icon: 'smartphone',
        merchant_number: '01XXXXXXXXX',
        type: 'manual' as const,
        instructions: 'Send money to 01XXXXXXXXX and enter TrxID below.',
      },
      nagad: {
        enabled: true,
        label: 'Nagad',
        icon: 'smartphone',
        merchant_number: '01XXXXXXXXX',
        type: 'manual' as const,
        instructions: 'Send money to 01XXXXXXXXX and enter TrxID below.',
      },
      stripe: {
        enabled: false,
        label: 'Card Payment',
      },
    },
    require_payment_on_order: false,
    auto_confirm_cod: true,
    payment_timeout_minutes: 30,
  },

  // Shipping & Delivery
  shipping: {
    zones: [
      { name: 'Inside Dhaka', base_fee: 60, estimated_days: '1-2' },
      { name: 'Outside Dhaka', base_fee: 120, estimated_days: '3-5' },
      { name: 'Chittagong', base_fee: 100, estimated_days: '2-3' },
    ],
    free_shipping_above: 1000,
    enable_express_delivery: false,
    enable_order_tracking: true,
  },

  // Marketing
  marketing: {
    enable_coupons: true,
    enable_flash_sales: true,
    banner_auto_scroll: true,
    banner_scroll_interval_seconds: 4,
  },

  // Auth
  auth: {
    email_password: true,
    google_oauth: true,
    facebook_oauth: false,
    guest_checkout: true,
    require_email_verification: false,
    min_password_length: 6,
    max_login_attempts: 5,
    lockout_duration_minutes: 30,
  },

  // Orders
  orders: {
    statuses: [
      { id: 'pending', label: 'Pending', color: '#FF9800' },
      { id: 'confirmed', label: 'Confirmed', color: '#2196F3' },
      { id: 'processing', label: 'Processing', color: '#9C27B0' },
      { id: 'shipped', label: 'Shipped', color: '#00BCD4' },
      { id: 'delivered', label: 'Delivered', color: '#4CAF50' },
      { id: 'cancelled', label: 'Cancelled', color: '#F44336' },
      { id: 'returned', label: 'Returned', color: '#795548' },
    ],
    allow_cancel_before: 'confirmed',
    allow_return_within_days: 7,
    invoice_prefix: 'MM',
    invoice_footer_text: 'Thank you for shopping with Masha Mart!',
  },

  // Home Layout
  home_layout: {
    sections: [
      { type: 'banner_slider', visible: true, order: 1 },
      { type: 'categories_horizontal', visible: true, order: 2, max_items: 8 },
      { type: 'flash_deals', visible: true, order: 3 },
      { type: 'featured_products', visible: true, order: 4, max_items: 10 },
      { type: 'new_arrivals', visible: true, order: 5, max_items: 10 },
    ],
    bottom_nav: [
      { id: 'home', icon: 'Home', label: 'Home' },
      { id: 'categories', icon: 'LayoutGrid', label: 'Shop' },
      { id: 'cart', icon: 'ShoppingCart', label: 'Cart' },
      { id: 'orders', icon: 'Receipt', label: 'Orders' },
      { id: 'profile', icon: 'User', label: 'Profile' },
    ],
  },

  // Features
  features: {
    wishlist: true,
    recently_viewed: true,
    product_share: true,
    dark_mode: false,
  },
} as const;

export type AppConfig = typeof appConfig;
