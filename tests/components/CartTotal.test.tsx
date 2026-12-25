import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';

import { CartTotal } from '@/components/cart/CartTotal';
import { CURRENCY, DELIVERY_FEE } from '@/lib/shopConstants';
import cartReducer from '@/redux/slices/cartSlice';
import type { CartItem } from '@/types';

const renderCartTotal = (items: CartItem[] = []) => {
  const testStore = configureStore({
    reducer: {
      cart: cartReducer,
    },
    preloadedState: {
      cart: {
        items,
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
      },
    },
  });

  return render(
    <Provider store={testStore}>
      <CartTotal />
    </Provider>
  );
};

describe('CartTotal', () => {
  it('renders the title', () => {
    renderCartTotal();

    expect(screen.getByText(/CART/)).toBeInTheDocument();
    expect(screen.getByText('TOTALS')).toBeInTheDocument();
  });

  it('shows subtotal, shipping fee and total from Redux cart state', () => {
    renderCartTotal([
      {
        size: 'M',
        quantity: 2,
        product: {
          _id: 'p1',
          name: 'Kaos',
          description: 'Kaos',
          price: 100000,
          image: [],
          category: 'Men',
          subCategory: 'Topwear',
          sizes: [{ size: 'M', quantity: 10 }],
          sold: 0,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      },
    ]);

    const [subtotal, shipping, total] = screen.getAllByText(/^Rp\. /);

    expect(subtotal).toHaveTextContent(`${CURRENCY} ${(200000).toLocaleString('id')}`);
    expect(shipping).toHaveTextContent(`${CURRENCY} ${DELIVERY_FEE.toLocaleString('id')}`);
    expect(total).toHaveTextContent(`${CURRENCY} ${(200000 + DELIVERY_FEE).toLocaleString('id')}`);
  });

  it('defaults the subtotal to zero when the cart is empty', () => {
    renderCartTotal();

    const [subtotal, shipping, total] = screen.getAllByText(/^Rp\. /);

    expect(subtotal).toHaveTextContent(`${CURRENCY} 0`);
    expect(shipping).toHaveTextContent(`${CURRENCY} ${DELIVERY_FEE.toLocaleString('id')}`);
    expect(total).toHaveTextContent(`${CURRENCY} ${DELIVERY_FEE.toLocaleString('id')}`);
  });
});
