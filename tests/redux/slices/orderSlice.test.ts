import type { Order } from '../../../src/types';
import { describe, expect, it, vi } from 'vitest';
import { createOrder, getAllOrders, getOrderById, getUserOrders, updateOrderStatus, verifyPayment } from '../../../src/redux/slices/orderSlice';
import orderReducer from '../../../src/redux/slices/orderSlice';
import type { OrderState } from '../../../src/redux/slices/orderSlice';
import { toast } from 'react-toastify';

vi.mock('react-toastify', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const orderFixture: Order = {
  _id: 'o1',
  user: 'u1',
  products: [],
  amount: 100000,
  deliveryFee: 5000,
  totalAmount: 105000,
  status: 'Placed' as const,
  deliveryData: {
    fullName: 'Test User',
    phone: '08123456789',
    email: 'test@example.com',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  },
  paymentMethod: 'cod' as const,
  payment: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const buildState = (overrides: Partial<OrderState> = {}): OrderState => ({
  orders: [],
  totalPages: 1,
  userOrders: [],
  order: null,
  createOrderLoading: false,
  getUserOrdersLoading: false,
  verifyPaymentLoading: false,
  verifyPaymentSuccess: false,
  verifyPaymentError: null,
  getOrdersLoading: false,
  getOrderLoading: false,
  updateOrderLoading: false,
  ...overrides,
});

describe('orderSlice', () => {
  it('tracks createOrder lifecycle', () => {
    const pending = orderReducer(buildState(), { type: createOrder.pending.type });
    expect(pending.createOrderLoading).toBe(true);

    const fulfilled = orderReducer(pending, {
      type: createOrder.fulfilled.type,
      payload: { success: true, message: 'OK', order: orderFixture } as const,
    });
    expect(fulfilled.createOrderLoading).toBe(false);
    expect(fulfilled.orders).toHaveLength(1);
    expect(fulfilled.orders[0].status).toBe('Placed');

    const rejected = orderReducer(fulfilled, { type: createOrder.rejected.type, payload: 'Create order failed' });
    expect(rejected.createOrderLoading).toBe(false);
  });

  it('tracks getUserOrders lifecycle', () => {
    const pending = orderReducer(buildState(), { type: getUserOrders.pending.type });
    expect(pending.getUserOrdersLoading).toBe(true);

    const fulfilled = orderReducer(pending, {
      type: getUserOrders.fulfilled.type,
      payload: { success: true, orders: [orderFixture], total: 1, page: 1, pages: 1, limit: 40, count: 1 } as const,
    });
    expect(fulfilled.getUserOrdersLoading).toBe(false);
    expect(fulfilled.userOrders).toHaveLength(1);

    const rejected = orderReducer(fulfilled, { type: getUserOrders.rejected.type, payload: 'Get user orders failed' });
    expect(rejected.getUserOrdersLoading).toBe(false);
  });

  it('tracks verifyPayment lifecycle', () => {
    const pending = orderReducer(buildState(), { type: verifyPayment.pending.type });
    expect(pending.verifyPaymentLoading).toBe(true);

    const fulfilled = orderReducer(pending, {
      type: verifyPayment.fulfilled.type,
      payload: { success: true, order: orderFixture } as const,
    });
    expect(fulfilled.verifyPaymentLoading).toBe(false);
    expect(fulfilled.verifyPaymentSuccess).toBe(true);
    expect(fulfilled.order).toEqual(orderFixture);

    const rejected = orderReducer(fulfilled, { type: verifyPayment.rejected.type, payload: 'Verify payment failed' });
    expect(rejected.verifyPaymentLoading).toBe(false);
    expect(rejected.verifyPaymentError).toBe('Verify payment failed');
  });

  it('tracks getAllOrders lifecycle', () => {
    const pending = orderReducer(buildState(), { type: getAllOrders.pending.type });
    expect(pending.getOrdersLoading).toBe(true);

    const fulfilled = orderReducer(pending, {
      type: getAllOrders.fulfilled.type,
      payload: { success: true, orders: [orderFixture], total: 1, page: 1, pages: 1, limit: 40, count: 1 } as const,
    });
    expect(fulfilled.getOrdersLoading).toBe(false);
    expect(fulfilled.orders).toHaveLength(1);
    expect(fulfilled.totalPages).toBe(1);

    const rejected = orderReducer(fulfilled, { type: getAllOrders.rejected.type, payload: 'Get orders failed' });
    expect(rejected.getOrdersLoading).toBe(false);
  });

  it('tracks getOrderById lifecycle', () => {
    const pending = orderReducer(buildState(), { type: getOrderById.pending.type });
    expect(pending.getOrderLoading).toBe(true);

    const fulfilled = orderReducer(pending, {
      type: getOrderById.fulfilled.type,
      payload: { success: true, order: orderFixture } as const,
    });
    expect(fulfilled.getOrderLoading).toBe(false);
    expect(fulfilled.order).toEqual(orderFixture);

    const rejected = orderReducer(fulfilled, { type: getOrderById.rejected.type, payload: 'Get order failed' });
    expect(rejected.getOrderLoading).toBe(false);
  });

  it('tracks updateOrderStatus lifecycle', () => {
    const seeded = orderReducer(buildState(), {
      type: createOrder.fulfilled.type,
      payload: { success: true, message: 'OK', order: orderFixture } as const,
    });
    expect(seeded.orders).toHaveLength(1);

    const pending = orderReducer(seeded, { type: updateOrderStatus.pending.type });
    expect(pending.updateOrderLoading).toBe(true);

    const fulfilled = orderReducer(pending, {
      type: updateOrderStatus.fulfilled.type,
      payload: { success: true, order: { ...orderFixture, status: 'Shipped' as const } } as const,
    });
    expect(fulfilled.updateOrderLoading).toBe(false);
    expect(fulfilled.order?.status).toBe('Shipped');
    expect(fulfilled.orders[0].status).toBe('Shipped');

    const rejected = orderReducer(fulfilled, { type: updateOrderStatus.rejected.type, payload: 'Update order status failed' });
    expect(rejected.updateOrderLoading).toBe(false);
  });
});
