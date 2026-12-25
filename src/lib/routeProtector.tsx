import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

import { Loading } from '@/components/ui/Loading';
import { useAppSelector } from '@/redux/hooks';

interface RouteProps {
  children: ReactNode;
}

export function AdminRoute({ children }: RouteProps) {
  const { user, getUserLoading, getUserInitialized } = useAppSelector((state) => state.user);

  if (getUserLoading) return <Loading />;
  if (!user && !getUserInitialized) return <Loading />;

  if (user && user.role !== 'admin') return <Navigate to="/" />;
  if (!user) return <Navigate to="/" />;

  return <>{children}</>;
}

export function AuthRoute({ children }: RouteProps) {
  const { user, getUserLoading, isAuthenticated } = useAppSelector((state) => state.user);

  if (getUserLoading) return <Loading />;

  if (user && user.role === 'admin' && !getUserLoading) return <Navigate to="/admin/orders" />;

  if (user && !getUserLoading && isAuthenticated) return <Navigate to="/" />;

  return <>{children}</>;
}
