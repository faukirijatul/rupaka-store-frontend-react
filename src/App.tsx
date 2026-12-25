import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Home } from './pages/user/Home';
import { Layout } from './layouts/Layout';
import { Loading } from './components/ui/Loading';
import { AdminRoute, AuthRoute } from './lib/routeProtector';
import { useAppDispatch, useAppSelector } from './redux/hooks';
import { getUser } from './redux/slices/userSlice';
import { bulkAddToCart, getCart } from './redux/slices/cartSlice';
import type { BulkCartItemInput, CartItem } from './types';

const loadLocalCart = (): CartItem[] => {
  try {
    const stored = localStorage.getItem('cartItems');
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
};

// Route-level code splitting keeps the initial bundle focused on the landing
// page; every other screen loads its own chunk on demand.
const NotFound = lazy(() => import('./pages/user/NotFound').then((mod) => ({ default: mod.NotFound })));
const Product = lazy(() => import('./pages/user/Product').then((mod) => ({ default: mod.Product })));
const Collection = lazy(() => import('./pages/user/Collection').then((mod) => ({ default: mod.Collection })));
const Contact = lazy(() => import('./pages/user/Contact').then((mod) => ({ default: mod.Contact })));
const About = lazy(() => import('./pages/user/About').then((mod) => ({ default: mod.About })));
const Cart = lazy(() => import('./pages/user/Cart').then((mod) => ({ default: mod.Cart })));
const Login = lazy(() => import('./pages/Login').then((mod) => ({ default: mod.Login })));
const Register = lazy(() => import('./pages/Register').then((mod) => ({ default: mod.Register })));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword').then((mod) => ({ default: mod.ForgotPassword })));
const ResetPassword = lazy(() => import('./pages/ResetPassword').then((mod) => ({ default: mod.ResetPassword })));
const PlaceOrder = lazy(() => import('./pages/user/PlaceOrder').then((mod) => ({ default: mod.PlaceOrder })));
const Orders = lazy(() => import('./pages/user/Orders').then((mod) => ({ default: mod.Orders })));
const Success = lazy(() => import('./pages/user/Success').then((mod) => ({ default: mod.Success })));
const Profile = lazy(() => import('./pages/user/Profile').then((mod) => ({ default: mod.Profile })));
const AdminLayout = lazy(() => import('./layouts/AdminLayout').then((mod) => ({ default: mod.AdminLayout })));
const CreateProduct = lazy(() => import('./pages/admin/CreateProduct').then((mod) => ({ default: mod.CreateProduct })));
const AllProducts = lazy(() => import('./pages/admin/AllProducts').then((mod) => ({ default: mod.AllProducts })));
const AllOrders = lazy(() => import('./pages/admin/AllOrders').then((mod) => ({ default: mod.AllOrders })));

export function App() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.user);

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  useEffect(() => {
    const syncCartWithServer = async () => {
      if (!user) return;

      const localCart = loadLocalCart();

      if (localCart.length > 0) {
        const productsToSync: BulkCartItemInput[] = localCart.map((item) => ({
          productId: item.product._id,
          name: item.product.name,
          size: item.size,
          quantity: item.quantity,
        }));

        try {
          const result = await dispatch(bulkAddToCart(productsToSync));
          if (bulkAddToCart.fulfilled.match(result)) {
            toast.success('Local cart synced with server');
          } else {
            toast.error('Failed to sync cart');
          }
        } catch {
          toast.error('Failed to sync cart');
        }
      }

      dispatch(getCart());
    };

    syncCartWithServer();
  }, [user, dispatch]);

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route path="" element={<Home />} />
          <Route path="collection" element={<Collection />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="profile" element={<Profile />} />
          <Route path="product/:productId" element={<Product />} />
          <Route path="cart" element={<Cart />} />
          <Route path="success" element={<Success />} />
          <Route
            path="login"
            element={
              <AuthRoute>
                <Login />
              </AuthRoute>
            }
          />
          <Route
            path="register"
            element={
              <AuthRoute>
                <Register />
              </AuthRoute>
            }
          />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="place-order" element={<PlaceOrder />} />
          <Route path="orders" element={<Orders />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route path="create/" element={<CreateProduct />} />
          <Route path="create/:productId" element={<CreateProduct />} />
          <Route path="products" element={<AllProducts />} />
          <Route path="orders" element={<AllOrders />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
