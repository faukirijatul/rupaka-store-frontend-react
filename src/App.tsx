import { Suspense, lazy, useEffect } from "react";
import { Route, Routes } from "react-router-dom";

import Home from "./pages/user/Home";
import Layout from "./pages/user/layout/Layout";
import Loading from "./components/Loading";
import { AdminRoute, AuthRoute } from "./lib/routeProtector";
import { useAppDispatch } from "./redux/hooks";
import { getUser } from "./redux/slices/userSlice";

// Route-level code splitting keeps the initial bundle focused on the landing
// page; every other screen loads its own chunk on demand.
const NotFound = lazy(() => import("./pages/user/NotFound"));
const Collection = lazy(() => import("./pages/user/Collection"));
const Contact = lazy(() => import("./pages/user/Contact"));
const About = lazy(() => import("./pages/user/About"));
const Product = lazy(() => import("./pages/user/Product"));
const Cart = lazy(() => import("./pages/user/Cart"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const PlaceOrder = lazy(() => import("./pages/user/PlaceOrder"));
const Orders = lazy(() => import("./pages/user/Orders"));
const Success = lazy(() => import("./pages/user/Success"));
const Profile = lazy(() => import("./pages/user/Profile"));
const AdminLayout = lazy(() => import("./pages/admin/layout/AdminLayout"));
const CreateProduct = lazy(() => import("./pages/admin/CreateProduct"));
const AllProducts = lazy(() => import("./pages/admin/AllProducts"));
const AllOrders = lazy(() => import("./pages/admin/AllOrders"));

const App = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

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
};

export default App;
