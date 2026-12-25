import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { getErrorMessage } from '@/lib/apiError';
import {
  addToCart as addToCartService,
  bulkAddToCart as bulkAddToCartService,
  getCart as getCartService,
  removeFromCart as removeFromCartService,
  updateCartItem as updateCartItemService,
} from '@/services/http/cart';
import type {
  BulkCartItemInput,
  CartItem,
  CartItemInput,
  CartResponse,
  RemoveFromCartPayload,
  UpdateCartItemPayload,
} from '@/types';
import { logoutUser } from './userSlice';
import { createOrder, verifyPayment } from './orderSlice';

const loadCartFromStorage = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem('cartItems');
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
};

export interface CartState {
  items: CartItem[];
  addToCartLoading: boolean;
  addToCartError: string | null;
  bulkAddToCartLoading: boolean;
  bulkAddToCartError: string | null;
  getCartLoading: boolean;
  getCartError: string | null;
  updateCartItemLoading: boolean;
  updateCartItemError: string | null;
  removeFromCartLoading: boolean;
  removeFromCartError: string | null;
}

const initialState: CartState = {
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
};

export const addToCart = createAsyncThunk<CartResponse, CartItemInput, { rejectValue: string }>(
  'cart/addToCart',
  async (data, { rejectWithValue }) => {
    try {
      const response = await addToCartService(data);
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Add to cart failed'));
    }
  }
);

export const bulkAddToCart = createAsyncThunk<CartResponse, BulkCartItemInput[], { rejectValue: string }>(
  'cart/bulkAddToCart',
  async (products, { rejectWithValue }) => {
    try {
      const response = await bulkAddToCartService(products);
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Bulk add to cart failed'));
    }
  }
);

export const getCart = createAsyncThunk<CartResponse, void, { rejectValue: string }>(
  'cart/getCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getCartService();
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Get cart failed'));
    }
  }
);

export const updateCartItem = createAsyncThunk<CartResponse, UpdateCartItemPayload, { rejectValue: string }>(
  'cart/updateCartItem',
  async (item, { rejectWithValue }) => {
    try {
      const response = await updateCartItemService(item);
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Update cart item failed'));
    }
  }
);

export const removeFromCart = createAsyncThunk<CartResponse, RemoveFromCartPayload, { rejectValue: string }>(
  'cart/removeFromCart',
  async (data, { rejectWithValue }) => {
    try {
      const response = await removeFromCartService(data);
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Remove from cart failed'));
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    restoreLocalCart: (state) => {
      state.items = loadCartFromStorage();
    },
    addToLocalCart: (state, action: PayloadAction<CartItem>) => {
      const { product, size, quantity } = action.payload;
      const existingIndex = state.items.findIndex((item) => item.product._id === product._id && item.size === size);
      if (existingIndex !== -1) {
        state.items[existingIndex].quantity += quantity;
      } else {
        state.items.push(action.payload);
      }
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    updateLocalCart: (state, action: PayloadAction<UpdateCartItemPayload>) => {
      const { productId, size, quantity } = action.payload;
      const itemIndex = state.items.findIndex((item) => item.product._id === productId && item.size === size);
      if (itemIndex !== -1) {
        state.items[itemIndex].quantity = quantity;
        localStorage.setItem('cartItems', JSON.stringify(state.items));
      }
    },
    removeFromLocalCart: (state, action: PayloadAction<RemoveFromCartPayload>) => {
      const { productId, size } = action.payload;
      state.items = state.items.filter((item) => !(item.product._id === productId && item.size === size));
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
    clearLocalCart: (state) => {
      state.items = [];
      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addToCart.pending, (state) => {
        state.addToCartLoading = true;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.addToCartLoading = false;
        state.items = action.payload.cart.products || [];
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.addToCartLoading = false;
        state.addToCartError = action.payload ?? 'Add to cart failed';
      })
      .addCase(bulkAddToCart.pending, (state) => {
        state.bulkAddToCartLoading = true;
      })
      .addCase(bulkAddToCart.fulfilled, (state, action) => {
        state.bulkAddToCartLoading = false;
        state.items = action.payload.cart.products || [];
        localStorage.removeItem('cartItems');
      })
      .addCase(bulkAddToCart.rejected, (state, action) => {
        state.bulkAddToCartLoading = false;
        state.bulkAddToCartError = action.payload ?? 'Failed to sync cart';
      })
      .addCase(getCart.pending, (state) => {
        state.getCartLoading = true;
      })
      .addCase(getCart.fulfilled, (state, action) => {
        state.getCartLoading = false;
        state.items = action.payload.cart.products || [];
      })
      .addCase(getCart.rejected, (state, action) => {
        state.getCartLoading = false;
        state.getCartError = action.payload ?? 'Failed to get cart';
      })
      .addCase(updateCartItem.pending, (state) => {
        state.updateCartItemLoading = true;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.updateCartItemLoading = false;
        state.items = action.payload.cart.products || [];
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.updateCartItemLoading = false;
        state.updateCartItemError = action.payload ?? 'Failed to update cart';
      })
      .addCase(removeFromCart.pending, (state) => {
        state.removeFromCartLoading = true;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.removeFromCartLoading = false;
        state.items = action.payload.cart.products || [];
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.removeFromCartLoading = false;
        state.removeFromCartError = action.payload ?? 'Failed to remove from cart';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.items = [];
      })
      .addCase(createOrder.fulfilled, (state) => {
        state.items = [];
      })
      .addCase(verifyPayment.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const selectCartAmount = (state: { cart: CartState }): number =>
  state.cart.items.reduce((total, item) => total + item.product.price * item.quantity, 0);

export const { restoreLocalCart, addToLocalCart, updateLocalCart, removeFromLocalCart, clearLocalCart } =
  cartSlice.actions;
export default cartSlice.reducer;
