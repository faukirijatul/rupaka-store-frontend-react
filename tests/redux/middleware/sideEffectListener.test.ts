import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'react-toastify';

import { createStore } from '@/redux/store';
import { loginUser, registerUser } from '@/redux/slices/userSlice';
import { createOrderStripe } from '@/redux/slices/orderSlice';
import { createProduct } from '@/redux/slices/productSlice';

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('sideEffectListener', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows a success toast when loginUser succeeds', () => {
    const store = createStore();
    store.dispatch(
      loginUser.fulfilled(
        {
          success: true,
          message: 'OK',
          user: {
            _id: 'u1',
            name: 'Budi',
            email: 'budi@test.com',
            role: 'user',
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z',
          },
        },
        'req-1',
        { email: 'budi@test.com', password: 'password123' }
      )
    );

    expect(toast.success).toHaveBeenCalledWith('Login successful');
  });

  it('shows an error toast with payload or default message when registerUser fails', () => {
    const store = createStore();
    store.dispatch(registerUser.rejected(null, 'req-1', { name: 'B', email: 'a@b.com', password: 'password123', confirmPassword: 'password123' }, 'Email taken'));
    expect(toast.error).toHaveBeenCalledWith('Email taken');

    store.dispatch(registerUser.rejected(null, 'req-2', { name: 'B', email: 'a@b.com', password: 'password123', confirmPassword: 'password123' }));
    expect(toast.error).toHaveBeenCalledWith('Register failed');
  });

  it('shows an error toast when createProduct fails', () => {
    const store = createStore();
    store.dispatch(createProduct.rejected(null, 'req-1', {} as any, 'Invalid product'));
    expect(toast.error).toHaveBeenCalledWith('Invalid product');
  });

  it('redirects to Stripe checkout URL when createOrderStripe succeeds', () => {
    const replaceSpy = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...window.location, replace: replaceSpy },
    });

    const store = createStore();
    store.dispatch(
      createOrderStripe.fulfilled(
        { success: true, url: 'https://checkout.stripe.com/c/pay/test' },
        'req-1',
        {} as any
      )
    );

    expect(replaceSpy).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/test');
  });
});
