# Rupaka Storefront - React · TypeScript · Redux Toolkit

Customer-facing and admin frontend for **Rupaka**, an online clothing store. The application covers
product discovery, a server-backed cart with guest fallback, profile management, checkout with Cash
on Delivery or Midtrans Snap redirect, RajaOngkir V2 shipping & tracking, customer order history,
and a full admin console for products and orders.

|                |                                                                                 |
| -------------- | ------------------------------------------------------------------------------- |
| **Framework**  | React 19 + TypeScript 5.6                                                       |
| **Build tool** | Vite 6                                                                          |
| **Routing**    | React Router 7 (`BrowserRouter`)                                                |
| **State**      | Redux Toolkit 2 + React Redux 9, plus one React Context for shop-wide UI values |
| **Styling**    | Tailwind CSS 3                                                                  |
| **HTTP**       | Axios with `withCredentials`                                                    |
| **Tests**      | Vitest 3 + Testing Library + jsdom                                              |
| **Dev server** | `http://localhost:5173`                                                         |

Related: [Backend repository](https://github.com/faukirijatul/ecommerce-backend-express) ·
[Live demo](https://rupaka.fauki.com)

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Architecture at a glance](#architecture-at-a-glance)
4. [Project structure](#project-structure)
5. [Getting started](#getting-started)
6. [Environment variables](#environment-variables)
7. [Available scripts](#available-scripts)
8. [Routes](#routes)
9. [State management](#state-management)
10. [Cart and checkout flows](#cart-and-checkout-flows)
11. [API integration and error handling](#api-integration-and-error-handling)
12. [Styling and UI conventions](#styling-and-ui-conventions)
13. [SEO and performance](#seo-and-performance)
14. [Testing](#testing)
15. [Build and deployment](#build-and-deployment)
16. [Known limitations](#known-limitations)
17. [Documentation index](#documentation-index)

---

## Features

- **Storefront** - hero, latest collection, best sellers, store policies, and a product page with a
  gallery, square thumbnail strip, per-size stock badges, quantity stepper and related products.
- **Search and filtering** - a top search bar plus a collection page with multi-select category and
  type filters, nine sort options, and server-side pagination. All filter state is mirrored in the
  URL so views are shareable and survive reloads.
- **Authentication** - login, registration with password confirmation, profile editing, cookie-based
  sessions (no tokens in JS), and role-aware redirects.
- **Guest cart** - visitors can add items before signing in; the cart is persisted in `localStorage`
  and merged into the server cart immediately after login.
- **Form validation** - all 7 forms use **react-hook-form** + **zodResolver** with centralized Zod schemas
  in `src/schemas/`. Validation errors appear under each input with `border-red-500`.

- **Checkout & shipping** - delivery form with labeled inputs, `sessionStorage` draft persistence,
  RajaOngkir V2 destination autocomplete & courier selection, COD and Midtrans Snap redirect flows,
  and a `/success` page showing Paid / Pending / Failed states.
- **Order tracking** - admins can save AWB tracking numbers in `/admin/orders`, and both admins and
  customers can track shipment manifest history via RajaOngkir V2.
- **Order history** - customer timeline of orders with status colours, shipping details, totals and
  per-item links back to the product page.
- **Admin console** - protected `/admin` layout with sidebar navigation, order table with status
  filters/sorting/pagination and inline status updates, plus product creation with drag-and-drop
  image ordering and per-size quantities.
- **UX polish** - Tailwind-based responsive layout, **Radix UI** accessible primitives (`Dialog`,
  `AlertDialog`, `Sheet`, `DropdownMenu`, `Select`, `Label`, `Badge`, `Button`, `Input`),
  React Toastify notifications, skeleton loaders for every async surface, and explicit empty states
  when the API returns no products.
- **SEO** - static head tags (Open Graph, Twitter card, structured data), per-route metadata via
  `SeoManager`, `robots.txt`, a sitemap, a web manifest and a branded 1200×630 social image.
- **Load-time budget** - preloaded LCP image, route-level code splitting, Cloudinary delivery
  transforms, lazy decoded images and immutable asset caching (Lighthouse 100/100/100/100 locally).
- **Tests** - Vitest + Testing Library suite covering the API error helper, presentational components,
  user/cart reducer lifecycle, route guards, SEO helpers, the image helper and the empty-list regression.

## Tech stack

### Runtime dependencies

| Package               | Version | Purpose                                                |
| --------------------- | ------- | ------------------------------------------------------ |
| `react` / `react-dom` | ^19.0.0 | UI runtime                                             |
| `react-router-dom`    | ^7.4.0  | Declarative routing, nested layouts, `useSearchParams` |
| `@reduxjs/toolkit`    | ^2.6.1  | Slices, `createAsyncThunk`, immutable reducers         |
| `react-redux`         | ^9.2.0  | Typed `useSelector` / `useDispatch` bindings           |
| `axios`               | ^1.8.4  | HTTP client with `withCredentials` for cookie auth     |
| `react-toastify`      | ^11.0.5 | Success/error notifications                            |
| `react-icons`          | ^5.5.0  | Icon set used across the UI                            |
| `date-fns`             | ^4.1.0  | Order date formatting (`dd MMM yyyy, HH:mm`)           |
| `react-hook-form`      | ^7.94.0 | Form state management for all forms                    |
| `zod`                  | ^4.6.7  | Schema validation for all forms                        |
| `@hookform/resolvers`  | ^7.0.26 | Connects Zod schemas to react-hook-form                |
| `@radix-ui/react-*`    | latest  | Accessible UI primitives (`Dialog`, `AlertDialog`, `Sheet`, `DropdownMenu`, `Select`, `Label`, `Popover`, `Slot`) |
| `lucide-react`         | latest  | Clean icons used inside Radix UI primitives            |
| `class-variance-authority` / `clsx` / `tailwind-merge` | latest | Variant and class merging utilities (`src/lib/utils.ts`) |

### Development dependencies

| Package                                              | Version                    | Purpose                                                              |
| ---------------------------------------------------- | -------------------------- | -------------------------------------------------------------------- |
| `vite` / `@vitejs/plugin-react`                      | ^6.2.0 / ^4.3.4            | Dev server and production build                                      |
| `typescript`                                         | ^5.6.3                     | Type checking (`pnpm run typecheck`, `build`)                         |
| `tailwindcss` / `postcss` / `autoprefixer`           | ^3.4.17                    | Utility-first styling pipeline                                       |
| `eslint` + plugins                                   | ^9.21.0                    | Linting (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) |
| `vitest` / `@vitest/coverage-v8`                     | ^3.0.8                     | Test runner and coverage provider                                    |
| `@testing-library/react` / `jest-dom` / `user-event` | ^16.2.0 / ^6.6.3 / ^14.6.1 | Component testing utilities                                          |
| `jsdom`                                              | ^26.0.0                    | Browser-like DOM for tests                                           |

---

## Architecture at a glance

```text
main.tsx
 ├── Provider(store)                     Redux Toolkit store (user, product, cart, order)
 ├── BrowserRouter                       React Router history
 ├── App (guest-cart sync) + Redux uiSlice                context: currency, deliveryFee, search, cartData
 │    └── App
 │         ├── dispatches getUser() once on mount (session restore)
 │         └── Routes
 │              ├── "/" Layout           Navbar + SearchBar + <Outlet/> + Footer
 │              │    ├── index           Home (Hero, LatestCollection, BestSeller, OurPolicy)
 │              │    ├── collection      Collection (filters, sorting, pagination)
 │              │    ├── product/:id     Product (gallery, size/quantity, add to cart)
 │              │    ├── cart            Cart (server or local cart)
 │              │    ├── place-order     PlaceOrder (delivery form + payment method)
 │              │    ├── success         Success (Stripe verification)
 │              │    ├── orders          Orders (customer history)
 │              │    ├── profile         Profile (view/edit)
 │              │    ├── login|register  AuthRoute wrapper (redirects when signed in)
 │              │    └── *               NotFound
 │              └── "/admin" AdminRoute → AdminLayout (navbar + sidebar)
 │                   ├── orders          AllOrders (filters, status updates)
 │                   ├── create[/:id]    CreateProduct
 │                   ├── products        AllProducts → Collection
 │                   ├── profile         Profile
 │                   └── *               NotFound
 └── ToastContainer                      global notifications
```

Design decisions:

- **Two state layers.** Redux owns server-derived data and request status; the React context owns
  small, UI-wide values (currency, delivery fee, search visibility) plus the derived `cartData`
  reference, so leaf components avoid deep prop drilling.
- **Thunks own the API.** Every request goes through a `createAsyncThunk` that rejects with
  `getErrorMessage(...)`, so reducers always receive a string and toasts are dispatched from slice
  `extraReducers`.
- **Thin pages, reusable components.** Pages compose `Title`, `CartTotal`, skeletons and item cards;
  page-specific table/form markup stays in the page.
- **URL as the source of truth for filters.** `Collection` and `AllOrders` read filters from
  `useSearchParams` and write them back with `navigate(..., { replace: true })`.

## Project structure

```text
ecommerce-frontend-react/
├── src/
│   ├── main.tsx                    # Providers, router, toast container
│   ├── App.tsx                     # Session restore + route table + guards
│   ├── index.css                   # Tailwind layers and global styles
│   ├── setupTests.ts               # Vitest setup (jest-dom matchers, cleanup)
│   ├── types/index.ts              # Domain + Redux DTO types
│   ├── components/
│   │   ├── Navbar.tsx              # Desktop nav, cart badge, user menu, mobile drawer
│   │   ├── SearchBar.tsx           # Toggleable search, syncs URL + context
│   │   ├── Footer.tsx              # Newsletter + links
│   │   ├── Hero.tsx                # Landing hero
│   │   ├── LatestCollection.tsx    # 10 newest products (direct axios call)
│   │   ├── BestSeller.tsx          # Top sold products (direct axios call)
│   │   ├── RelatedProducts.tsx     # Same category/sub-category (direct axios call)
│   │   ├── ProductItem.tsx         # Card + admin edit/delete affordances
│   │   ├── CartTotal.tsx           # Subtotal, shipping, total
│   │   ├── Title.tsx               # Two-tone section heading
│   │   ├── Logo.tsx                # Brand mark + wordmark (header and footer)
│   │   ├── Loading.tsx             # Full-screen spinner
│   │   ├── LazyLoadingHome.tsx     # Inline spinner
│   │   ├── CartSkeleton.tsx, ProductSkeleton.tsx,
│   │   ├── ProductItemSkeleton.tsx, OrdersSkeleton.tsx
│   │   └── admin/
│   │       ├── AdminNavbar.tsx     # Admin header with user menu
│   │       ├── AdminSidebar.tsx    # Orders / Create / Products navigation
│   │       └── DeleteConfirmation.tsx
│   ├── context/
│   │   ├── Redux uiSlice + lib/shopConstants.ts.tsx         # Context + useRedux uiSlice + lib/shopConstants.ts hook
│   │   └── App (guest-cart sync) + Redux uiSlice.tsx# Provider, cart sync on login, getAmount()
│   ├── lib/
│   │   ├── api.ts                  # Shared Axios instance (baseURL `/api/v1`, withCredentials)
│   │   ├── apiError.ts             # getErrorMessage(error, fallback)
│   │   ├── cloudinary.ts           # Cloudinary delivery-transform URL builder
│   │   ├── moveToTop.ts            # Smooth scroll to top
│   │   ├── productSeo.ts           # Product JSON-LD + BreadcrumbList builders
│   │   ├── routeProtector.tsx      # AdminRoute, AuthRoute
│   │   ├── seo.ts                  # applySeo() DOM writer
│   │   └── seoContent.ts           # Static route metadata registry
│   ├── schemas/                    # Zod form schemas (imported via @/schemas)
│   │   ├── login.ts, register.ts, forgotPassword.ts, resetPassword.ts
│   │   ├── profile.ts, placeOrder.ts, createProduct.ts
│   │   └── index.ts                # re-exports every schema
│   ├── services/http/              # Typed API call modules used by pages and slices
│   │   ├── auth.ts                 # register, login, getUser, logout, updateUserProfile, forgot/resetPassword
│   │   ├── cart.ts                 # cart CRUD
│   │   ├── order.ts                # order create/verify/list/update
│   │   └── product.ts              # product CRUD + listing
│   ├── redux/
│   │   ├── store.ts                # configureStore + RootState/AppDispatch
│   │   ├── hooks.ts                # useAppDispatch, useAppSelector
│   │   └── slices/
│   │       ├── userSlice.ts
│   │       ├── productSlice.ts
│   │       ├── cartSlice.ts
│   │       └── orderSlice.ts
│   └── pages/
│       ├── Login.tsx, Register.tsx, ForgotPassword.tsx, ResetPassword.tsx
│       ├── user/
│       │   ├── Home.tsx, Collection.tsx, Product.tsx, Cart.tsx, PlaceOrder.tsx
│       │   ├── Orders.tsx, Success.tsx, Profile.tsx
│       │   ├── About.tsx, Contact.tsx, NotFound.tsx
│       │   └── layout/Layout.tsx
│       └── admin/
│           ├── AllOrders.tsx, AllProducts.tsx, CreateProduct.tsx
│           └── layout/AdminLayout.tsx
├── tests/                          # Vitest suites (components, lib, pages, redux, ssr)
├── docs/                           # Architecture, component catalogue, testing guide
├── public/                         # Static, cacheable assets
│   ├── favicon.svg, apple-touch-icon.png
│   ├── robots.txt, sitemap-static.xml, site.webmanifest
│   ├── brand/og-image.jpg          # 1200×630 social card
│   └── images/hero-wardrobe*.webp  # Preloaded responsive WebP LCP variants (9–32 KB) + .jpg fallback
├── index.html                      # SEO shell: meta, Open Graph, JSON-LD, no-JS fallback
├── vite.config.ts                  # Single Vite + Vitest config (build target and test env)
├── tailwind.config.js              # Content globs + custom animations
├── eslint.config.js                # Flat ESLint config
├── tsconfig.json                   # Strict TypeScript configuration
├── vercel.json                     # SSR/sitemap routing, SPA rewrite and cache headers
└── .env.example                    # VITE_API_URL / VITE_SITE_URL template
```

> The `docs/` directory contains [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) (data flow, guards,
> persistence), [`COMPONENTS.md`](docs/COMPONENTS.md) (page and component catalogue) and
> [`TESTING.md`](docs/TESTING.md) (Vitest strategy).

---

## Getting started

### Prerequisites

- **Node.js 20, 22 or 24** and pnpm (the suite is verified on Node 24; Node 26's experimental
  `localStorage` global shadows the jsdom implementation used by the cart tests).
- A running instance of the
  [backend API](https://github.com/faukirijatul/ecommerce-backend-express) (default
  `http://localhost:8500`).

### Installation

```bash
# in the repository root
pnpm install
```

### Configuration

```bash
cp .env.example .env
# VITE_API_URL=http://localhost:8500
```

### Development

```bash
pnpm run dev
# VITE ready - http://localhost:5173
```

Because authentication relies on cookies, the API must allow the frontend origin in `CLIENT_URL`
(CORS) and the Axios instances must keep `withCredentials: true` (already configured in every slice).

### Production build

```bash
pnpm run build     # client bundle → dist/, product SSR bundle → dist-ssr/
pnpm run preview   # serve dist/ locally
```

## Environment variables

Vite only exposes variables prefixed with `VITE_` to the browser bundle.

| Variable        | Required | Example                 | Description                                                                                                                   |
| --------------- | -------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`  | yes      | `http://localhost:8500` | Origin of the backend API. Slices append `/api/v1/<group>`; a few components call `${VITE_API_URL}/api/v1/products` directly. |
| `VITE_SITE_URL` | yes      | `http://localhost:5173` | Canonical storefront origin used for metadata.                                                                                |

`.env.example`:

```dotenv
VITE_API_URL=http://localhost:8500
VITE_SITE_URL=http://localhost:5173
```

> All API URLs are absolute, so the backend must include the frontend origin in `CLIENT_URL` and the
> production API must be reachable over HTTPS (production cookies are `secure` + `sameSite=none`).

---

## Available scripts

| Script                  | Command                                                      | Description                                         |
| ----------------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| `pnpm dev`              | `vite`                                                       | Start the dev server with HMR on port `5173`.       |
| `pnpm build`            | `pnpm lint && pnpm typecheck && vite build && vite build --ssr ...` | Lint, type-check, emit client and product SSR bundles. |
| `pnpm preview`          | `vite preview`                                               | Serve the built bundle locally.                     |
| `pnpm typecheck`        | `tsc -p tsconfig.json --noEmit`                              | Type-check without emitting.                        |
| `pnpm lint`             | `eslint . --max-warnings 0`                                  | Lint the repository (flat config, ignores `dist`).  |
| `pnpm lint:fix`         | `eslint . --fix`                                             | Lint and auto-fix.                                  |
| `pnpm format`           | `prettier --check src/`                                      | Check formatting.                                   |
| `pnpm format:fix`       | `prettier --write src/`                                      | Apply formatting.                                   |
| `pnpm test`             | `vitest run`                                                 | Run the test suite once.                            |
| `pnpm test:watch`       | `vitest`                                                     | Watch mode.                                         |
| `pnpm test:coverage`    | `vitest run --coverage`                                      | Run with the V8 coverage provider.                  |
| `pnpm test:ssr`         | `node --test tests/ssr.test.js`                              | SSR, metadata, sitemap and failure responses.      |

Recommended gate before a pull request:

```bash
pnpm typecheck && pnpm lint && pnpm test
```

---

## Routes

| Path                       | Page               | Guard        | Notes                                                           |
| -------------------------- | ------------------ | ------------ | --------------------------------------------------------------- |
| `/`                        | `Home`             | -            | Hero, latest collection, best sellers, policies                 |
| `/collection`              | `Collection`       | -            | Filters, sorting and pagination via query string                |
| `/product/:productId`      | `Product`          | -            | Gallery, size selection, quantity, add to cart                  |
| `/cart`                    | `Cart`             | -            | Works for guests (local cart) and signed-in users (server cart) |
| `/place-order`             | `PlaceOrder`       | -            | Delivery form; COD or Stripe                                    |
| `/success`                 | `Success`          | -            | Reads `orderId` + `session_id` and verifies the payment         |
| `/orders`                  | `Orders`           | -            | Customer order history (needs a session to return data)         |
| `/profile`                 | `Profile`          | -            | Renders a login prompt when signed out                          |
| `/login`                   | `Login`            | `AuthRoute`  | Redirects signed-in users away                                  |
| `/register`                | `Register`         | `AuthRoute`  | Password confirmation check                                     |
| `/forgot-password`         | `ForgotPassword`   | -            | Requests a reset link via email                                 |
| `/reset-password`          | `ResetPassword`    | -            | Consumes `?token=` and sets a new password                      |
| `/about`, `/contact`       | `About`, `Contact` | -            | Static content                                                  |
| `*`                        | `NotFound`         | -            | Fallback inside both layouts                                    |
| `/admin`                   | `AdminLayout`      | `AdminRoute` | Admin shell                                                     |
| `/admin/orders`            | `AllOrders`        | `AdminRoute` | Filters, sorting, pagination, inline status update              |
| `/admin/create`            | `CreateProduct`    | `AdminRoute` | Create a product                                                |
| `/admin/create/:productId` | `CreateProduct`    | `AdminRoute` | Same form; update flow not wired to the API                     |
| `/admin/products`          | `AllProducts`      | `AdminRoute` | Reuses the `Collection` grid with edit/delete actions           |
| `/admin/profile`           | `Profile`          | `AdminRoute` | Shared profile page                                             |
| `/admin/*`                 | `NotFound`         | `AdminRoute` | Fallback                                                        |

### Guard behaviour

`src/lib/routeProtector.tsx`

| Guard        | Condition              | Result                            |
| ------------ | ---------------------- | --------------------------------- |
| `AdminRoute` | `getUserLoading`       | Renders `<Loading />`             |
| `AdminRoute` | signed in as non-admin | `<Navigate to="/" />`             |
| `AdminRoute` | not signed in          | `<Navigate to="/" />`             |
| `AdminRoute` | signed in as admin     | Renders children                  |
| `AuthRoute`  | `getUserLoading`       | Renders `<Loading />`             |
| `AuthRoute`  | signed in as admin     | `<Navigate to="/admin/orders" />` |
| `AuthRoute`  | signed in as user      | `<Navigate to="/" />`             |
| `AuthRoute`  | signed out             | Renders children (login/register) |

Guards are client-side only; the API remains the authority for authorization.

## State management

### Store shape

```ts
// src/redux/store.ts
const store = configureStore({
  reducer: {
    user: userSlice, // session + profile requests
    product: productSlice, // catalog, single product, admin CRUD
    cart: cartSlice, // cart items (+ localStorage persistence)
    order: orderSlice, // checkout, history, admin order management
  },
});
```

### Slices at a glance

| Slice     | State highlights                                               | Thunks                                                                                                                          | Notes                                                                                                                                                                                                                            |
| --------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user`    | `user`, `isAuthenticated`, per-operation `*Loading` / `*Error` | `registerUser`, `loginUser`, `getUser`, `logoutUser`, `updateUser`                                                              | `isAuthenticated` starts `true` so the first `getUser()` call is attempted for returning visitors.                                                                                                                               |
| `product` | `products`, `product`, `totalPages`, CRUD flags                | `createProduct`, `getAllProducts`, `getProduct`, `deleteProduct`                                                                | `createProduct` builds `FormData` (including `sizes` as JSON). A successful create appends to `products`; delete filters by `_id`.                                                                                               |
| `cart`    | `items`, per-operation flags + errors                          | `addToCart`, `bulkAddToCart`, `getCart`, `updateCartItem`, `removeFromCart`                                                     | Hydrated from `localStorage.cartItems`. Has sync reducers `addToLocalCart`, `updateLocalCart`, `removeFromLocalCart`, `clearLocalCart`. Clears on `logoutUser.fulfilled`, `createOrder.fulfilled` and `verifyPayment.fulfilled`. |
| `order`   | `orders`, `userOrders`, `order`, `totalPages`, verify flags    | `createOrder` (COD), `createOrderStripe`, `verifyPayment`, `getUserOrders`, `getAllOrders`, `getOrderById`, `updateOrderStatus` | The Stripe thunk redirects with `window.location.replace(url)` on success. `updateOrderStatus` patches both `orders` and `userOrders`.                                                                                           |

Typed hooks live in `src/redux/hooks.ts`:

```ts
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

### Shop context

`Redux uiSlice + lib/shopConstants.ts` (`src/redux/slices/uiSlice.ts + lib/shopConstants.ts`) exposes:

| Value                         | Type              | Source                                                       |
| ----------------------------- | ----------------- | ------------------------------------------------------------ |
| `currency`                    | `string`          | Constant `"Rp."`                                             |
| `deliveryFee`                 | `number`          | Constant `10000`                                             |
| `search`, `setSearch`         | `string`, setter  | Local state, synced with the URL by `SearchBar`/`Collection` |
| `showSearch`, `setShowSearch` | `boolean`, setter | Navbar toggle                                                |
| `cartData`                    | `CartItem[]`      | `state.cart.items`                                           |
| `getAmount()`                 | `() => number`    | `Σ price × quantity` over `cartData`                         |

`useAppSelector / CURRENCY / DELIVERY_FEE` throws when used outside `App (guest-cart sync) + Redux uiSlice`, which makes a missing provider
loud during development.

### Session restore and cart sync

```text
App mounts
  └── dispatch(getUser())
        ├── 200 → user + isAuthenticated in the store
        └── 401/403 → user stays null (guest)

App (guest-cart sync) + Redux uiSlice (reacts to `user` changes)
  ├── if no user → stop
  ├── read localStorage["cartItems"]
  │     └── if non-empty → dispatch(bulkAddToCart(...)) → remove localStorage key
  └── dispatch(getCart())
```

## Cart and checkout flows

### Guest versus signed-in cart

| Action                          | Guest                                                   | Signed-in                                          |
| ------------------------------- | ------------------------------------------------------- | -------------------------------------------------- |
| Add (`Product` page)            | `addToLocalCart` → `localStorage`                       | `addToCart` thunk → `POST /cart/add`               |
| Increase/decrease (`Cart` page) | `updateLocalCart`                                       | `updateCartItem` → `PUT /cart/update`              |
| Remove (`Cart` page)            | `removeFromLocalCart`                                   | `removeFromCart` → `DELETE /cart/remove/:id/:size` |
| After login                     | `bulkAddToCart` merges `localStorage`, then `getCart()` | -                                                  |
| After logout / order placement  | Cart slice emptied by `extraReducers`                   | Same                                               |

Totals always come from `getAmount()` in the context, so both modes render identically:
`subtotal = Σ price × quantity`, `shipping = 10000`, `total = subtotal + shipping`.

### Checkout

```text
PlaceOrder
  deliveryData (required: fullName, email, street, city, state, country, phone;
                optional: zipCode)
  method ∈ { "online" (default), "cod" }
        │
        ├── method === "cod"  → dispatch(createOrder)
        │        └── fulfilled → navigate("/orders")
        │
        └── method === "online" → dispatch(createOrderStripe)
                 └── fulfilled → window.location.replace(stripeCheckoutUrl)
                                   → Stripe hosted page
                                   → /success?orderId=...&session_id=...
                                        └── verifyPayment({ orderId, session_id })
                                             ├── success → green check + "View Orders"
                                             └── error   → red cross + "Back to Cart"
```

The success page handles three visual states: verifying (double spinner), verified (animated check
with `animate-check` / `animate-pulse-ring`) and failed (animated cross with a link back to the cart).

---

## API integration and error handling

Each slice creates its own Axios instance at module scope:

```ts
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1/cart`,
  withCredentials: true, // sends the token/refreshToken cookies
});
```

| Slice          | Base path          |
| -------------- | ------------------ |
| `userSlice`    | `/api/v1/users`    |
| `productSlice` | `/api/v1/products` |
| `cartSlice`    | `/api/v1/cart`     |
| `orderSlice`   | `/api/v1/order`    |

`LatestCollection`, `BestSeller` and `RelatedProducts` call
`${import.meta.env.VITE_API_URL}/api/v1/products` with plain `axios.get` because they are
read-only, self-contained widgets.

### Error normalisation

```ts
// src/lib/apiError.ts
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message; // backend envelope message wins
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};
```

Every thunk rejects with a **string**, so reducers store `string | null` errors and can call
`toast.error(...)` directly. This keeps the backend's human-readable messages (`"Not enough quantity
available"`) in front of the user instead of generic Axios text.

### Feedback patterns

| Pattern                  | Where                                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toast on success         | `loginUser.fulfilled`, `registerUser.fulfilled`, `createProduct.fulfilled`, `createOrder.fulfilled`, `verifyPayment.fulfilled`, `updateOrderStatus.fulfilled` |
| Toast on failure         | Every `*.rejected` reducer                                                                                                                                    |
| Inline error text        | `Profile` renders `updateUserError`                                                                                                                           |
| Inline validation toasts | `Product` (select a size, not enough stock), `Register` (password mismatch)                                                                                   |
| Skeletons                | `ProductItemSkeleton`, `ProductSkeleton`, `CartSkeleton`, `OrdersSkeleton`                                                                                    |
| Empty states             | `Cart` ("Your cart is empty"), `Orders` ("No Orders Found"), `AllOrders` ("No orders match your current filters")                                             |

---

## Styling and UI conventions

- **Tailwind utility classes only** - no CSS modules, no styled-components. `src/index.css` holds the
  `@tailwind` layers plus a few global rules (for example `.no-spinner`).
- **Responsive breakpoints** - mobile-first: single column, then `sm:`/`md:`/`lg:` grid expansions.
  The navbar collapses into a full-width drawer below `sm`.
- **Custom animations** in `tailwind.config.js`: `fadeIn`, `check`, `xmark`, `pulseRing` (used by the
  Stripe verification screen).
- **Currency formatting** - amounts are rendered with `value.toLocaleString("id-ID")` and the `Rp.`
  prefix from the context.
- **Icons** come from `react-icons` - no icon assets are bundled.
- **Accessibility basics** - inputs are paired with `<label>`s in `Collection`, images carry `alt`
  text, and interactive elements are real `<button>`/`<Link>` elements.

## SEO and performance

Product pages are server-rendered on Vercel and hydrated by React. Other pages remain client-rendered;
the build generates route-specific HTML metadata for the four static public pages.

### Metadata pipeline

| Layer          | File                                                     | Responsibility                                                                                                                               |
| -------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Static shell   | `index.html`                                             | Title, description, keywords, canonical, Open Graph, Twitter card, `Organization` / `WebSite` / `OnlineStore` JSON-LD, `<noscript>` fallback |
| Product SSR    | `api/product.js`, `src/entry-server.tsx`                 | Fetches public product data and renders product content, metadata and JSON-LD before hydration                                               |
| Route registry | `src/lib/seoContent.ts`, `src/components/layout/SeoManager.tsx` | Shared static-page metadata plus dynamic metadata for filters, search and products                                                           |
| DOM writer     | `src/lib/seo.ts`                                         | `applySeo()` upserts title, description, `robots`, canonical, OG/Twitter tags and an optional JSON-LD block                                  |

Behaviour worth knowing:

- **Tags are reused, never duplicated.** `applySeo()` looks up an existing tag by `id` _or_ by its
  identifying attribute before creating one, so the static `index.html` tags are updated in place.
- **Product pages emit rich results.** A loaded product produces `Product` + `BreadcrumbList` JSON-LD
  with `priceCurrency: "IDR"` and `InStock`/`OutOfStock` derived from `sizes[].quantity`.
- **Private routes are `noindex`.** Vercel sends an `X-Robots-Tag` header for `/cart`, `/orders`, `/place-order`, `/success`, `/profile`,
  `/login`, `/register` and `/admin/*` are excluded; unknown paths render as `noindex` 404 copy.
- **Search result pages are `noindex`.** They duplicate the catalogue; filter pages canonicalise to
  their parameterised URL.
- **Canonicals are absolute.** `VITE_SITE_URL` (defaults to `https://rupaka.fauki.com`) prefixes every
  canonical and `og:url`. The static tags in `index.html` use the `__SITE_URL__` placeholder, which the
  `rupaka-site-url` Vite plugin replaces at build/dev time, so a domain change only needs a new env
  value.

### Crawl infrastructure

| File                        | Purpose                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `public/robots.txt`         | Allows crawling so crawlers can see noindex directives, and references the sitemap |
| `/sitemap.xml`              | Sitemap index generated by `api/sitemap.js`, including paginated product sitemaps  |
| `public/sitemap-static.xml` | `/`, `/collection`, `/about` and `/contact`                                        |
| `public/site.webmanifest`   | Install metadata, `theme_color` `#2563eb`, SVG + PNG icons                         |
| `public/brand/og-image.jpg` | 1200×630 social card used by `og:image` and `twitter:image`                        |

### Loading performance

| Change                                                                                           | Effect                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero served as responsive WebP variants (`480/800/1045` px) via `<picture>` + JPEG fallback      | 523 KB PNG → **9 KB (480w) / 21 KB (800w) / 32 KB (1045w)**, preloaded via `imagesrcset` and `fetchpriority="high"` |
| Route-level `React.lazy` + `Suspense` in `App.tsx`                                               | Admin, cart, checkout and product screens ship as 2–8 KB chunks; the initial bundle only carries the landing page                                          |
| Global auth gate removed from `App.tsx`                                                          | The shell renders on the first paint; `<AdminRoute>` / `<AuthRoute>` still gate their own subtrees while `getUser` resolves                                |
| Cloudinary `f_auto,q_auto,c_limit,w_*` via `src/lib/cloudinary.ts`                               | Product grids request AVIF/WebP at display size instead of full-resolution JPEGs                                                                           |
| `loading="lazy"`, `decoding="async"`, explicit `width`/`height`, `aspect-square`                 | Zero cumulative layout shift (measured CLS 0) and off-screen images deferred                                                                               |
| Dynamic `preconnect` to `VITE_API_URL` in `main.tsx` + static preconnect to `res.cloudinary.com` | Removes DNS/TLS cost from the first product request                                                                                                        |
| Vercel `Cache-Control: immutable` for `/assets`, `/images`, `/brand`                             | Repeat visits re-use hashed chunks from disk cache                                                                                                         |
| `vite.config.ts` targets `es2020`                                                                | Smaller output, no legacy transpilation for evergreen browsers                                                                                             |

Measured on a local production build with Lighthouse 13 (mobile emulation, headless Chrome):

| Page          | Performance | Accessibility | Best practices | SEO |
| ------------- | ----------- | ------------- | -------------- | --- |
| `/`           | 100         | 100           | 100            | 100 |
| `/collection` | 97          | 100           | 100            | 100 |

| Metric (landing page)    | Value   |
| ------------------------ | ------- |
| First Contentful Paint   | 0.8 s   |
| Largest Contentful Paint | 1.7 s   |
| Cumulative Layout Shift  | 0       |
| Total blocking time      | 0 ms    |
| Total page weight        | 226 KiB |

> Local numbers are indicative only; verify with PageSpeed Insights against the deployed URL, where
> the CDN also applies Brotli compression.

---

## Testing

|           |                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| Runner    | Vitest 3 (`environment: "jsdom"`, explicit imports from `vitest`)                                                      |
| Utilities | `@testing-library/react`, `@testing-library/jest-dom`, `user-event`                                                    |
| Setup     | `src/setupTests.ts` registers jest-dom matchers and cleans the DOM + `localStorage` after each test                    |
| Location  | `tests/` — controllers, services, middleware, utils, cors, helpers, setupEnv |
| Config    | `vite.config.ts` → Vitest config (`test: { environment: "jsdom", setupFiles: ["./src/setupTests.ts"], css: false, clearMocks: true }`, includes `tests/**/*.{test,spec}.{ts,tsx}` ) |

Overall coverage is low because most pages are untested;
the covered modules (cart slice, error helper, `Title`, `CartTotal`, guards, SEO helpers,
Cloudinary helper, `LatestCollection` states) are at 75–100%. New suites added:
- `tests/pages/ForgotPassword.test.tsx`, `ResetPassword.test.tsx`
- `tests/redux/slices/{cart,order,product,user}Slice.test.ts`
- `tests/services/user.services.forgot/reset.test.ts`
- `tests/cors.test.ts`, `tests/ssr.test.js`

See [`docs/TESTING.md`](docs/TESTING.md) for patterns and templates.

```bash
pnpm test               # run once
pnpm run build && pnpm run test:ssr  # SSR, metadata, sitemap and failure responses
pnpm run test:watch     # watch mode
pnpm run test:coverage  # coverage table
```

| Suite                                      | Covers                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `tests/lib/apiError.test.ts`               | API message preference, Axios fallback, plain `Error`, unknown values                                              |
| `tests/components/Title.test.tsx`          | Both text parts render, merged heading `textContent`                                                               |
| `tests/components/CartTotal.test.tsx`      | Subtotal/shipping/total maths, zero-cart default, currency prefix                                                  |
| `tests/components/Logo.test.tsx`           | Renders brand mark + wordmark (header and footer)                                                                  |
| `tests/components/LatestCollection.test.tsx`| Missing `products` payload, failed request and populated grid - regression guard for `undefined.map` crash      |
| `tests/redux/slices/cartSlice.test.ts`     | Local reducers, `localStorage` persistence, thunk lifecycle, cart clearing on logout/order                         |
| `tests/redux/slices/orderSlice.test.ts`    | Order state reducers and thunk lifecycle                                                                           |
| `tests/redux/slices/productSlice.test.ts`  | Product catalog state reducers and thunk lifecycle                                                                 |
| `tests/redux/slices/userSlice.test.ts`     | Session + profile request lifecycle                                                                                |
| `tests/lib/routeProtector.test.tsx`        | `AdminRoute` / `AuthRoute` loading, redirects and children rendering                                               |
| `tests/lib/seo.test.ts`                    | Canonical URL building, truncation, meta/OG/robots updates, JSON-LD insert and removal                             |
| `tests/lib/cloudinary.test.ts`             | Delivery-transformation rewriting and pass-through for non-Cloudinary URLs                                         |
| `tests/pages/ForgotPassword.test.tsx`      | Submit error/success flow, missing token guard                                                                     |
| `tests/pages/ResetPassword.test.tsx`       | Token guard, password + confirm password validation                                                                |

See [`docs/TESTING.md`](docs/TESTING.md) for patterns and templates.

---

## Build and deployment

```bash
pnpm run build      # build client and server bundles
pnpm run preview    # preview the static SPA (does not run Vercel functions)
```

`vercel.json` routes product pages and sitemap requests to Node functions, serves route-specific
metadata for static pages, falls back to the SPA elsewhere, and sends noindex headers for private
pages. Product HTML is public and anonymous; session and local-cart state are restored after hydration.
SSR product responses are cached for 60 seconds at the CDN, with up to 300 seconds of stale content;
the sitemap uses 300 and 600 seconds respectively. Missing products return 404; API failures return
503 without caching. `pnpm run dev` and `pnpm run preview` do not execute the Vercel functions.

Deployment checklist:

1. Use `VITE_API_URL=https://rupaka-api.fauki.com` and `VITE_SITE_URL=https://rupaka.fauki.com`
   for production builds. `.env.production` supplies these defaults; hosting environment variables
   and `.env.local` take precedence, so remove or override stale values and rebuild. Set the same
   values as runtime environment variables for the Vercel functions. `vercel-build` builds both
   bundles so the function can include the server bundle and matching HTML template.
2. Configure the API's `CLIENT_URL` and `ORIGIN` as `https://rupaka.fauki.com` in the hosting dashboard.
3. Assign the respective custom domains to the frontend and backend deployments.
4. Serve over HTTPS; production cookies are `secure` and `sameSite=none`.
5. After deployment, verify a product page's HTML and metadata, a nonexistent product's 404, and
   `/sitemap.xml` and its product pages; then submit the sitemap in Google Search Console.
6. Re-run PageSpeed Insights on the deployed URL; CDN Brotli will beat the local Lighthouse numbers.

---

## Known limitations

- **Non-product pages remain client-rendered.** Their initial metadata is available, but page content
  still requires JavaScript. Product SSR and dynamic sitemaps require Vercel Functions and API access.
- **Product editing is not implemented end-to-end.** `/admin/create/:productId` renders the
  "UPDATE PRODUCT" heading but still dispatches `createProduct`, so it creates a duplicate instead of
  updating.
- **`AllProducts` reuses the public `Collection` page.** The admin product list therefore shows the
  customer-facing filters and pagination, with edit/delete actions layered onto each card.
- **Three widgets bypass Redux.** `LatestCollection`, `BestSeller` and `RelatedProducts` call Axios
  directly, so they refetch on every mount and do not share the `product` slice cache.
- **No client-side guard for `/orders`, `/place-order` or `/success`.** They rely on API responses; a
  signed-out visitor sees empty states rather than a redirect to `/login`.
- **Admin guard is UX-only.** It reads `state.user.role`, populated from `/users/me`; the API remains
  the authority.
- **`CartTotal` uses provider constants.** Currency and delivery fee come from
  `App (guest-cart sync) + Redux uiSlice`, so changing them requires a code change.
- **No global Axios interceptor.** A `403` from an expired session surfaces as a toast rather than an
  automatic redirect to `/login`.
- **ESLint config targets `**/*.{js,jsx}` only**, so `.ts`/`.tsx` files are effectively unlinted;
  `pnpm run typecheck` is the main static gate for TypeScript sources.

---

## Documentation index

| Document                                                                                                 | Contents                                                                            |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)                                                           | Bootstrapping, routing, state architecture, data flows, persistence, error strategy |
| [`docs/COMPONENTS.md`](docs/COMPONENTS.md)                                                               | Page and component catalogue with props, data sources and behaviours                |
| [`docs/TESTING.md`](docs/TESTING.md)                                                                     | Vitest configuration, mocking patterns, existing suites, how to add tests           |
| [Backend repository](https://github.com/faukirijatul/ecommerce-backend-express)                          | Express API repository: setup, configuration and deployment notes                   |
| [Backend API reference](https://github.com/faukirijatul/ecommerce-backend-express/blob/main/docs/API.md) | Endpoint reference for the API this app consumes                                    |

---

## License

Private project (`"private": true`) - provided for learning and portfolio purposes.
