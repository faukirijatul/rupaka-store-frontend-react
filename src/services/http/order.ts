import api from '../../lib/api';
import type {
  CreateOrderPayload,
  OrderQuery,
  OrderResponse,
  OrdersResponse,
  StripeOrderResponse,
  VerifyPaymentPayload,
} from '../../types';

export const createOrder = (data: CreateOrderPayload) =>
  api.post<OrderResponse>('/orders', data).then((res) => res.data);

export const createOrderStripe = (data: CreateOrderPayload) =>
  api.post<StripeOrderResponse>('/orders', data).then((res) => res.data);

export const getUserOrders = () => api.get<OrdersResponse>('/orders').then((res) => res.data);

export const verifyPayment = (data: VerifyPaymentPayload) =>
  api.post<OrderResponse>('/orders/verify-stripe', data).then((res) => res.data);

export const getAllOrders = (params?: OrderQuery) =>
  api.get<OrdersResponse>('/orders/all', { params }).then((res) => res.data);

export const getOrderById = (orderId: string) =>
  api.get<OrderResponse>(`/orders/${orderId}`).then((res) => res.data);

export const updateOrderStatus = (orderId: string, status: string) =>
  api.put<OrderResponse>(`/orders/${orderId}`, { status }).then((res) => res.data);