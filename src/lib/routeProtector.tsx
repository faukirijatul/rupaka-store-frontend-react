import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

import Loading from "../components/Loading";
import { useAppSelector } from "../redux/hooks";

interface RouteProps {
  children: ReactNode;
}

export const AdminRoute = ({ children }: RouteProps) => {
  const { user, getUserLoading, isAuthenticated } = useAppSelector(
    (state) => state.user
  );

  if (getUserLoading) return <Loading />;

  if (user && user.role !== "admin" && !getUserLoading)
    return <Navigate to="/" />;
  if (!user && !getUserLoading && !isAuthenticated) return <Navigate to="/" />;
  if (!user && !getUserLoading) return <Navigate to="/" />;

  return <>{children}</>;
};

export const AuthRoute = ({ children }: RouteProps) => {
  const { user, getUserLoading, isAuthenticated } = useAppSelector(
    (state) => state.user
  );

  if (getUserLoading) return <Loading />;

  if (user && user.role === "admin" && !getUserLoading)
    return <Navigate to="/admin/orders" />;

  if (user && !getUserLoading && isAuthenticated) return <Navigate to="/" />;

  return <>{children}</>;
};
