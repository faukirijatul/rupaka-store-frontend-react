# Testing Guide

The storefront is tested with **Vitest 3** and **Testing Library** in a jsdom environment. Tests are
co-located with the code they cover and focus on pure logic (error normalisation, reducers) plus
rendered behaviour (components, route guards).

- [Running the suite](#running-the-suite)
- [Configuration](#configuration)
- [Test layout](#test-layout)
- [Existing suites](#existing-suites)
- [Testing reducers](#testing-reducers)
- [Testing components](#testing-components)
- [Testing route guards](#testing-route-guards)
- [Mocking patterns](#mocking-patterns)
- [Guidelines](#guidelines)
- [Known gaps](#known-gaps)

---

## Running the suite

```bash
npm test               # vitest run
npm run build && npm run test:ssr  # built SSR handlers and dynamic sitemap
npm run test:watch     # interactive watch mode
npm run test:coverage  # V8 coverage report
npx vitest run src/redux/slices/cartSlice.test.ts   # single file
npx vitest run -t "adds a new item"                 # filter by name
```

---

## Configuration

`vite.config.ts` doubles as the Vitest config:

```ts
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    css: false,
    clearMocks: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
});
```

| Setting                | Reason                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `environment: "jsdom"` | Components need `document`, `localStorage` and DOM events                              |
| `setupFiles`           | Registers jest-dom matchers and global cleanup before each file                        |
| `css: false`           | Tailwind classes are irrelevant to assertions; skipping CSS speeds up runs             |
| `clearMocks`           | Call history is reset between tests automatically                                      |
| `include`              | Co-located Vitest tests; `tests/ssr.test.js` runs separately with Node after the build |

> **Config resolution:** `vite.config.ts` is the single config for both Vite and Vitest, so dev,
> build and test runs always share the same plugins, aliases and build target.

`src/setupTests.ts`:

```ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Node 22+ ships an experimental `localStorage` global that stays undefined
// without --localstorage-file; fall back to the jsdom implementation.
if (typeof globalThis.localStorage === 'undefined' && typeof window !== 'undefined' && window.localStorage) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: window.localStorage,
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  cleanup();
  if (typeof globalThis.localStorage !== 'undefined') {
    globalThis.localStorage.clear(); // cart slice persists to localStorage
  }
});
```

> Use **Node 20, 22 or 24** to run the suite. Node 26 exposes a competing experimental `localStorage`
> global that the guard above only partially neutralises, which makes the `cartSlice` storage
> assertions fail.

`globals` is **not** enabled, so every test imports `describe`, `it`, `expect` and `vi` explicitly from
`vitest`. This keeps the suite type-safe without extra ambient types.

---

## Test layout

```text
src/
├── lib/
│   ├── apiError.test.ts
│   └── routeProtector.test.tsx
├── components/
│   ├── Title.test.tsx
│   └── CartTotal.test.tsx
└── redux/slices/
    └── cartSlice.test.ts
```

Naming: `<Subject>.test.ts(x)` next to `<Subject>.ts(x)`, with a `describe` block named after the
subject and `it` titles written as behaviour statements ("renders both text parts").

---

## Existing suites

| Suite                       | Type          | What it proves                                                                                                                                                                                           |
| --------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apiError.test.ts`          | Unit          | The API `message` wins over Axios text; falls back to `Error.message`; returns the provided fallback for unknown values                                                                                  |
| `Title.test.tsx`            | Render        | Both text segments render and merge into one heading (`"LATEST COLLECTIONS"`)                                                                                                                            |
| `CartTotal.test.tsx`        | Render        | Subtotal/shipping/total use `toLocaleString("id")`; empty cart renders `Rp 0`; totals add up                                                                                                             |
| `userSlice.test.ts`         | Reducer       | Per-operation `*Loading` / `*Error` lifecycle for `registerUser`, `loginUser`, `getUser`, `logoutUser`, `updateUser`                                                                                     |
| `cartSlice.test.ts`         | Reducer       | Local reducers, `localStorage` persistence, thunk `pending/fulfilled/rejected` transitions, default error messages, cart cleared on `logoutUser.fulfilled`                                               |
| `routeProtector.test.tsx`   | Render        | `AdminRoute`/`AuthRoute` show `Loading`, redirect, and render children per role/session state                                                                                                            |
| `LatestCollection.test.tsx` | Render + mock | A missing `products` key and a rejected request both fall back to the empty state; a populated payload renders the card - the regression guard for `Cannot read properties of undefined (reading 'map')` |
| `seo.test.ts`               | Unit          | Canonical URL joining, truncation with ellipsis, meta/OG/robots upserts, `noIndex` handling and JSON-LD insert/remove                                                                                    |
| `cloudinary.test.ts`        | Unit          | `f_auto,q_auto,c_limit,w_*` is injected into Cloudinary URLs; other hosts and empty values pass through                                                                                                  |

Total: **9 files, 43 tests**.

## Testing reducers

Reducers are pure functions, so they can be exercised without React or a store. The cart suite builds
typed fixtures and drives both synchronous actions and async lifecycle actions directly:

```ts
import { describe, expect, it } from 'vitest';

import cartReducer, { addToLocalCart, addToCart, type CartState } from './cartSlice';

const buildProduct = (overrides = {}) => ({
  _id: 'p1',
  name: 'Kaos Polos',
  price: 100000,
  image: [],
  category: 'Men',
  subCategory: 'Topwear',
  sizes: [{ size: 'M', quantity: 10 }],
  sold: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

const buildState = (overrides: Partial<CartState> = {}): CartState => ({
  items: [],
  addToCartLoading: false,
  addToCartError: null,
  /* ...the rest of the flags... */
  ...overrides,
});

describe('cartSlice', () => {
  it('merges the quantity when the same product and size is added twice', () => {
    const item = { product: buildProduct(), size: 'M', quantity: 1 };

    const first = cartReducer(buildState(), addToLocalCart(item));
    const second = cartReducer(first, addToLocalCart(item));

    expect(second.items).toHaveLength(1);
    expect(second.items[0].quantity).toBe(2);
    expect(JSON.parse(localStorage.getItem('cartItems')!)).toHaveLength(1);
  });

  it('stores the error payload when addToCart is rejected', () => {
    const state = cartReducer(
      buildState({ addToCartLoading: true }),
      addToCart.rejected(null, 'req-1', { productId: 'p1', size: 'M', quantity: 1 }, 'Not enough quantity available')
    );

    expect(state.addToCartLoading).toBe(false);
    expect(state.addToCartError).toBe('Not enough quantity available');
  });
});
```

Key techniques used by the suite:

- **Async lifecycle simulation** - dispatch `thunk.pending`, `thunk.fulfilled` and `thunk.rejected`
  action creators directly instead of mocking Axios. The reducer only cares about the action, which
  keeps tests fast and deterministic.
- **Cross-slice reaction** - import `logoutUser` and dispatch `logoutUser.fulfilled` to prove the cart
  is emptied.
- **Default error fallback** - pass `null`/`undefined` as the reject payload to assert the fallback
  string (`"Failed to add to cart"`).
- **`localStorage` assertions** - read the key back and `JSON.parse` it to verify persistence.

---

## Testing components

Wrap components in the providers they need. For context consumers, render the context directly instead
of the full provider (which would dispatch network thunks):

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Redux uiSlice + lib/shopConstants.ts, type Redux uiSlice + lib/shopConstants.tsValue } from '../context/Redux uiSlice + lib/shopConstants.ts';
import CartTotal from './CartTotal';

const buildContextValue = (overrides: Partial<Redux uiSlice + lib/shopConstants.tsValue> = {}): Redux uiSlice + lib/shopConstants.tsValue => ({
  currency: 'Rp',
  deliveryFee: 20000,
  search: '',
  setSearch: vi.fn(),
  showSearch: false,
  setShowSearch: vi.fn(),
  cartData: [],
  getAmount: () => 0,
  ...overrides,
});

const renderCartTotal = (overrides: Partial<Redux uiSlice + lib/shopConstants.tsValue> = {}) =>
  render(
    <Redux Provider value={buildContextValue(overrides)}>
      <CartTotal />
    </Redux Provider>
  );

describe('CartTotal', () => {
  it('shows subtotal, shipping fee and total with the given currency', () => {
    renderCartTotal({ getAmount: () => 200000, deliveryFee: 20000 });

    const [subtotal, shipping, total] = screen.getAllByText(/^Rp /);

    expect(subtotal).toHaveTextContent(`Rp ${(200000).toLocaleString('id')}`);
    expect(shipping).toHaveTextContent(`Rp ${(20000).toLocaleString('id')}`);
    expect(total).toHaveTextContent(`Rp ${(220000).toLocaleString('id')}`);
  });
});
```

Guidelines:

- **Query by role/text first** (`screen.getByRole`, `getByText`), not by class names.
- **Assert user-visible output**, not implementation details. Tailwind classes are not asserted.
- **Interactions** use `userEvent` (already a dev dependency) when a test needs typing/clicking.
- **Mock `react-toastify`** when a slice path would fire toasts in a rendering test:
  `vi.mock("react-toastify", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }))`.

## Testing route guards

Guards read from Redux and navigate with React Router, so tests need a store with a preloaded `user`
slice inside a `MemoryRouter`:

```tsx
import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import cartReducer from '../redux/slices/cartSlice';
import orderReducer from '../redux/slices/orderSlice';
import productReducer from '../redux/slices/productSlice';
import userReducer, { type UserState } from '../redux/slices/userSlice';

const createTestStore = (userState: Partial<UserState> = {}) => {
  const initialUser = userReducer(undefined, { type: 'test/init' });

  return configureStore({
    reducer: {
      user: userReducer,
      product: productReducer,
      cart: cartReducer,
      order: orderReducer,
    },
    preloadedState: { user: { ...initialUser, ...userState } },
  });
};

const renderRoute = (element: React.ReactElement, userState: Partial<UserState> = {}) =>
  render(
    <Provider store={createTestStore(userState)}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/protected" element={element} />
          <Route path="/" element={<p>home page</p>} />
          <Route path="/admin/orders" element={<p>admin orders</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
```

Cases covered (and worth extending):

| Guard        | Scenario                | Expected                      |
| ------------ | ----------------------- | ----------------------------- |
| `AdminRoute` | `getUserLoading: true`  | `Loading` spinner             |
| `AdminRoute` | `user.role === "user"`  | redirected to `/`             |
| `AdminRoute` | `user === null`         | redirected to `/`             |
| `AdminRoute` | `user.role === "admin"` | children rendered             |
| `AuthRoute`  | `getUserLoading: true`  | `Loading` spinner             |
| `AuthRoute`  | admin signed in         | redirected to `/admin/orders` |
| `AuthRoute`  | customer signed in      | redirected to `/`             |
| `AuthRoute`  | signed out              | children rendered             |

Because `userReducer(undefined, { type: "test/init" })` produces the real initial state, every test only
overrides the fields relevant to the scenario - the rest stays production-accurate.

---

## Mocking patterns

| Goal                          | Pattern                                                                            |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| Isolate Axios in a slice test | `vi.mock("axios")` and stub the created instance's `get`/`post`/`put`/`delete`     |
| Avoid toast side effects      | `vi.mock("react-toastify", ...)`                                                   |
| Provide context               | Render `Redux Provider` with a hand-built value                              |
| Provide Redux                 | `configureStore` + `preloadedState` (never import the real store)                  |
| Provide routing               | `MemoryRouter` + `Routes` with every path a redirect could target                  |
| Stub navigation side effects  | `vi.spyOn(window.location, "replace")` for the Stripe redirect; restore afterwards |

---

## Guidelines

1. **Name tests as behaviour**, e.g. `"defaults the subtotal to zero when the cart is empty"`.
2. **One assertion focus per test**; split unrelated expectations.
3. **Build fixtures with helpers** (`buildProduct`, `buildItem`, `buildState`) so type changes ripple
   through one place.
4. **Do not import the production store** - it creates module-level Axios instances and a shared state
   singleton.
5. **Keep `localStorage` clean** - `setupTests.ts` clears it after every test; do not rely on state
   leaking between tests.
6. **Avoid snapshot tests**; they churn on Tailwind class changes without proving behaviour.

---

## Coverage

```bash
npm run test:coverage     # @vitest/coverage-v8
```

The latest run reports **11.33% statements / 53.78% branches / 30% functions** across `src/`. That
number is expected: the suite deliberately targets pure logic and guards, and every page component is
currently untested, which dominates the denominator. The modules that _are_ covered sit between ~75%
(`cartSlice.ts`) and ~100% (`apiError.ts`, `Title.tsx`, `CartTotal.tsx`).

No coverage thresholds are configured, so the command reports numbers without failing the build. If
you add thresholds, start with per-file thresholds for slices rather than a global one, otherwise the
untested page components will fail every run.

---

## Known gaps

- No tests for `Product`, `Collection`, `Cart`, `PlaceOrder`, `Success`, `Orders`, `AllOrders` or
  `CreateProduct`.
- No reducer tests for `productSlice` or `orderSlice`.
- No tests for `App (guest-cart sync) + Redux uiSlice` cart-merge logic or `SearchBar` URL synchronisation.
- No integration test that renders `App` against a mocked API layer.
- Coverage thresholds are not configured, so `npm run test:coverage` reports numbers without failing
  the build.

Adding reducer tests for the remaining slices is the cheapest next step: they need no DOM and follow
the `cartSlice.test.ts` template.
