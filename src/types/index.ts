export type Role = 'user' | 'admin';

export type OrderStatus = 'Unpaid' | 'Placed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Returned';

export type PaymentMethod = 'cod' | 'online';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  public_id?: string;
  url: string;
}

export interface ProductSize {
  size: string;
  quantity: number;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  weight?: number;
  image: ProductImage[];
  category: string;
  subCategory: string;
  sizes: ProductSize[];
  sold: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}

export interface Cart {
  _id: string;
  user: string;
  products: CartItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryData {
  fullName: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export interface OrderItem {
  product: Product;
  quantity: number;
  size: string;
}

export interface Order {
  _id: string;
  user: string;
  products: OrderItem[];
  amount: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  deliveryData: DeliveryData;
  shipping?: OrderShipping;
  paymentMethod: PaymentMethod;
  payment: boolean;
  createdAt: string;
  updatedAt: string;
}

/* ---------------------------------- Redux ---------------------------------- */

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
}

export interface SessionResponse {
  success: boolean;
  authenticated: boolean;
  user: User | null;
}

export interface ShippingDestination {
  id: number;
  label: string;
  province_name: string;
  city_name: string;
  district_name: string;
  subdistrict_name: string;
  zip_code: string;
}

export interface ShippingRate {
  name: string;
  code: string;
  service: string;
  description: string;
  cost: number;
  etd: string;
}

export interface ShippingSelectionInput {
  destinationId: string;
  destinationLabel?: string;
  courier: string;
  service: string;
}

export interface OrderShipping {
  originId: string;
  destinationId: string;
  destinationLabel?: string;
  courier: string;
  service: string;
  description?: string;
  etd?: string;
  weight: number;
  cost: number;
  trackingNumber?: string;
}

export interface ProductPayload {
  name: string;
  description: string;
  price: string | number;
  weight?: string | number;
  category: string;
  subCategory: string;
  sizes: ProductSize[];
  images: File[];
}

export interface ProductQuery {
  search?: string;
  category?: string | string[];
  subCategory?: string | string[];
  sortBy?: string;
  sortOrder?: string;
  page?: number;
  limit?: number;
}

export interface ProductsPagination {
  currentPage: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
}

export interface ProductsResponse {
  success: boolean;
  message?: string;
  products: Product[];
  pagination: ProductsPagination;
}

export interface ProductResponse {
  success: boolean;
  message?: string;
  product: Product;
}

export interface CartResponse {
  success: boolean;
  message?: string;
  cart: Cart;
}

export interface CartItemInput {
  productId: string;
  size: string;
  quantity: number;
}

export interface BulkCartItemInput {
  productId: string;
  name: string;
  size: string;
  quantity: number;
}

export interface UpdateCartItemPayload {
  productId: string;
  size: string;
  quantity: number;
}

export interface RemoveFromCartPayload {
  productId: string;
  size: string;
}

export interface CreateOrderItemPayload {
  product: string;
  quantity: number;
  size: string;
}

export interface CreateOrderPayload {
  products: CreateOrderItemPayload[];
  amount: number;
  deliveryFee: number;
  totalAmount: number;
  deliveryData: DeliveryData;
  shipping?: ShippingSelectionInput;
  paymentMethod: PaymentMethod;
}

export interface OrderResponse {
  success: boolean;
  message?: string;
  order: Order;
}

export interface OrdersResponse {
  success: boolean;
  total: number;
  page: number;
  pages: number;
  limit: number;
  count: number;
  orders: Order[];
}

export interface StripeOrderResponse {
  success: boolean;
  url: string;
}

export interface VerifyPaymentPayload {
  orderId: string | null;
  session_id: string | null;
}

export interface OrderQuery {
  page?: number;
  limit?: number;
  status?: string;
  paymentMethod?: string;
  sortBy?: string;
  sortOrder?: string;
}
