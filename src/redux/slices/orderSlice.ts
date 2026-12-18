import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "react-toastify";

import { getErrorMessage } from "../../lib/apiError";
import type {
  CreateOrderPayload,
  Order,
  OrderQuery,
  OrderResponse,
  OrdersResponse,
  OrderStatus,
  StripeOrderResponse,
  VerifyPaymentPayload,
} from "../../types";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  withCredentials: true,
});

export interface OrderState {
  orders: Order[];
  totalPages: number;
  userOrders: Order[];
  order: Order | null;
  createOrderLoading: boolean;
  getUserOrdersLoading: boolean;
  verifyPaymentLoading: boolean;
  verifyPaymentSuccess: boolean;
  verifyPaymentError: string | null;
  getOrdersLoading: boolean;
  getOrderLoading: boolean;
  updateOrderLoading: boolean;
}

const initialState: OrderState = {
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
};

// create order
export const createOrder = createAsyncThunk<
  OrderResponse,
  CreateOrderPayload,
  { rejectValue: string }
>("order/createOrder", async (data, { rejectWithValue }) => {
  try {
    const response = await api.post<OrderResponse>("/orders", data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Create order failed"));
  }
});

export const createOrderStripe = createAsyncThunk<
  StripeOrderResponse,
  CreateOrderPayload,
  { rejectValue: string }
>("order/createOrderStripe", async (data, { rejectWithValue }) => {
  try {
    const response = await api.post<StripeOrderResponse>("/orders", data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Create order failed"));
  }
});

// get user orders
export const getUserOrders = createAsyncThunk<
  OrdersResponse,
  void,
  { rejectValue: string }
>("order/getUserOrders", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<OrdersResponse>("/orders");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Get user orders failed"));
  }
});

export const verifyPayment = createAsyncThunk<
  OrderResponse,
  VerifyPaymentPayload,
  { rejectValue: string }
>("order/verifyPayment", async ({ orderId, session_id }, { rejectWithValue }) => {
  try {
    const response = await api.post<OrderResponse>("/orders/verify-stripe", {
      orderId,
      session_id,
    });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Verify payment failed"));
  }
});

export const getAllOrders = createAsyncThunk<
  OrdersResponse,
  OrderQuery | void,
  { rejectValue: string }
>("order/getAllOrders", async (params, { rejectWithValue }) => {
  try {
    const response = await api.get<OrdersResponse>("/orders/all", { params: params ?? {} });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Get orders failed"));
  }
});

export const getOrderById = createAsyncThunk<
  OrderResponse,
  string,
  { rejectValue: string }
>("order/getOrderById", async (orderId, { rejectWithValue }) => {
  try {
    const response = await api.get<OrderResponse>(`/orders/${orderId}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Get order failed"));
  }
});

export const updateOrderStatus = createAsyncThunk<
  OrderResponse,
  { orderId: string; status: OrderStatus },
  { rejectValue: string }
>("order/updateOrderStatus", async ({ orderId, status }, { rejectWithValue }) => {
  try {
    const response = await api.put<OrderResponse>(`/orders/${orderId}`, { status });
    return response.data;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, "Update order status failed")
    );
  }
});

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.createOrderLoading = true;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.createOrderLoading = false;
        state.orders.push(action.payload.order);
        toast.success("Order placed");
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.createOrderLoading = false;
        toast.error(action.payload ?? "Create order failed");
      })
      .addCase(createOrderStripe.pending, (state) => {
        state.createOrderLoading = true;
      })
      .addCase(createOrderStripe.fulfilled, (state, action) => {
        state.createOrderLoading = false;
        window.location.replace(action.payload.url);
      })
      .addCase(createOrderStripe.rejected, (state, action) => {
        state.createOrderLoading = false;
        toast.error(action.payload ?? "Create order failed");
      })
      .addCase(getUserOrders.pending, (state) => {
        state.getUserOrdersLoading = true;
      })
      .addCase(getUserOrders.fulfilled, (state, action) => {
        state.getUserOrdersLoading = false;
        state.userOrders = Array.isArray(action.payload?.orders)
          ? action.payload.orders
          : [];
      })
      .addCase(getUserOrders.rejected, (state, action) => {
        state.getUserOrdersLoading = false;
        toast.error(action.payload ?? "Get user orders failed");
      })
      .addCase(verifyPayment.pending, (state) => {
        state.verifyPaymentLoading = true;
      })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.verifyPaymentLoading = false;
        state.order = action.payload.order;
        state.verifyPaymentSuccess = true;
        toast.success("Payment verified");
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.verifyPaymentLoading = false;
        state.verifyPaymentError = action.payload ?? "Verify payment failed";
        toast.error(state.verifyPaymentError);
      })
      .addCase(getAllOrders.pending, (state) => {
        state.getOrdersLoading = true;
      })
      .addCase(getAllOrders.fulfilled, (state, action) => {
        state.getOrdersLoading = false;
        state.orders = Array.isArray(action.payload?.orders)
          ? action.payload.orders
          : [];
        state.totalPages = action.payload?.pages || 1;
      })
      .addCase(getAllOrders.rejected, (state, action) => {
        state.getOrdersLoading = false;
        toast.error(action.payload ?? "Get orders failed");
      })
      .addCase(getOrderById.pending, (state) => {
        state.getOrderLoading = true;
      })
      .addCase(getOrderById.fulfilled, (state, action) => {
        state.getOrderLoading = false;
        state.order = action.payload.order;
      })
      .addCase(getOrderById.rejected, (state, action) => {
        state.getOrderLoading = false;
        toast.error(action.payload ?? "Get order failed");
      })
      .addCase(updateOrderStatus.pending, (state) => {
        state.updateOrderLoading = true;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.updateOrderLoading = false;
        state.order = action.payload.order;
        // Update orders array if exists
        const index = state.orders.findIndex(
          (o) => o._id === action.payload.order._id
        );
        if (index !== -1) {
          state.orders[index] = action.payload.order;
        }
        // Update userOrders array if exists
        const userIndex = state.userOrders.findIndex(
          (o) => o._id === action.payload.order._id
        );
        if (userIndex !== -1) {
          state.userOrders[userIndex] = action.payload.order;
        }
        toast.success("Order status updated");
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.updateOrderLoading = false;
        toast.error(action.payload ?? "Update order status failed");
      });
  },
});

export default orderSlice.reducer;
