import type { CartItem, Product } from '../../../src/types';
import { describe, expect, it } from 'vitest';
import cartReducer, {
  addToCart,
  addToLocalCart,
  bulkAddToCart,
  clearLocalCart,
  getCart,
  removeFromCart,
  removeFromLocalCart,
  restoreLocalCart,
  updateCartItem,
  updateLocalCart,
  type CartState,
} from '../../../src/redux/slices/cartSlice';
import { logoutUser } from '../../../src/redux/slices/userSlice';
import { createStore } from '../../../src/redux/store';

const buildProduct = (overrides: Partial<Product> = {}): Product => ({
  _id: 'p1',
  name: 'Kaos Polos',
  description: 'Kaos katun',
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

const buildItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  product: buildProduct(),
  size: 'M',
  quantity: 1,
  ...overrides,
});

const buildState = (overrides: Partial<CartState> = {}): CartState => ({
  items: [],
  addToCartLoading: false,
  addToCartError: null,
  bulkAddToCartLoading: false,
  bulkAddToCartError: null,
  getCartLoading: false,
  getCartError: null,
  updateCartItemLoading: false,
  updateCartItemError: null,
  removeFromCartLoading: false,
  removeFromCartError: null,
  ...overrides,
});

const cartResponse = (products: CartItem[]) => ({
  success: true,
  cart: {
    _id: 'c1',
    user: 'u1',
    products,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
});

describe('cartSlice', () => {
  it('restores a guest cart after hydrating an anonymous product page', () => {
    const item = buildItem();
    localStorage.setItem('cartItems', JSON.stringify([item]));
    const store = createStore(item.product);

    expect(store.getState().cart.items).toEqual([]);
    expect(store.getState().product.product).toEqual(item.product);
    store.dispatch(restoreLocalCart());
    expect(store.getState().cart.items).toEqual([item]);
    expect(createStore(item.product).getState().cart.items).toEqual([]);
  });

  it('adds a new item to the local cart and persists it', () => {
    const item = buildItem();

    const state = cartReducer(buildState(), addToLocalCart(item));

    expect(state.items).toEqual([item]);
    expect(JSON.parse(localStorage.getItem('cartItems') ?? '[]')).toEqual([item]);
  });

  it('increments the quantity of a matching item instead of duplicating', () => {
    const state = cartReducer(
      buildState({ items: [buildItem({ quantity: 2 })] }),
      addToLocalCart(buildItem({ quantity: 3 }))
    );

    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(5);
  });

  it('stores items with the same product but a different size separately', () => {
    const state = cartReducer(
      buildState({ items: [buildItem({ size: 'M' })] }),
      addToLocalCart(buildItem({ size: 'L' }))
    );

    expect(state.items).toHaveLength(2);
  });

  it('updates the quantity of an existing item and persists it', () => {
    const state = cartReducer(
      buildState({ items: [buildItem({ quantity: 1 })] }),
      updateLocalCart({ productId: 'p1', size: 'M', quantity: 4 })
    );

    expect(state.items[0].quantity).toBe(4);

    const stored = JSON.parse(localStorage.getItem('cartItems') ?? '[]');
    expect(stored[0].quantity).toBe(4);
  });

  it('ignores an update for an item that is not in the cart', () => {
    const state = cartReducer(
      buildState({ items: [buildItem()] }),
      updateLocalCart({ productId: 'unknown', size: 'M', quantity: 4 })
    );

    expect(state.items[0].quantity).toBe(1);
    expect(localStorage.getItem('cartItems')).toBeNull();
  });

  it('removes only the matching item', () => {
    const state = cartReducer(
      buildState({
        items: [buildItem({ size: 'M' }), buildItem({ size: 'L' })],
      }),
      removeFromLocalCart({ productId: 'p1', size: 'M' })
    );

    expect(state.items).toHaveLength(1);
    expect(state.items[0].size).toBe('L');
  });

  it('clears the local cart', () => {
    const state = cartReducer(buildState({ items: [buildItem()] }), clearLocalCart());

    expect(state.items).toEqual([]);
    expect(JSON.parse(localStorage.getItem('cartItems') ?? 'null')).toEqual([]);
  });

  it('replaces the items with the API cart on getCart success', () => {
    const items = [buildItem({ quantity: 2 })];

    const state = cartReducer(buildState({ getCartLoading: true }), {
      type: getCart.fulfilled.type,
      payload: cartResponse(items),
    });

    expect(state.getCartLoading).toBe(false);
    expect(state.items).toEqual(items);
  });

  it('surfaces the rejected payload of getCart', () => {
    const state = cartReducer(buildState({ getCartLoading: true }), {
      type: getCart.rejected.type,
      payload: 'Get cart failed',
    });

    expect(state.getCartLoading).toBe(false);
    expect(state.getCartError).toBe('Get cart failed');
  });

  it('tracks the addToCart lifecycle', () => {
    const pending = cartReducer(buildState(), { type: addToCart.pending.type });
    expect(pending.addToCartLoading).toBe(true);

    const fulfilled = cartReducer(pending, {
      type: addToCart.fulfilled.type,
      payload: cartResponse([buildItem({ quantity: 3 })]),
    });
    expect(fulfilled.addToCartLoading).toBe(false);
    expect(fulfilled.items[0].quantity).toBe(3);

    const rejected = cartReducer(fulfilled, {
      type: addToCart.rejected.type,
      payload: 'Not enough quantity available',
    });
    expect(rejected.addToCartError).toBe('Not enough quantity available');
  });

  it('uses a default error message when no payload is provided', () => {
    const state = cartReducer(buildState(), {
      type: bulkAddToCart.rejected.type,
    });

    expect(state.bulkAddToCartError).toBe('Failed to sync cart');
  });

  it('clears the storage after a successful bulk sync', () => {
    localStorage.setItem('cartItems', JSON.stringify([buildItem()]));

    const state = cartReducer(buildState({ bulkAddToCartLoading: true }), {
      type: bulkAddToCart.fulfilled.type,
      payload: cartResponse([buildItem({ quantity: 2 })]),
    });

    expect(state.bulkAddToCartLoading).toBe(false);
    expect(state.items[0].quantity).toBe(2);
    expect(localStorage.getItem('cartItems')).toBeNull();
  });

  it('replaces items on updateCartItem and removeFromCart success', () => {
    const updated = cartReducer(buildState(), {
      type: updateCartItem.fulfilled.type,
      payload: cartResponse([buildItem({ quantity: 6 })]),
    });
    expect(updated.items[0].quantity).toBe(6);
    expect(updated.updateCartItemLoading).toBe(false);

    const removed = cartReducer(updated, {
      type: removeFromCart.fulfilled.type,
      payload: cartResponse([]),
    });
    expect(removed.items).toEqual([]);
    expect(removed.removeFromCartLoading).toBe(false);
  });

  it('empties the cart when the user logs out', () => {
    const state = cartReducer(buildState({ items: [buildItem()] }), {
      type: logoutUser.fulfilled.type,
    });

    expect(state.items).toEqual([]);
  });
});
