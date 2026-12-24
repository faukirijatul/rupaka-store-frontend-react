import api from '../../lib/api';
import type {
  BulkCartItemInput,
  CartItemInput,
  CartResponse,
  RemoveFromCartPayload,
  UpdateCartItemPayload,
} from '../../types';

export const addToCart = (data: CartItemInput) =>
  api.post<CartResponse>('/cart', { action: 'add', ...data }).then((res) => res.data);

export const bulkAddToCart = (products: BulkCartItemInput[]) =>
  api.post<CartResponse>('/cart', { action: 'bulk-add', products }).then((res) => res.data);

export const getCart = () => api.get<CartResponse>('/cart').then((res) => res.data);

export const updateCartItem = (data: UpdateCartItemPayload) =>
  api.put<CartResponse>('/cart', { action: 'update', ...data }).then((res) => res.data);

export const removeFromCart = (data: RemoveFromCartPayload) =>
  api.delete<CartResponse>(`/cart/products/${data.productId}/${data.size}`).then((res) => res.data);