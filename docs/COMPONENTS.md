# Component & Page Catalogue

Reference for every screen and reusable component in the storefront: where it lives, what it renders,
which slice/context it uses, and which API calls it triggers.

- [Layout and navigation](#layout-and-navigation)
- [Shared UI components](#shared-ui-components)
- [Home sections](#home-sections)
- [Customer pages](#customer-pages)
- [Admin pages](#admin-pages)
- [Loading and skeleton components](#loading-and-skeleton-components)
- [Guards and providers](#guards-and-providers)

---

## Layout and navigation

### `layouts/Layout.tsx`

Customer shell rendered for every route under `/`.

```tsx
<div className="px-4 sm:px-[5vm] md:px-[7vw] lg:px-[9vw]">
  <Navbar />
  <SearchBar />
  <Outlet />
  <Footer />
</div>
```

- Uses `<Outlet />` from React Router 7 to render the matched child route.
- Applies responsive horizontal padding once, so pages do not repeat it.

### `layouts/AdminLayout.tsx`

Admin shell rendered inside `AdminRoute`.

- `AdminNavbar` on top, `<hr />`, then a flex row of `AdminSidebar` (15% width, full-height border)
  and the `Outlet` area with responsive margins.
- Background `bg-gray-50` to visually separate the console from the storefront.

### `components/layout/Navbar.tsx`

| Aspect     | Detail                                                                                                                                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand      | `/` link renders `<Logo />` (mark + wordmark) at `h-9 w-9` / `text-2xl`, scaling to `h-10 w-10` / `text-3xl` from `md`                                                                                                              |
| Data       | `user`, `logoutLoading` from `state.user`; `cartData`, `setSearch`, `setShowSearch`, `showSearch` from `useAppSelector / CURRENCY / DELIVERY_FEE`                                                                                                           |
| Behaviour  | Active-link styling via `NavLink`; search icon toggles the `SearchBar` and clears the query; cart badge shows `Σ quantity`; user menu offers Profile + (Admin Panel ‖ Orders) + Logout; mobile hamburger opens a full-screen drawer |
| Navigation | Login link carries `?redirect=<current path>` so `Login` can return the user to where they were                                                                                                                                     |
| Logout     | `dispatch(logoutUser())`                                                                                                                                                                                                            |

### `components/layout/SearchBar.tsx`

| Aspect     | Detail                                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data       | `showSearch`, `search`, `setSearch` from context; `location.search`                                                                                            |
| Behaviour  | Hidden when `showSearch` is false. Keeps a local input value, syncs from the URL when it changes, submits on Enter or the search icon, clears on the ✕ button. |
| Navigation | From any other page → `/collection?search=<encoded>`. On `/collection` → replaces the `search` param in place.                                                 |

### `components/layout/Footer.tsx`

Static footer with three columns and a copyright bar:

| Column         | Content                                                                       |
| -------------- | ----------------------------------------------------------------------------- |
| Brand          | `<Logo />` (mark + wordmark, `h-8 w-8` / `text-2xl`) + short shop description |
| `COMPANY`      | Home, Collection, About, Contact                                              |
| `GET IN TOUCH` | WhatsApp link (`+6281818913201`) and `mailto:faukirijatul42@gmail.com`        |

Every internal link calls `moveToTop()` before navigating, and the bar renders
`© {currentYear}. Rupaka - All rights reserved`.

---

## Shared UI components

| Component            | Props                                                            | Renders                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Used by                                                                                 |
| -------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `Logo`               | `className`, `markClassName`, `textClassName` (all optional)     | Brand lockup: the blue gradient "R" mark (same artwork as `public/favicon.svg`) + the "Rupaka" wordmark. The SVG mark is `aria-hidden`, so the visible wordmark is the accessible name. Gradient ids come from `useId()`, keeping them unique when the logo appears twice on a page                                                                                                                                                                                                                                                                                                                        | Navbar, Footer, AdminNavbar                                                             |
| `Title`              | `text1: string`, `text2: string`                                 | Two-tone inline `<h2>` heading with a divider rule; `text1` in grey, `text2` bold grey-800                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Collection, Cart, Orders, Profile, PlaceOrder, CreateProduct, AllOrders, About, Contact |
| `SeoManager`         | - (reads `useLocation()` and `state.product.product`)            | Renders nothing; writes title, description, `robots`, canonical, Open Graph and JSON-LD through `applySeo()` on every route change                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `Layout`, `AdminLayout`                                                                 |
| `CartTotal`          | - (reads `useAppSelector / CURRENCY / DELIVERY_FEE`)                                     | "CART TOTALS" panel: subtotal, shipping fee, total, formatted with `toLocaleString("id")`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Cart, PlaceOrder                                                                        |
| `ProductItem`        | `productId`, `image`, `name`, `price`, `sold`                    | Product card: Cloudinary-optimised lazy image (500×500 transform, `aspect-square`), name (2-line clamp), price, sold counter. Missing images fall back to an "Image coming soon" tile. When `user.role === "admin"` it adds **Edit** (→ `/admin/create/:id`) and **Delete** (opens `DeleteConfirmation`). Uses a wrapper `div` with `aspect-square` to ensure thumbnails stay square regardless of image load state. The selected (active) thumbnail gets a solid `border-2 border-gray-700`. The thumbnail grid adapts per page: 5 columns on `LatestCollection`/`BestSeller`, 4 columns on `Collection`. | Collection, LatestCollection, BestSeller, RelatedProducts                               |
| `DeleteConfirmation` | `productId`, `productName`, `onConfirm`, `onCancel`, `isLoading` | Fixed overlay modal: "Confirm Deletion", product name, cancel and destructive confirm buttons (`Deleting...` while loading)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `ProductItem`                                                                           |
| `moveToTop()` (lib)  | -                                                                | `window.scrollTo({ top: 0, behavior: "smooth" })`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Navbar links, ProductItem navigation, Orders/AllOrders detail links, Footer             |

`ProductItem` stops propagation on the admin buttons so clicking Edit/Delete does not also navigate to
the product page.

---

## Home sections

`pages/user/Home.tsx` composes four presentational sections:

### `Hero`

- Split layout: marketing copy with the blue `<h1>` "Elevate Your Wardrobe" and the preloaded
  responsive WebP variants of `public/images/hero-wardrobe` (`480/800/1045` px inside `<picture>`,
  JPEG fallback, `fetchpriority="high"`, explicit dimensions).
- Primary button → `/collection`; secondary "Trending Now" → `/collection?sortBy=sold`.

### `LatestCollection`

- Fetches `GET ${VITE_API_URL}/api/v1/products?limit=10` directly with Axios (no Redux).
- Local `loading` state → renders `ProductItemSkeleton`.
- **Never throws on bad payloads:** the response is normalised with
  `Array.isArray(response.data?.products) ? … : []`, and a rejected request resets the list to `[]` in
  the `finally` block, so an empty or failed API renders the "No products available" state instead of
  crashing on `undefined.map` (covered by `LatestCollection.test.tsx`).
- "View All Collection" action → `/collection`.

### `BestSeller`

- Same pattern with `sortBy=sold&sortOrder=desc&limit=10` and the same defensive normalisation.
- Section title "BEST SELLERS"; the action navigates to `/collection?sortBy=sold`.

### `OurPolicy`

- Three static trust badges with icons: Easy Exchange Policy, 7 Days Return Policy, Best Customer
  Support.

## Customer pages

### `Collection` - `/collection`

| Aspect      | Detail                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| State       | `products`, `totalPages`, `getAllProductsLoading` from `state.product`                                                   |
| Local state | `filters` (search, category[], subCategory[], sortBy, sortOrder, page, limit), `showFilter` (mobile), `filteredProducts` |
| API         | `dispatch(getAllProducts(filters))` on every filter change                                                               |
| Filters     | Categories `Men / Women / Kids`; types `Topwear / Bottomwear / Dresses / Accessories` (multi-select checkboxes)          |
| Sorting     | Default (`createdAt desc`), name A–Z / Z–A, price low→high / high→low, sold low→high / high→low, latest, oldest          |
| Pagination  | Previous / page-number / Next buttons driven by `totalPages`; page size defaults to 40                                   |
| URL sync    | `updateUrlQuery()` writes non-default values with `navigate(..., { replace: true })`                                     |
| Loading     | `ProductItemSkeleton`                                                                                                    |
| Note        | Also rendered by the admin `AllProducts` page                                                                            |

### `Product` - `/product/:productId`

| Aspect      | Detail                                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| State       | `product`, `getProductLoading` from `state.product`; `user` from `state.user`; `currency` from context                                                 |
| API         | `dispatch(getProduct(productId))`, then selects the first image                                                                                        |
| UI          | Main image + thumbnail strip, name, formatted price, size buttons with stock counts, quantity stepper clamped to stock, description, `RelatedProducts` |
| Guard rails | A size must be selected before changing quantity or adding; quantities above stock raise "Not enough stock"; "Out of Stock" blocks adding              |
| Add to cart | Signed in → `addToCart({ productId, size, quantity })`; guest → `addToLocalCart({ product, size, quantity })`; both toast on success                   |
| Loading     | `ProductSkeleton`                                                                                                                                      |

### `Cart` - `/cart`

| Aspect      | Detail                                                                                             |
| ----------- | -------------------------------------------------------------------------------------------------- |
| State       | `cartData`, `currency` from context; `user` from `state.user`; `getCartLoading` from `state.cart`  |
| Rows        | Image, name, unit price, size chip, quantity stepper (read-only input), line total, delete icon    |
| Mutations   | Signed in → `updateCartItem` / `removeFromCart`; guest → `updateLocalCart` / `removeFromLocalCart` |
| Footer      | `CartTotal` + "Checkout" → `/place-order`                                                          |
| Empty state | "Your cart is empty" + "Continue Shopping" → `/collection`                                         |
| Loading     | `CartSkeleton`                                                                                     |

### `PlaceOrder` - `/place-order`

| Aspect  | Detail                                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| State   | `createOrderLoading` from `state.order`; `cartData`, `amount` from Redux; `sessionStorage` draft (`rupaka_checkout_draft`)           |
| Form    | Labeled inputs: full name, email, destination autocomplete (RajaOngkir V2), street, city, province/state, zip code, country, phone     |
| Totals  | `amount = selectCartAmount`, `deliveryFee = selectedRate.cost`, `totalAmount = amount + deliveryFee`                                 |
| Payment | Selection cards, default `"online"` (unauthenticated submit saves draft and redirects to `/login?redirect=/place-order`)             |
| COD     | `dispatch(createOrder(data))` → on `fulfilled` clears draft & `navigate("/orders")`                                                  |
| Online  | `dispatch(createOrderStripe(data))`; backend returns Midtrans Snap `redirect_url` for full-page redirect                             |
| Submit  | Disabled while `createOrderLoading`, loading cart/rates, or before a courier rate is selected                                        |

### `Success` - `/success`

| Aspect | Detail                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------ |
| Input  | `orderId` (or Midtrans `order_id`) from `useSearchParams()`                                                              |
| Effect | Calls `checkPaymentStatus(orderId)` (`GET /api/v1/orders/:orderId/payment-status`) on mount                              |
| States | Loading, Paid (clears cart + confirmation), Pending (VA/QRIS/e-wallet with Refresh Status button), Failed / Expired      |

### `Orders` - `/orders`

| Aspect      | Detail                                                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| State       | `userOrders`, `getUserOrdersLoading` from `state.order`                                                                                                                               |
| API         | `dispatch(getUserOrders())` on mount                                                                                                                                                  |
| Row data    | Short order id (last 8 chars), placed/updated dates via `date-fns`, status dot colour (green Delivered, blue Shipped, red Cancelled, yellow otherwise), payment method + paid/pending |
| Detail      | Shipping address, subtotal/shipping/total, item thumbnails, "Details" → `/product/:id` with `moveToTop()`                                                                             |
| Empty state | "No Orders Found" + "Start Shopping" → `/collection`                                                                                                                                  |
| Loading     | `OrdersSkeleton`                                                                                                                                                                      |

### `Profile` - `/profile` and `/admin/profile`

| Aspect     | Detail                                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| State      | `user`, `isAuthenticated`, `getUserLoading`, `updateUserLoading`, `updateUserError`                                                                   |
| Effect     | Fetches the profile when authenticated but `user` is missing                                                                                          |
| View mode  | Read-only name, email, role (capitalised), joined/updated timestamps                                                                                  |
| Edit mode  | Name, email, optional new password; diffs against the current user before dispatching `updateUser`; "No changes to update" toast when nothing changed |
| Signed out | Renders a "Please Login" panel                                                                                                                        |

### `About` / `Contact`

Static marketing pages composed of `Title` and an external Unsplash image plus copy; `Contact` also
lists store address, phone and email details. No state or API calls.

### `NotFound`

Minimal `NotFound` text; registered as the `*` route in both layouts.

---

## Admin pages

### `AllOrders` - `/admin/orders`

| Aspect      | Detail                                                                                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| State       | `orders`, `totalPages`, `getOrdersLoading`, `updateOrderLoading` from `state.order`                                                                              |
| API         | `getAllOrders({ page, limit: 10, status, paymentMethod, sortBy, sortOrder })`; `updateOrderStatus({ orderId, status })`                                          |
| Filters     | Status (7 values), payment method (`cod` / `online`), sort by (`createdAt` / `totalAmount` / `status`), sort order (`desc` / `asc`)                              |
| URL sync    | Filters and page are written to `useSearchParams`, so the table state is shareable                                                                               |
| Rows        | Order id suffix, dates, inline status `<select>` (updates immediately), payment label, shipping address, subtotal/shipping/total, item list with "Details" links |
| Pagination  | Previous / "Page X of Y" / Next, driven by `totalPages`                                                                                                          |
| Empty state | "No Orders Found" + "No orders match your current filters."                                                                                                      |
| Loading     | `OrdersSkeleton`                                                                                                                                                 |

> Indonesian comments (`// State untuk filter…`) are original author comments and intentionally left
> untouched.

### `CreateProduct` - `/admin/create` and `/admin/create/:productId`

| Aspect     | Detail                                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| State      | `createProductLoading` from `state.product`; `productId` from `useParams()`                                                              |
| Images     | File picker (max 5, `accept="image/*"`), thumbnail previews via `URL.createObjectURL`, per-image remove button, drag-and-drop reordering |
| Fields     | Name, description, price, category (`Men`/`Women`/`Kids`), dependent sub-category list, size toggles with editable quantity              |
| Validation | Native `required` plus a disabled submit until images, name, description, price, category and sub-category are present                   |
| Submit     | `dispatch(createProduct({ ...formData, images }))`; on `fulfilled` the form and images reset                                             |
| Limitation | Despite the "UPDATE PRODUCT" heading, the same create thunk is dispatched for `/admin/create/:productId`                                 |

### `AllProducts` - `/admin/products`

Thin wrapper that renders the customer `Collection` component. Because `ProductItem` inspects
`user.role`, the admin sees Edit/Delete actions under every card.

---

## Loading and skeleton components

| Component             | Shape                                                                                                                                                                                    | Used when                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `Loading`             | Full-screen centred spinner (`ImSpinner`, `animate-spin`) on `bg-gray-100`                                                                                                               | `App` while `getUserLoading`; `AdminRoute`/`AuthRoute` while the session resolves |
| `LazyLoadingHome`     | Small inline spinner with "Loading..." label                                                                                                                                             | Available for section-level loading (not currently mounted)                       |
| `ProductItemSkeleton` | 5-card grid with pulsing image/name/price blocks (5 columns, `lg:grid-cols-5 gap-4 gap-y-6`) on `LatestCollection`/`BestSeller`; 4-column grid (`lg:grid-cols-4 gap-5`) on `Collection`. | Collection, LatestCollection, BestSeller                                          |
| `ProductSkeleton`     | Detail layout: large image block, 5 thumbnails, title/price/size blocks                                                                                                                  | `Product` page                                                                    |
| `CartSkeleton`        | 3 pulsing cart rows with image, name and quantity blocks                                                                                                                                 | `Cart` page                                                                       |
| `OrdersSkeleton`      | 2 pulsing order cards with header and item blocks                                                                                                                                        | `Orders` and `AllOrders`                                                          |

All skeletons use Tailwind's `animate-pulse` and mirror the real layout's spacing to minimise layout
shift.

---

## Guards and providers

| Module                            | Export                          | Responsibility                                                                                                                                      |
| --------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/routeProtector.tsx`          | `AdminRoute`, `AuthRoute`       | Client-side route gating based on `state.user` (see [ARCHITECTURE.md](ARCHITECTURE.md#routing))                                                     |
| `redux/slices/uiSlice.ts + lib/shopConstants.ts`         | `Redux uiSlice + lib/shopConstants.ts`, `useRedux uiSlice + lib/shopConstants.ts` | Typed context object; throws when consumed outside the provider                                                                                     |
| `context/App (guest-cart sync) + Redux uiSlice.tsx` | `App (guest-cart sync) + Redux uiSlice`           | Supplies `currency`, `deliveryFee`, `search`, `showSearch`, `cartData`, `getAmount`; merges the guest cart after login and hydrates the server cart |

---

## Quick reference: where to change what

| Task                                       | File(s)                                                                                       |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Add a storefront route                     | `src/App.tsx`                                                                                 |
| Add an admin route                         | `src/App.tsx` (inside the `/admin` `AdminRoute` branch)                                       |
| Change the delivery fee or currency        | `src/context/App (guest-cart sync) + Redux uiSlice.tsx`                                                         |
| Change page size / sort options            | `src/pages/user/Collection.tsx`, `src/pages/admin/AllOrders.tsx`                              |
| Add a product field to the admin form      | `src/pages/admin/CreateProduct.tsx`, `src/types/index.ts`, `src/redux/slices/productSlice.ts` |
| Add an API call                            | `src/redux/slices/*.ts`                                                                       |
| Adjust order status colours                | `src/pages/user/Orders.tsx`, `src/pages/admin/AllOrders.tsx`                                  |
| Change the brand logo mark (header/footer) | `src/components/ui/Logo.tsx` (keep the artwork in sync with `public/favicon.svg`)                |
| Change toast behaviour                     | `src/main.tsx` (`ToastContainer` props)                                                       |
