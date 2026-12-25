# Architecture

How the Rupaka storefront is bootstrapped, how state is split between Redux and Context, and how
each user journey moves data between the UI and the API.

- [Bootstrapping](#bootstrapping)
- [Routing](#routing)
- [State architecture](#state-architecture)
- [Data flows](#data-flows)
- [Persistence](#persistence)
- [Error handling and feedback](#error-handling-and-feedback)
- [Performance notes](#performance-notes)
- [Conventions](#conventions)
- [Extending the app](#extending-the-app)

---

## Bootstrapping

`src/main.tsx` uses `createRoot` for SPA pages and `hydrateRoot` for product HTML containing the
server-provided product bootstrap. `src/entry-server.tsx` uses `StaticRouter` and a fresh Redux store
for each product request. `api/product.js` fetches public data, renders the app and inserts metadata
into the built HTML; Vercel routes `/product/:productId` to this function.

Provider order matters:

| Order | Provider              | Why here                                                                                   |
| ----- | --------------------- | ------------------------------------------------------------------------------------------ |
| 1     | Redux `Provider`      | The context provider below reads the store (`useAppSelector`), so it must be inside Redux. |
| 2     | `BrowserRouter`       | Pages and the context provider use router hooks (`useNavigate`, `useLocation`).            |
| 3     | `App (guest-cart sync) + Redux uiSlice` | Depends on both Redux (`user`, `cart`) and the router, and wraps every page subtree.       |
| 4     | `ToastContainer`      | Sits as a sibling of `App` so toasts survive route changes.                                |

Product HTML is always anonymous and safe for public CDN caching. After hydration, the local cart
is restored and `App` probes `/auth/session` to restore the session without triggering a 401 console error. A returning user may briefly see the
guest navbar until that request completes.

---

## Routing

```text
/                       Layout (Navbar, SearchBar, Outlet, Footer)
├── index               Home
├── collection          Collection
├── about               About
├── contact             Contact
├── profile             Profile
├── product/:productId  Product
├── cart                Cart
├── success             Success
├── login               AuthRoute(Login)
├── register            AuthRoute(Register)
├── place-order         PlaceOrder
├── orders              Orders
└── *                   NotFound

/admin                  AdminRoute(AdminLayout: AdminNavbar, AdminSidebar, Outlet)
├── create/             CreateProduct
├── create/:productId   CreateProduct
├── products            AllProducts → Collection
├── orders              AllOrders
├── profile             Profile
└── *                   NotFound
```

- **Nested layouts** keep the chrome (navbar/footer or admin chrome) mounted across navigation, so
  only the `Outlet` subtree re-renders.
- **Guards wrap layouts**, not individual pages: `AdminRoute` protects the whole `/admin` branch, so
  new admin routes inherit protection automatically.
- **`NotFound` is registered on both branches** so unknown URLs keep the surrounding chrome.

### Guard logic

```tsx
export const AdminRoute = ({ children }: RouteProps) => {
  const { user, getUserLoading, isAuthenticated } = useAppSelector((s) => s.user);

  if (getUserLoading) return <Loading />;
  if (user && user.role !== 'admin' && !getUserLoading) return <Navigate to="/" />;
  if (!user && !getUserLoading && !isAuthenticated) return <Navigate to="/" />;
  if (!user && !getUserLoading) return <Navigate to="/" />;

  return <>{children}</>;
};

export const AuthRoute = ({ children }: RouteProps) => {
  const { user, getUserLoading, isAuthenticated } = useAppSelector((s) => s.user);

  if (getUserLoading) return <Loading />;
  if (user && user.role === 'admin' && !getUserLoading) return <Navigate to="/admin/orders" />;
  if (user && !getUserLoading && isAuthenticated) return <Navigate to="/" />;

  return <>{children}</>;
};
```

Notes:

- `getUserLoading` is checked first, which prevents redirecting while the session is still unknown.
- `AuthRoute` sends admins to `/admin/orders` and customers to `/`, so login/register are unreachable
  for signed-in users.
- These guards are **UX only** - the API re-validates every request.

## State architecture

### Division of responsibility

| Concern                                 | Owner                           | Rationale                                                      |
| --------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| Session, user profile                   | `user` slice                    | Server-derived, needed by guards and navbar                    |
| Catalog, single product, admin CRUD     | `product` slice                 | Shared request status + list cache                             |
| Cart items                              | `cart` slice (+ `localStorage`) | Needs offline behaviour for guests                             |
| Orders, checkout, admin order table     | `order` slice                   | Multiple list variants (`orders`, `userOrders`)                |
| Currency, delivery fee, search UI state | `Redux uiSlice + lib/shopConstants.ts`                   | Constants + ephemeral UI flags; avoids slice churn for toggles |
| Derived cart total                      | `getAmount()` in the provider   | Pure derivation from `cart.items`                              |

### Async pattern

Every slice follows the same shape:

```ts
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1/<group>`,
  withCredentials: true,
});

export const doSomething = createAsyncThunk<Response, Payload, { rejectValue: string }>(
  'group/doSomething',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post<Response>('/route', payload);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Fallback message'));
    }
  }
);
```

Reducers then set `<name>Loading`, clear `<name>Error` on `pending`, store the payload on `fulfilled`
(plus a success toast) and store `action.payload` on `rejected` (plus `toast.error`).

Consequences:

- Errors flow as **strings**, so components never deal with Axios shapes.
- Toasts are centralised in reducers instead of being duplicated across pages.
- Because thunks are typed with `rejectValue: string`, `result.payload` is always safe to render.

### Slice → state map

| Slice     | State keys                                                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user`    | `user`, `isAuthenticated`, `registerLoading/Error`, `loginLoading/Error`, `getUserLoading/Error`, `logoutLoading/Error`, `updateUserLoading/Error`                                             |
| `product` | `products`, `totalPages`, `product`, `createProductLoading/Error`, `getAllProductsLoading/Error`, `getProductLoading/Error`, `deleteProductLoading/Error`                                      |
| `cart`    | `items`, `addToCartLoading/Error`, `bulkAddToCartLoading/Error`, `getCartLoading/Error`, `updateCartItemLoading/Error`, `removeFromCartLoading/Error`                                          |
| `order`   | `orders`, `userOrders`, `order`, `totalPages`, `createOrderLoading`, `getUserOrdersLoading`, `verifyPaymentLoading/Success/Error`, `getOrdersLoading`, `getOrderLoading`, `updateOrderLoading` |

### Cart slice internals

The cart is the only slice with synchronous reducers, because guests must be able to mutate it without
the network:

```ts
addToLocalCart; // merge by (product._id, size), then persist to localStorage
updateLocalCart; // set quantity for a matching line, then persist
removeFromLocalCart; // filter the line out, then persist
clearLocalCart; // empty list, then persist
```

Cross-slice reactions:

| Action                                                                                                | Effect on `cart.items`                                                   |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `bulkAddToCart.fulfilled`                                                                             | Replaces items with the server cart and removes `localStorage.cartItems` |
| `getCart.fulfilled` / `addToCart.fulfilled` / `updateCartItem.fulfilled` / `removeFromCart.fulfilled` | Replaces items with the returned `cart.products`                         |
| `logoutUser.fulfilled`                                                                                | `[]`                                                                     |
| `createOrder.fulfilled`                                                                               | `[]`                                                                     |
| `verifyPayment.fulfilled`                                                                             | `[]`                                                                     |

---

## Data flows

### 1. Session restore

```text
mount → dispatch(getUser()) → GET /api/v1/auth/session
  ├── 200 (authenticated: true) → user set, isAuthenticated = true
  └── 200 (authenticated: false) → user = null, isAuthenticated = false
```

### 2. Guest adds to cart

```text
Product page → handleAddToCart()
  ├── size not selected        → toast.error("Please select a size")
  ├── quantity > size.quantity → toast.error("Out of Stock")
  ├── user exists → dispatch(addToCart({ productId, size, quantity }))
  │                   └── fulfilled → items replaced with the server cart
  └── guest       → dispatch(addToLocalCart({ product, size, quantity }))
                      └── merged by (product._id, size) + localStorage
```

### 3. Login and cart merge

```text
Login page → dispatch(loginUser(formData)).unwrap()
  ├── admin → navigate(redirect ?? "/admin/orders")
  └── user  → navigate(redirect ?? "/")

App (guest-cart sync) + Redux uiSlice re-runs because `user` changed:
  ├── localStorage["cartItems"] non-empty → dispatch(bulkAddToCart(...))
  │     ├── fulfilled → toast.success("Local cart synced with server") + localStorage removed
  │     └── rejected  → toast.error("Failed to sync cart")
  └── dispatch(getCart()) → items = server cart
```

### 4. Update quantity / remove

```text
Cart page
  ├── signed in → updateCartItem | removeFromCart → server is authoritative
  └── guest     → updateLocalCart | removeFromLocalCart → localStorage only
```

### 5. COD checkout

```text
PlaceOrder → dispatch(createOrder({ products, amount, deliveryFee, totalAmount, deliveryData, paymentMethod }))
  └── fulfilled → toast.success("Order placed") → navigate("/orders")
        ├── orderSlice.orders.push(order)
        └── cartSlice.items = []
```

### 6. Midtrans Snap redirect checkout and status sync

```text
PlaceOrder → destination autocomplete (RajaOngkir V2) → courier rates → select rate
  └── form + destination + selected rate auto-saved to sessionStorage (`rupaka_checkout_draft`)
  └── guest clicking Place Order → redirected to `/login?redirect=/place-order`
  └── authenticated submit → POST /api/v1/orders (`paymentMethod: "online"`)
        └── fulfilled → window.location.replace(payload.url) (Midtrans Snap page, no popup)

Midtrans → ${CLIENT_URL}/success?orderId=...

Success page mounts → GET /api/v1/orders/:orderId/payment-status
  ├── paid    → cart cleared, confirmation shown
  ├── pending → waiting message + Refresh Status button (VA / QRIS / e-wallet)
  └── failed  → error / expired state + Back to Cart
```

### 7. Admin order management

```text
AllOrders
  ├── URL params read once → fetchOrders({ page, status, paymentMethod, sortBy, sortOrder })
  ├── Apply Filters → setSearchParams({ page: "1", ... }) → effect refetches
  ├── status <select> → dispatch(updateOrderStatus({ orderId, status }))
  │     └── fulfilled → order patched in `orders` and `userOrders`
  └── pagination buttons → setSearchParams({ page })
```

### 8. Product creation and deletion

```text
CreateProduct
  ├── images (≤5) with drag-to-reorder, sizes toggled with editable quantity
  └── submit → createProduct(FormData) → fulfilled → products.push(product), form reset

ProductItem (admin icons on each card)
  ├── Edit  → navigate(`/admin/create/${productId}`)
  └── Delete → DeleteConfirmation modal → deleteProduct(productId)
                └── fulfilled → products filtered by _id
```

### 9. Search and filtering

```text
Navbar search icon → context.showSearch = true
SearchBar input
  ├── Enter / icon → navigate("/collection?search=...") when not already there
  │                   else replace current search params
  └── clear       → removes `search` param + resets context

Collection
  ├── reads filters from useSearchParams on mount
  ├── dispatches getAllProducts(filters) whenever filters change
  ├── writes filters back to the URL on every change (replace: true)
  └── keeps context.search in sync so the navbar input reflects the URL
```

---

## Persistence

| Key          | Store              | Written by                                                                   | Cleared by                                             |
| ------------ | ------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------ |
| `cartItems`  | `localStorage`     | `addToLocalCart`, `updateLocalCart`, `removeFromLocalCart`, `clearLocalCart` | `bulkAddToCart.fulfilled` (after merge), test teardown |
| Auth cookies | Browser cookie jar | API `login` / token refresh                                                  | API `logout`                                           |

`loadCartFromStorage()` guards against malformed JSON:

```ts
const parsed: unknown = JSON.parse(stored);
return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
```

Both the slice initial state and `App (guest-cart sync) + Redux uiSlice` use this helper, so a corrupt key results in
an empty cart instead of a crash.

---

## Error handling and feedback

| Layer             | Responsibility                                                                    |
| ----------------- | --------------------------------------------------------------------------------- |
| Axios             | Rejects on non-2xx; `withCredentials` attaches cookies                            |
| `getErrorMessage` | Converts any thrown value into a readable string, preferring the API's `message`  |
| Thunk             | `rejectWithValue(getErrorMessage(error, fallback))`                               |
| Reducer           | Stores the string and calls `toast.error(...)`                                    |
| Component         | Renders inline errors (`Profile`), guards (`Product`, `Register`) or empty states |

User-visible states used consistently:

- **Loading** → skeletons (`ProductItemSkeleton`, `ProductSkeleton`, `CartSkeleton`, `OrdersSkeleton`)
  or `Loading` for full-page gates.
- **Empty** → friendly copy plus a call to action ("Continue Shopping", "Start Shopping").
- **Error** → toast for transient failures, inline text for form submission errors.

---

## Performance notes

- **Route-level code splitting is in place.** `App.tsx` keeps `Home` and `Layout` eager and wraps every
  other screen in `React.lazy` behind a single `Suspense` boundary, so admin/checkout/product code ships
  as 2–8 KB chunks and never blocks the landing page.
- **No global auth gate.** `App` renders immediately after mount and dispatches `getUser()` in the
  background; `<AdminRoute>` and `<AuthRoute>` show `Loading` only for their own subtree. This removal
  is what lets first paint paint the shell instead of a spinner.
- **The LCP image is preloaded.** `index.html` preloads responsive WebP variants
  (`hero-wardrobe-480.webp`, `hero-wardrobe-800.webp`, `hero-wardrobe-1045.webp`) via `imagesrcset`
  and `Hero` renders them inside `<picture>` with the JPEG fallback and explicit `width`/`height`.
- **Product images are transformed at the edge.** `src/lib/cloudinary.ts` rewrites Cloudinary URLs to
  `f_auto,q_auto,c_limit,w_<size>`; grids request 500 px, the PDP hero 900 px and thumbnails 160 px.
- **Off-screen media is deferred.** Cards use `loading="lazy"`, `decoding="async"` and
  `aspect-square`; skeletons (`ProductItemSkeleton`, `OrdersSkeleton`, `CartSkeleton`) keep layout
  stable while data loads. Product thumbnails use a wrapper `div` with `aspect-square w-full` and
  an inner `<img className="w-full h-full object-cover">` so the selected thumbnail border never
  collapses to a dot during the first few milliseconds of image load (zero CLS for thumbnails).
- **The API connection is warmed early.** `main.tsx` injects a `preconnect` for `VITE_API_URL` and
  `index.html` preconnects to `res.cloudinary.com`.
- **Defensive data normalisation.** Every list that renders from a network payload
  (`LatestCollection`, `BestSeller`, `RelatedProducts`, `Collection`, `productSlice`, `orderSlice`)
  coerces the value with `Array.isArray(...) ? value : []`, so an empty or malformed response produces
  an empty state instead of a runtime crash.
- **Context value is memoised** with `useMemo`, keyed on `currency`, `deliveryFee`, `search`,
  `showSearch` and `cartData`, so consumers re-render only when those change.
- **`getAmount()`** is recreated by the memo factory and closes over the latest `cartData`, which is a
  memo dependency, so totals stay correct after cart updates.

Verification: `npm run build` produces a ~365 KB entry bundle (≈119 KB gzip) plus per-route chunks;
Lighthouse on the built output reports Performance 100 / SEO 100 / Best practices 100 on the landing
page (see [`../README.md#seo-and-performance`](../README.md#seo-and-performance)).

---

## Conventions

| Area        | Convention                                                                            |
| ----------- | ------------------------------------------------------------------------------------- |
| Files       | `PascalCase.tsx` for components/pages, `camelCase.ts` for slices, hooks and utilities |
| Exports     | Named exports for utilities and guards, `default` export for components and slices    |
| Types       | Centralised in `src/types/index.ts`; no inline `any`                                  |
| Styling     | Tailwind utilities, no inline styles                                                  |
| Toasts      | Only dispatched from reducers or explicit validation handlers                         |
| Async state | `<verb><Entity>Loading` / `<verb><Entity>Error` naming                                |
| IDs         | Mongo `_id` strings everywhere; cart list keys combine `_id` and `size`               |

---

## Extending the app

Adding a new feature (for example product reviews):

1. **Types** - extend `src/types/index.ts` with the response/request shapes.
2. **Slice** - create `src/redux/slices/reviewSlice.ts` following the existing thunk/reducer pattern
   and register it in `src/redux/store.ts`.
3. **UI** - build the page/component from existing primitives (`Title`, skeletons, `toast`).
4. **Route** - add it under the correct layout in `App.tsx` (public vs `AdminRoute`).
5. **Tests** - co-locate a `.test.tsx`; cover reducer branches and rendering.
6. **Docs** - update the README route table and [`COMPONENTS.md`](COMPONENTS.md).
