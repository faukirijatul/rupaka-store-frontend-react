import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import cartReducer from '../../src/redux/slices/cartSlice';
import orderReducer from '../../src/redux/slices/orderSlice';
import productReducer from '../../src/redux/slices/productSlice';
import userReducer, { type UserState } from '../../src/redux/slices/userSlice';
import type { User } from '../../src/types';
import { AdminRoute, AuthRoute } from '../../src/lib/routeProtector';

const buildUser = (overrides: Partial<User> = {}): User => ({
  _id: 'u1',
  name: 'Budi',
  email: 'budi@test.com',
  role: 'user',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

const createTestStore = (userState: Partial<UserState> = {}) => {
  const initialUser = userReducer(undefined, { type: 'test/init' });

  return configureStore({
    reducer: {
      user: userReducer,
      product: productReducer,
      cart: cartReducer,
      order: orderReducer,
    },
    preloadedState: { user: { ...initialUser, ...userState } },
  });
};

const renderRoute = (element: React.ReactElement, userState: Partial<UserState> = {}) =>
  render(
    <Provider store={createTestStore(userState)}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/protected" element={element} />
          <Route path="/" element={<p>home page</p>} />
          <Route path="/admin/orders" element={<p>admin orders</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

describe('AdminRoute', () => {
  it('shows a loader while the user is being fetched', () => {
    const { container } = renderRoute(
      <AdminRoute>
        <p>admin content</p>
      </AdminRoute>,
      { getUserLoading: true }
    );

    expect(screen.queryByText('admin content')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('redirects to the home page when there is no user', () => {
    renderRoute(
      <AdminRoute>
        <p>admin content</p>
      </AdminRoute>,
      { user: null, isAuthenticated: false, getUserInitialized: true }
    );

    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('redirects non-admin users to the home page', () => {
    renderRoute(
      <AdminRoute>
        <p>admin content</p>
      </AdminRoute>,
      { user: buildUser({ role: 'user' }), isAuthenticated: true }
    );

    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('renders the children for an admin user', () => {
    renderRoute(
      <AdminRoute>
        <p>admin content</p>
      </AdminRoute>,
      { user: buildUser({ role: 'admin' }), isAuthenticated: true }
    );

    expect(screen.getByText('admin content')).toBeInTheDocument();
  });
});

describe('AuthRoute', () => {
  it('shows a loader while the user is being fetched', () => {
    const { container } = renderRoute(
      <AuthRoute>
        <p>login form</p>
      </AuthRoute>,
      { getUserLoading: true }
    );

    expect(screen.queryByText('login form')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('sends an authenticated admin to the admin orders page', () => {
    renderRoute(
      <AuthRoute>
        <p>login form</p>
      </AuthRoute>,
      { user: buildUser({ role: 'admin' }), isAuthenticated: true }
    );

    expect(screen.getByText('admin orders')).toBeInTheDocument();
  });

  it('sends an authenticated user to the home page', () => {
    renderRoute(
      <AuthRoute>
        <p>login form</p>
      </AuthRoute>,
      { user: buildUser(), isAuthenticated: true }
    );

    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('renders the children for guests', () => {
    renderRoute(
      <AuthRoute>
        <p>login form</p>
      </AuthRoute>,
      { user: null, isAuthenticated: false }
    );

    expect(screen.getByText('login form')).toBeInTheDocument();
  });
});
