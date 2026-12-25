import api from '@/lib/api';
import type {
  CreateOrderPayload,
  OrderQuery,
  OrderResponse,
  OrdersResponse,
  StripeOrderResponse,
  VerifyPaymentPayload,
} from '@/types';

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

export const updateOrderStatus = (orderId: string, status: string, trackingNumber?: string) =>
  api
    .put<OrderResponse>(`/orders/${orderId}`, {
      status,
      ...(trackingNumber !== undefined ? { trackingNumber } : {}),
    })
    .then((res) => res.data);

export interface OrderTrackingManifest {
  manifest_code?: string;
  manifest_description?: string;
  manifest_date?: string;
  manifest_time?: string;
  city_name?: string;
}

export interface OrderTrackingResponse {
  success: boolean;
  courier: string;
  trackingNumber: string;
  tracking: {
    summary?: {
      status?: string;
      courier_name?: string;
      waybill_number?: string;
      service_code?: string;
      origin?: string;
      destination?: string;
      receiver_name?: string;
    };
    manifest?: OrderTrackingManifest[];
    delivered?: boolean;
  };
}

export const getOrderTracking = (orderId: string) =>
  api.get<OrderTrackingResponse>(`/orders/${orderId}/tracking`).then((res) => res.data);

export interface PaymentStatusResponse {
  success: boolean;
  paymentState: 'paid' | 'pending' | 'failed';
  order: OrderResponse['order'];
}

export const checkPaymentStatus = (orderId: string) =>
  api.get<PaymentStatusResponse>(`/orders/${orderId}/payment-status`).then((res) => res.data);