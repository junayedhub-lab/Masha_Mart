# 📱 MASHA MART — USER APP PRD
**Version:** 1.0.0 | **Platform:** React + Vite (TypeScript) — Web App | **Backend:** Supabase

> ⚙️ All business-specific values (brand colors, currency, payment methods, feature flags) are defined in `business.config.md`. This PRD references config keys where applicable.

---

## 📋 TABLE OF CONTENTS

1. [Product Overview](#1-product-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture](#3-architecture)
4. [User Roles & Permissions](#4-user-roles--permissions)
5. [Screen Inventory](#5-screen-inventory)
6. [Auth Module](#6-auth-module)
7. [Home Module](#7-home-module)
8. [Product Discovery Module](#8-product-discovery-module)
9. [Product Details Module](#9-product-details-module)
10. [Cart & Checkout Module](#10-cart--checkout-module)
11. [Payment Module](#11-payment-module)
12. [Order Management Module](#12-order-management-module)
13. [User Features Module](#13-user-features-module)
14. [Reviews Module](#14-reviews-module)
15. [Database Tables](#15-database-tables-user-side)
16. [API Contracts](#16-api-contracts)
17. [Performance Requirements](#17-performance-requirements)
18. [Security Requirements](#18-security-requirements)
19. [Notifications](#19-notifications)
20. [Future Scope](#20-future-scope)

---

## 1. PRODUCT OVERVIEW

**App Name:** `config → brand.app_name`
**Goal:** A modern, lightweight eCommerce mobile + web app delivering a seamless shopping experience — from product discovery to order delivery.

**Core Pillars:**
- Speed: App load < 2s, API response < 300ms
- Simplicity: Clean UI, minimal friction checkout
- Reliability: Robust order tracking, payment handling
- Scalability: Config-driven for multi-business deployment

---

## 2. TECH STACK

| Layer | Technology | Notes |
|---|---|---|
| Build Tool | Vite 5.x | Lightning-fast dev server + optimized builds |
| UI Framework | React 18 + TypeScript | Strict mode enabled |
| Styling | Tailwind CSS v3 | Utility-first, JIT mode |
| Component Library | shadcn/ui | Built on Radix UI primitives |
| State Management | Zustand | Global client state (cart, auth, ui) |
| Server State | TanStack Query v5 | Caching, refetch, pagination |
| Routing | React Router v6 | File-based convention |
| Forms | React Hook Form + Zod | Type-safe validation |
| Backend | Supabase | Auth, DB, Storage, Realtime |
| Database | PostgreSQL (via Supabase) | Row-Level Security enabled |
| Storage | Supabase Storage | Product images, avatars, review images |
| Auth | Supabase Auth | Email/Password + Google OAuth |
| Realtime | Supabase Realtime | Order status updates |
| Notifications | Firebase Cloud Messaging | `config → notifications.push` |
| Payment | bKash / Nagad (manual) + Stripe | `config → payments.methods` |
| Icons | Lucide React | Consistent icon set |
| Animations | Framer Motion | Page transitions, micro-interactions |
| Image Optimization | WebP format + CDN | `config → infrastructure.cdn` |
| Analytics | Firebase Analytics | `config → features.analytics` |
| HTTP Client | Supabase JS SDK v2 | Native TS support |

---

## 3. ARCHITECTURE

### Folder Structure (Feature-Based)

```
src/
├── config/
│   └── appConfig.ts               ← Maps from business.config.yaml
├── lib/
│   ├── supabase.ts                ← Supabase client init
│   ├── queryClient.ts             ← TanStack Query config
│   └── utils.ts                  ← cn(), formatCurrency(), etc.
├── types/
│   └── index.ts                  ← Shared TypeScript interfaces
├── store/
│   ├── authStore.ts               ← Zustand: user session
│   ├── cartStore.ts               ← Zustand: cart items
│   └── uiStore.ts                 ← Zustand: modals, toasts
├── hooks/
│   ├── useAuth.ts
│   ├── useCart.ts
│   ├── useProducts.ts
│   └── useOrders.ts
├── components/
│   ├── ui/                        ← shadcn/ui base components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Dialog.tsx
│   │   └── ...
│   └── shared/                    ← App-wide shared components
│       ├── Navbar.tsx
│       ├── Footer.tsx
│       ├── ProductCard.tsx
│       ├── LoadingSpinner.tsx
│       └── ProtectedRoute.tsx
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/
│   │       ├── LoginPage.tsx
│   │       ├── SignupPage.tsx
│   │       └── ForgotPasswordPage.tsx
│   ├── home/
│   ├── products/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   ├── profile/
│   ├── wishlist/
│   └── reviews/
├── router/
│   └── index.tsx                  ← React Router v6 route definitions
└── main.tsx
```

### Key Config Files

```
├── vite.config.ts                 ← Path aliases (@/), env vars
├── tailwind.config.ts             ← Theme tokens from business.config
├── tsconfig.json                  ← Strict mode, path aliases
├── .env.local                     ← VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
└── .env.production
```

### State Management Pattern

```
User Action (React Component)
  ↓
Zustand Action / TanStack Query mutation
  ↓
Custom Hook (useCart, useOrders, etc.)
  ↓
Supabase JS SDK
  ↓
PostgreSQL (Supabase)
  ↑
TanStack Query cache invalidation → UI re-renders
```

### Tailwind Theme Configuration

All brand values from `business.config.md` are wired into `tailwind.config.ts`:

```typescript
// tailwind.config.ts
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: appConfig.theme.primary_color,       // "#E91E63"
          light:   appConfig.theme.primary_light,
          dark:    appConfig.theme.primary_dark,
        },
        secondary: {
          DEFAULT: appConfig.theme.secondary_color,
        },
      },
      fontFamily: {
        sans: [appConfig.theme.font_family_primary, 'sans-serif'],
      },
    },
  },
}
```

---

## 4. USER ROLES & PERMISSIONS

| Permission | Guest | Customer | —|
|---|---|---|---|
| Browse products | ✅ | ✅ |
| Search & filter | ✅ | ✅ |
| Add to cart | ❌ | ✅ |
| Checkout | ❌ | ✅ |
| View order history | ❌ | ✅ |
| Write reviews | ❌ | ✅ (purchase required) |
| Manage wishlist | ❌ | ✅ |
| Manage profile | ❌ | ✅ |

> Guest checkout: controlled by `config → auth.guest_checkout`

---

## 5. SCREEN INVENTORY

| # | Screen | Module | Route |
|---|---|---|---|
| 1 | Splash | Auth | `/` |
| 2 | Onboarding | Auth | `/onboarding` |
| 3 | Login | Auth | `/login` |
| 4 | Signup | Auth | `/signup` |
| 5 | Forgot Password | Auth | `/forgot-password` |
| 6 | Home | Home | `/home` |
| 7 | Categories | Discovery | `/categories` |
| 8 | Product Listing | Discovery | `/products?category=X` |
| 9 | Product Details | Products | `/products/:id` |
| 10 | Cart | Cart | `/cart` |
| 11 | Checkout | Checkout | `/checkout` |
| 12 | Payment | Payment | `/payment` |
| 13 | Order Success | Orders | `/order-success/:id` |
| 14 | Orders List | Orders | `/orders` |
| 15 | Order Details | Orders | `/orders/:id` |
| 16 | Wishlist | User | `/wishlist` |
| 17 | Notifications | User | `/notifications` |
| 18 | Profile | User | `/profile` |
| 19 | Edit Profile | User | `/profile/edit` |
| 20 | Address Management | User | `/profile/addresses` |
| 21 | Write Review | Reviews | `/review/:product_id` |
| 22 | Search Results | Discovery | `/search?q=X` |

---

## 6. AUTH MODULE

### 6.1 Splash Screen

**Purpose:** Initial load, auth state check, brand impression.

**Behavior:**
- Display app logo with fade-in animation (max 2s)
- Check Supabase session token validity
- Route to: Onboarding (first launch) → Login (no session) → Home (valid session)
- First-launch flag stored in `localStorage`

**Config:** `brand.logo_url`, `theme.primary_color`

---

### 6.2 Onboarding Screen

**Purpose:** Feature introduction for new users.

**Specs:**
- 3–4 slides (configurable content)
- PageView with dot indicator
- Skip button (top right) → goes to Login
- Continue/Next button → advances slides
- Last slide → "Get Started" → Login
- Onboarding seen flag stored in `localStorage`; never shown again

**Slide Content (CMS-driven, stored in Supabase `app_config` table):**

| Slide | Title | Description | Asset |
|---|---|---|---|
| 1 | Wide Selection | Thousands of products | illustration_1.svg |
| 2 | Fast Delivery | Delivered to your door | illustration_2.svg |
| 3 | Secure Payments | Multiple safe options | illustration_3.svg |

---

### 6.3 Login Screen

**Fields:**
- Email (required, validated)
- Password (required, min 6 chars, toggle visibility)

**Actions:**
- Login → Supabase `signInWithPassword`
- Google Sign In → Supabase `signInWithOAuth` (enabled: `config → auth.google_oauth`)
- Facebook Sign In → (enabled: `config → auth.facebook_oauth`)
- "Forgot Password?" → `/forgot-password`
- "Don't have an account? Sign Up" → `/signup`

**Error Handling:**

| Error | User Message |
|---|---|
| invalid_credentials | Email or password is incorrect |
| too_many_requests | Too many attempts. Try again in 30 minutes |
| email_not_confirmed | Please verify your email first |
| network_error | No internet connection |

---

### 6.4 Signup Screen

**Fields:**
- Full Name (required)
- Email (required, validated)
- Password (required, min 6 chars)
- Confirm Password (match validation)

**Actions:**
- Create Account → Supabase `signUp`
- On success: send verification email (if `config → auth.require_email_verification: true`)
- Redirect to Home or Email Verification prompt

---

### 6.5 Forgot Password Screen

**Fields:**
- Email address

**Flow:**
1. User enters email → Supabase sends reset link
2. Show confirmation: "Check your email for a reset link"
3. Deep link opens app → Password Reset screen (new password + confirm)
4. On success → redirect to Login

---

## 7. HOME MODULE

### 7.1 Home Screen

**Layout (order controlled by `config → home_layout.sections`):**

```
┌─────────────────────────────┐
│  🔍 Search Bar              │  ← Always top
├─────────────────────────────┤
│  📢 Banner Slider           │  ← 5 banners, 4s auto-scroll
├─────────────────────────────┤
│  🏷️ Categories (H-Scroll)   │  ← 8 max visible
├─────────────────────────────┤
│  ⚡ Flash Deals             │  ← Countdown timer
├─────────────────────────────┤
│  ⭐ Featured Products       │  ← Grid, 10 items
├─────────────────────────────┤
│  🆕 New Arrivals            │  ← Grid, 10 items
└─────────────────────────────┘
```

**Search Bar:**
- Tappable → navigates to `/search`
- Shows recent searches (last 5, stored in `localStorage`)

**Banner Slider:**
- Auto-scroll interval: `config → marketing.banner_scroll_interval_seconds`
- Manual swipe supported
- Each banner: image, title, subtitle, CTA link (product/category/promo)
- Sourced from Supabase `banners` table

**Category Chips:**
- Horizontal scroll, 8 icons max
- Tap → `/products?category=X`
- "See All" → `/categories`

**Flash Deals Section:**
- Visible only when active flash sale exists
- Countdown timer (live, via Supabase Realtime)
- Horizontal product cards with discount badge

**Product Cards (reusable component):**

| Field | Display |
|---|---|
| Image | WebP, lazy loaded, rounded corners |
| Name | Max 2 lines, truncate |
| Price | `config → locale.currency.symbol` + price |
| Original Price | Strikethrough if discounted |
| Discount Badge | "30% OFF" pill |
| Rating | Stars + count |
| Wishlist Icon | Heart toggle |

**Bottom Navigation:** `config → home_layout.bottom_nav` (5 tabs)

---

## 8. PRODUCT DISCOVERY MODULE

### 8.1 Categories Screen

**Layout:** 2-column grid of category cards
- Category image + name + product count
- Tap → expands subcategories or goes to Product Listing

**Data source:** Supabase `categories` table (nested via `parent_id`)

---

### 8.2 Search Screen

**Behavior:**
- Full-screen overlay with search input auto-focused
- Recent searches list (local storage, max 10)
- As-you-type suggestions (debounced 300ms, Supabase full-text search)
- Submit → Product Listing screen with `q=` param

---

### 8.3 Product Listing Screen

**URL params:** `category`, `q` (search query), `brand`, `min_price`, `max_price`, `sort`, `page`

**Layout:**
- Sticky filter/sort bar at top
- Toggle: Grid (2-col) / List view
- Infinite scroll (page size: 20)
- Empty state illustration + message

**Filter Drawer (bottom sheet):**

| Filter | Type | Options |
|---|---|---|
| Price Range | Dual slider | BDT 0 – 50,000 |
| Rating | Star selector | ≥ 1★ to ≥ 4★ |
| Brand | Multi-checkbox | Dynamic from products |
| Availability | Toggle | In Stock only |
| Discount | Toggle | Discounted only |

**Sort Options:**

| Label | Field |
|---|---|
| Relevance | default |
| Price: Low → High | price ASC |
| Price: High → Low | price DESC |
| Newest First | created_at DESC |
| Most Popular | orders_count DESC |
| Highest Rated | avg_rating DESC |

---

## 9. PRODUCT DETAILS MODULE

### 9.1 Product Details Screen

**Layout:**

```
┌─────────────────────────────┐
│  ← Back   Share   ♡ Wish   │  ← App bar
├─────────────────────────────┤
│  📸 Image Carousel          │  ← Pinch to zoom, thumbnails below
├─────────────────────────────┤
│  Product Name               │
│  ⭐ 4.3 (128 reviews)       │
│  ৳1,200  ~~৳1,500~~ (20% off)│
├─────────────────────────────┤
│  Variants: [S][M][L][XL]    │  ← Configurable: size, color, etc.
│  Color: [⚫][⚪][🔴]        │
├─────────────────────────────┤
│  Stock: ✅ In Stock (12)    │
├─────────────────────────────┤
│  [  Add to Cart  ] [Buy Now]│
├─────────────────────────────┤
│  📄 Description             │  ← Expandable
├─────────────────────────────┤
│  ⭐ Reviews (3 shown)       │  ← "See All" link
├─────────────────────────────┤
│  🔗 Related Products        │  ← Horizontal scroll
└─────────────────────────────┘
```

**Image Carousel:**
- Horizontal swipe
- Pinch-to-zoom
- Dot indicator
- Thumbnail strip below

**Variants:**
- Disabled/greyed options = out of stock
- Selecting variant updates price and stock display
- Validation: all required variants selected before Add to Cart

**Stock States:**

| State | Display |
|---|---|
| In Stock (> threshold) | ✅ In Stock |
| Low Stock (≤ threshold) | ⚠️ Only {n} left |
| Out of Stock | ❌ Out of Stock (button disabled) |

**Wishlist Button:**
- Heart icon, toggles on tap
- Requires login; prompts login modal if guest

**Related Products:**
- Same category, sorted by popularity
- Max 10 items, horizontal scroll

---

## 10. CART & CHECKOUT MODULE

### 10.1 Cart Screen

**Header:** "My Cart ({count} items)"

**Cart Item Row:**
- Product image (60×60)
- Name, variant label
- Price × quantity = line total
- Quantity stepper (+/−), min 1
- Remove icon (swipe or tap ✕)

**Price Summary:**
```
Subtotal:         ৳ X,XXX
Discount (code):  - ৳ XXX
Shipping:         ৳  XX
─────────────────────────
Total:            ৳ X,XXX
```

**Coupon Input:**
- Text field + "Apply" button
- Validates against Supabase `coupons` table
- Shows discount type (flat / percentage) and value

**Proceed to Checkout button** → `/checkout`

**Empty Cart State:** Illustration + "Your cart is empty" + "Start Shopping" button

---

### 10.2 Checkout Screen

**Step 1 — Delivery Address:**
- Saved addresses list (radio select)
- "+ Add New Address" → inline form or modal
  - Fields: Full Name, Phone, Division, District, Upazila, Street Address, Postal Code
- Delivery estimate shown per address zone (from `config → shipping.zones`)

**Step 2 — Delivery Option:**
- Standard Delivery (shown with fee + ETA)
- Express Delivery (if `config → shipping.enable_express_delivery: true`)

**Step 3 — Payment Method:**
- List from `config → payments.methods` (enabled only)
- Icons for each method
- Selection highlights with border

**Order Summary:**
- Items (collapsed, expandable)
- Subtotal, shipping, discount, total

**"Place Order" Button:**
- Validates: address selected, payment selected
- Creates order in Supabase → redirects to Payment screen or Order Success

---

## 11. PAYMENT MODULE

### 11.1 Payment Screen

**Cash on Delivery:**
- Simple confirmation screen
- "Confirm Order" → creates order with status `pending`

**bKash / Nagad (Manual):**
- Display merchant number: `config → payments.methods.bkash.merchant_number`
- Instructions text: `config → payments.methods.bkash.instructions`
- TrxID input field (required, min 10 chars)
- Screenshot upload (optional)
- "Submit Payment" → order status: `pending_verification`

**Stripe (Card):**
- Stripe card input widget
- "Pay ৳X,XXX" → Stripe confirm → order status: `paid`

**Payment Status Handling:**

| Status | Screen |
|---|---|
| Success | → Order Success |
| Pending (manual) | → Order placed, awaiting verification |
| Failed | Error dialog with retry option |
| Timeout | Error dialog with retry option |

---

## 12. ORDER MANAGEMENT MODULE

### 12.1 Order Success Screen

**Content:**
- Success animation (Lottie)
- "Order Placed Successfully! 🎉"
- Order ID: `config → orders.invoice_prefix`-YYYY-XXXX
- Estimated delivery date
- Buttons: "Track Order" → Order Details, "Continue Shopping" → Home

---

### 12.2 Orders List Screen

**Filter Tabs:** All | Active | Delivered | Cancelled

**Order Card:**
- Order ID, date
- Item count + first item thumbnail
- Total amount
- Status badge (color from `config → orders.statuses`)
- "View Details" link

**Pagination:** Infinite scroll, 15 items per page

---

### 12.3 Order Details Screen

**Sections:**

**Timeline (top):**
```
✅ Order Placed      [Jan 10, 10:30 AM]
✅ Confirmed         [Jan 10, 11:00 AM]
✅ Shipped           [Jan 11,  9:00 AM]
⏳ Delivered         [Expected Jan 13]
```

**Items List:** Product image, name, variant, qty, price

**Price Breakdown:** Same as checkout summary

**Delivery Address:** Full formatted address

**Payment Info:** Method, status, TrxID (if manual)

**Actions (conditional):**
- "Cancel Order" — visible if status ≤ `config → orders.allow_cancel_before`
- "Request Return" — visible if status = delivered AND within `config → orders.allow_return_within_days`
- "Download Invoice" — PDF generation via Supabase Edge Function
- "Reorder" — adds all items to cart

---

## 13. USER FEATURES MODULE

### 13.1 Wishlist Screen

**Layout:** 2-column product grid
- Same card as product listing
- Remove button (❌ or swipe)
- "Add to Cart" button on each card
- "Move All to Cart" bulk action

**Empty State:** Illustration + "Save items you love" + "Browse Products"

---

### 13.2 Notifications Screen

**Categories (tab bar):** All | Orders | Offers | System

**Notification Row:**
- Icon (order/offer/system)
- Title + body (truncated)
- Timestamp (relative: "2 hours ago")
- Unread indicator (dot)

**Actions:**
- Tap → navigates to relevant screen
- Mark all read
- Delete notification

---

### 13.3 Profile Screen

**Header:** Avatar, name, email, edit button

**Menu Items:**

| Section | Item | Route |
|---|---|---|
| Account | Edit Profile | `/profile/edit` |
| Account | Manage Addresses | `/profile/addresses` |
| Account | Payment Methods | `/profile/payments` |
| Orders | My Orders | `/orders` |
| Orders | My Reviews | `/profile/reviews` |
| Preferences | Notifications | `/profile/notifications` |
| Preferences | Language | (in-app selector) |
| Support | Help & FAQ | (WebView / static) |
| Support | Contact Us | (email/chat link) |
| — | Logout | (confirmation dialog) |
| — | Delete Account | (verification required) |

---

### 13.4 Edit Profile Screen

**Fields:**
- Avatar (tap to change, camera or gallery)
- Full Name
- Email (read-only if Google login)
- Phone Number
- Date of Birth (optional)

---

### 13.5 Address Management Screen

**List:** Address cards with edit/delete actions
**Default Address:** Highlighted with "Default" badge
**Add Address Form:**
- Full Name, Phone, Division (dropdown), District (dropdown), Upazila (dropdown), Street, Postal Code
- "Set as Default" toggle

---

## 14. REVIEWS MODULE

### 14.1 Write Review Screen

**Condition:** User must have a delivered order containing this product (`config → business.review_requires_purchase`)

**Fields:**
- Star rating (1–5, required)
- Review title (optional, max 100 chars)
- Review body (required, min: `config → business.min_review_chars`, max: 1000)
- Image upload (optional, max 3 images — `config → business.allow_review_images`)

**Submission:**
- POST to Supabase `reviews` table
- On success → back to product page, review pending (or live, per admin setting)

### 14.2 Reviews List Screen

**Filters:** All Ratings | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ...

**Review Card:**
- Reviewer avatar + name (partial masked)
- Star rating + date
- Review text
- Review images (thumbnails, tap to expand)
- "Verified Purchase" badge
- Helpful count + "Was this helpful?" actions

---

## 15. DATABASE TABLES (USER SIDE)

### users
```sql
id              UUID PRIMARY KEY (Supabase Auth)
email           TEXT UNIQUE NOT NULL
full_name       TEXT
phone           TEXT
avatar_url      TEXT
date_of_birth   DATE
created_at      TIMESTAMPTZ DEFAULT NOW()
updated_at      TIMESTAMPTZ
```

### addresses
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users(id)
full_name       TEXT NOT NULL
phone           TEXT NOT NULL
division        TEXT
district        TEXT
upazila         TEXT
street          TEXT NOT NULL
postal_code     TEXT
is_default      BOOLEAN DEFAULT FALSE
created_at      TIMESTAMPTZ DEFAULT NOW()
```

### products
```sql
id              UUID PRIMARY KEY
category_id     UUID REFERENCES categories(id)
name            TEXT NOT NULL
slug            TEXT UNIQUE
description     TEXT
price           DECIMAL(10,2) NOT NULL
original_price  DECIMAL(10,2)
discount_pct    INT
stock           INT DEFAULT 0
sku             TEXT UNIQUE
brand           TEXT
is_featured     BOOLEAN DEFAULT FALSE
is_active       BOOLEAN DEFAULT TRUE
avg_rating      DECIMAL(3,2) DEFAULT 0
review_count    INT DEFAULT 0
orders_count    INT DEFAULT 0
images          TEXT[]         -- array of storage URLs
tags            TEXT[]
created_at      TIMESTAMPTZ DEFAULT NOW()
updated_at      TIMESTAMPTZ
```

### product_variants
```sql
id              UUID PRIMARY KEY
product_id      UUID REFERENCES products(id)
variant_type    TEXT          -- "size" | "color" | "weight"
variant_value   TEXT          -- "M" | "Red" | "1kg"
price_modifier  DECIMAL(10,2) DEFAULT 0
stock           INT DEFAULT 0
sku             TEXT
```

### categories
```sql
id              UUID PRIMARY KEY
parent_id       UUID REFERENCES categories(id) NULL
name            TEXT NOT NULL
slug            TEXT UNIQUE
image_url       TEXT
display_order   INT DEFAULT 0
is_active       BOOLEAN DEFAULT TRUE
```

### cart
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users(id)
product_id      UUID REFERENCES products(id)
variant_id      UUID REFERENCES product_variants(id) NULL
quantity        INT DEFAULT 1
added_at        TIMESTAMPTZ DEFAULT NOW()
```

### wishlist
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users(id)
product_id      UUID REFERENCES products(id)
added_at        TIMESTAMPTZ DEFAULT NOW()
UNIQUE(user_id, product_id)
```

### orders
```sql
id              UUID PRIMARY KEY
order_number    TEXT UNIQUE    -- MM-2025-0001
user_id         UUID REFERENCES users(id)
address_id      UUID REFERENCES addresses(id)
status          TEXT NOT NULL  -- pending | confirmed | processing | shipped | delivered | cancelled | returned
subtotal        DECIMAL(10,2)
discount_amount DECIMAL(10,2) DEFAULT 0
shipping_fee    DECIMAL(10,2)
total_amount    DECIMAL(10,2)
coupon_id       UUID REFERENCES coupons(id) NULL
notes           TEXT
created_at      TIMESTAMPTZ DEFAULT NOW()
updated_at      TIMESTAMPTZ
```

### order_items
```sql
id              UUID PRIMARY KEY
order_id        UUID REFERENCES orders(id)
product_id      UUID REFERENCES products(id)
variant_id      UUID REFERENCES product_variants(id) NULL
quantity        INT
unit_price      DECIMAL(10,2)
total_price     DECIMAL(10,2)
product_name    TEXT           -- snapshot at order time
product_image   TEXT
```

### payments
```sql
id              UUID PRIMARY KEY
order_id        UUID REFERENCES orders(id)
method          TEXT           -- cod | bkash | nagad | stripe
amount          DECIMAL(10,2)
status          TEXT           -- pending | pending_verification | paid | failed
transaction_id  TEXT           -- TrxID or Stripe PI
screenshot_url  TEXT
paid_at         TIMESTAMPTZ
created_at      TIMESTAMPTZ DEFAULT NOW()
```

### reviews
```sql
id              UUID PRIMARY KEY
product_id      UUID REFERENCES products(id)
user_id         UUID REFERENCES users(id)
order_id        UUID REFERENCES orders(id)
rating          INT CHECK (rating BETWEEN 1 AND 5)
title           TEXT
body            TEXT
images          TEXT[]
is_approved     BOOLEAN DEFAULT TRUE
helpful_count   INT DEFAULT 0
created_at      TIMESTAMPTZ DEFAULT NOW()
UNIQUE(user_id, product_id, order_id)
```

### notifications
```sql
id              UUID PRIMARY KEY
user_id         UUID REFERENCES users(id)
type            TEXT           -- order | offer | system
title           TEXT
body            TEXT
data            JSONB          -- deep link params
is_read         BOOLEAN DEFAULT FALSE
created_at      TIMESTAMPTZ DEFAULT NOW()
```

---

## 16. API CONTRACTS

### Authentication

```
POST /auth/v1/signup
POST /auth/v1/token?grant_type=password
POST /auth/v1/recover
POST /auth/v1/logout
```

### Products

```
GET  /rest/v1/products?is_active=eq.true&select=*
GET  /rest/v1/products?id=eq.{id}&select=*,variants(*),reviews(*)
GET  /rest/v1/products?category_id=eq.{id}&select=*
GET  /rest/v1/products?name=ilike.*{q}*&select=*   ← search
```

### Cart

```
GET    /rest/v1/cart?user_id=eq.{uid}&select=*,product(*),variant(*)
POST   /rest/v1/cart                                 ← add item
PATCH  /rest/v1/cart?id=eq.{id}                      ← update qty
DELETE /rest/v1/cart?id=eq.{id}                      ← remove item
DELETE /rest/v1/cart?user_id=eq.{uid}                ← clear cart
```

### Orders

```
POST   /rest/v1/orders                               ← create order
GET    /rest/v1/orders?user_id=eq.{uid}&select=*,items(*)
GET    /rest/v1/orders?id=eq.{id}&select=*,items(*),payment(*)
PATCH  /rest/v1/orders?id=eq.{id}                    ← cancel/return
```

### Wishlist

```
GET    /rest/v1/wishlist?user_id=eq.{uid}&select=*,product(*)
POST   /rest/v1/wishlist
DELETE /rest/v1/wishlist?id=eq.{id}
```

---

## 17. PERFORMANCE REQUIREMENTS

| Metric | Target |
|---|---|
| App cold start | < 2 seconds |
| Home screen load | < 1.5 seconds |
| Product list API | < 300ms |
| Product detail API | < 250ms |
| Image load (thumb) | < 500ms |
| Search suggestions | < 300ms (debounced 300ms) |
| Cart operations | < 200ms |
| Order placement | < 1 second |

**Implementation Checklist:**
- Lazy loading on all lists (`react-window` or native Intersection Observer)
- Route-based code splitting (`React.lazy` + `Suspense`)
- WebP images for all product photos
- Pagination: 20 items default, infinite scroll via TanStack Query `useInfiniteQuery`
- Supabase indexes on: `category_id`, `user_id`, `status`, `created_at`
- CDN for static assets if `config → infrastructure.cdn.enabled`
- TanStack Query `staleTime` for categories/banners (5 min stale-while-revalidate)
- `useMemo` / `useCallback` on heavy list renders
- Vite build: `manualChunks` to split vendor, features

---

## 18. SECURITY REQUIREMENTS

- JWT auth via Supabase (auto-refresh, token stored in `localStorage` / `httpOnly` cookie)
- Row-Level Security (RLS) on all tables:
  - Users can only read/write their own cart, orders, wishlist
  - Products readable by all; writable by admin role only
- API rate limiting: `config → auth.api_rate_limit_per_minute`
- Input validation: all forms validated client-side (Zod schemas) + server-side (Supabase RLS)
- Payment TrxIDs stored securely, never logged
- Image uploads: file type + size validated client-side before upload
- All secrets in `.env.local` / `.env.production` — never committed to git
- `VITE_` prefix only for public keys; service role key never in frontend code

---

## 19. NOTIFICATIONS

**Trigger → Message mapping:**

| Trigger | Title | Body |
|---|---|---|
| order_placed | Order Received! | Your order {id} has been placed. |
| order_confirmed | Order Confirmed ✅ | We're preparing your order {id}. |
| order_shipped | Order Shipped 🚚 | Your order is on the way! Track it now. |
| order_delivered | Order Delivered 🎉 | Your order has been delivered. Rate it! |
| order_cancelled | Order Cancelled | Your order {id} was cancelled. |
| flash_sale_start | Flash Sale is LIVE ⚡ | {title} — ends in {hours}h! |
| new_offer | New Offer 🎁 | Use code {code} for {discount} off! |

All triggers controlled via `config → notifications.triggers`.

---

## 20. FUTURE SCOPE

> These features are architecture-aware (no blockers added to current code).

| Feature | Priority | Config Flag |
|---|---|---|
| Multi-vendor marketplace | High | `features.multi_vendor` |
| AI product recommendations | Medium | `features.ai_recommendations` |
| Voice search | Medium | `features.voice_search` |
| AR product preview | Low | `features.ar_preview` |
| PWA support | Medium | `features.pwa_support` |
| Loyalty points | Medium | `features.enable_loyalty_points` |
| Referral program | Medium | `marketing.enable_referral_program` |
| Affiliate system | Low | `marketing.enable_affiliate` |
| Subscription model | Low | `features.subscriptions` |
| In-app live chat | Medium | `features.in_app_chat` |
| Social login (Facebook) | Low | `auth.facebook_oauth` |
| Phone OTP login | Medium | `auth.phone_otp` |

---

*PRD Version 1.0.0 | Masha Mart | Reference `business.config.md` for all business-specific values.*
