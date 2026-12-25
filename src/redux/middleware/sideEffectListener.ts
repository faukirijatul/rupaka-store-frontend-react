import { createListenerMiddleware } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import { loginUser, logoutUser, registerUser, updateUser } from '@/redux/slices/userSlice';
import { createProduct, deleteProduct, getAllProducts, getProduct } from '@/redux/slices/productSlice';
import {
  createOrder,
  createOrderStripe,
  getAllOrders,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
  verifyPayment,
} from '@/redux/slices/orderSlice';

export const sideEffectListener = createListenerMiddleware();

const { startListening } = sideEffectListener;

/* ---------------------------------- User ---------------------------------- */

startListening({
  actionCreator: registerUser.fulfilled,
  effect: () => {
    toast.success('User registered successfully');
  },
});
startListening({
  actionCreator: registerUser.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Register failed');
  },
});

startListening({
  actionCreator: loginUser.fulfilled,
  effect: () => {
    toast.success('Login successful');
  },
});
startListening({
  actionCreator: loginUser.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Login failed');
  },
});

startListening({
  actionCreator: logoutUser.fulfilled,
  effect: () => {
    toast.success('User logged out successfully');
  },
});
startListening({
  actionCreator: logoutUser.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Logout failed');
  },
});

startListening({
  actionCreator: updateUser.fulfilled,
  effect: () => {
    toast.success('Profile updated successfully');
  },
});
startListening({
  actionCreator: updateUser.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Update user failed');
  },
});

/* --------------------------------- Product -------------------------------- */

startListening({
  actionCreator: createProduct.fulfilled,
  effect: () => {
    toast.success('Product created successfully');
  },
});
startListening({
  actionCreator: createProduct.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Product creation failed');
  },
});

startListening({
  actionCreator: getAllProducts.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Product retrieval failed');
  },
});

startListening({
  actionCreator: getProduct.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Product retrieval failed');
  },
});

startListening({
  actionCreator: deleteProduct.fulfilled,
  effect: () => {
    toast.success('Product deleted successfully');
  },
});
startListening({
  actionCreator: deleteProduct.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Product deletion failed');
  },
});

/* ---------------------------------- Order --------------------------------- */

startListening({
  actionCreator: createOrder.fulfilled,
  effect: () => {
    toast.success('Order placed');
  },
});
startListening({
  actionCreator: createOrder.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Create order failed');
  },
});

startListening({
  actionCreator: createOrderStripe.fulfilled,
  effect: (action) => {
    window.location.replace(action.payload.url);
  },
});
startListening({
  actionCreator: createOrderStripe.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Create order failed');
  },
});

startListening({
  actionCreator: getUserOrders.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Get user orders failed');
  },
});

startListening({
  actionCreator: verifyPayment.fulfilled,
  effect: () => {
    toast.success('Payment verified');
  },
});
startListening({
  actionCreator: verifyPayment.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Verify payment failed');
  },
});

startListening({
  actionCreator: getAllOrders.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Get orders failed');
  },
});

startListening({
  actionCreator: getOrderById.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Get order failed');
  },
});

startListening({
  actionCreator: updateOrderStatus.fulfilled,
  effect: () => {
    toast.success('Order status updated');
  },
});
startListening({
  actionCreator: updateOrderStatus.rejected,
  effect: (action) => {
    toast.error(action.payload ?? 'Update order status failed');
  },
});
