import { configureStore } from '@reduxjs/toolkit';
import userSlice from './slices/userSlice';
import productSlice, { getProduct } from './slices/productSlice';
import cartReducer from './slices/cartSlice';
import orderSlice from './slices/orderSlice';
import uiSlice from './slices/uiSlice';
import { sideEffectListener } from './middleware/sideEffectListener';
import type { Product } from '@/types';

export const createStore = (product?: Product) => {
  const store = configureStore({
    reducer: {
      user: userSlice,
      product: productSlice,
      cart: cartReducer,
      order: orderSlice,
      ui: uiSlice,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(sideEffectListener.middleware),
    preloadedState: product ? { cart: { ...cartReducer(undefined, { type: '@@INIT' }), items: [] } } : undefined,
  });
  if (product) {
    store.dispatch(getProduct.fulfilled({ success: true, product }, '', product._id));
  }
  return store;
};

const store = createStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;

export default store;
