import type { AuthResponse, User } from '@/types';
import { describe, expect, it } from 'vitest';
import userReducer, { getUser, loginUser, logoutUser, registerUser, type UserState, updateUser } from '@/redux/slices/userSlice';

const userFixture: User = {
  _id: 'u1',
  name: 'Customer',
  email: 'customer@example.com',
  role: 'user',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const authResponse = (): AuthResponse => ({
  success: true,
  message: 'OK',
  user: userFixture,
});

const buildState = (overrides: Partial<UserState> = {}): UserState => ({
  user: null,
  isAuthenticated: false,
  registerLoading: false,
  registerError: null,
  loginLoading: false,
  loginError: null,
  getUserLoading: false,
  getUserError: null,
  getUserInitialized: false,
  logoutLoading: false,
  logoutError: null,
  updateUserLoading: false,
  updateUserError: null,
  ...overrides,
});

describe('userSlice', () => {
  it('tracks registerUser loading state across pending, fulfilled, and rejected', () => {
    const pending = userReducer(buildState(), { type: registerUser.pending.type });
    expect(pending.registerLoading).toBe(true);
    expect(pending.registerError).toBe(null);

    const fulfilled = userReducer(pending, {
      type: registerUser.fulfilled.type,
      payload: authResponse(),
    });
    expect(fulfilled.registerLoading).toBe(false);
    expect(fulfilled.registerError).toBe(null);

    const rejected = userReducer(fulfilled, {
      type: registerUser.rejected.type,
      payload: 'Email already registered',
    });
    expect(rejected.registerLoading).toBe(false);
    expect(rejected.registerError).toBe('Email already registered');
  });

  it('uses default error message when no payload is provided', () => {
    const state = userReducer(buildState(), { type: registerUser.rejected.type });
    expect(state.registerLoading).toBe(false);
    expect(state.registerError).toBe('Register failed');
  });

  it('sets user and authentication flag on successful login', () => {
    const pending = userReducer(buildState(), { type: loginUser.pending.type });
    expect(pending.loginLoading).toBe(true);
    expect(pending.loginError).toBe(null);

    const fulfilled = userReducer(pending, {
      type: loginUser.fulfilled.type,
      payload: authResponse(),
    });
    expect(fulfilled.loginLoading).toBe(false);
    expect(fulfilled.isAuthenticated).toBe(true);
    expect(fulfilled.user).toEqual(userFixture);

    const rejected = userReducer(fulfilled, {
      type: loginUser.rejected.type,
      payload: 'Invalid credentials',
    });
    expect(rejected.loginLoading).toBe(false);
    expect(rejected.loginError).toBe('Invalid credentials');
    expect(rejected.isAuthenticated).toBe(true);
    expect(rejected.user).toEqual(userFixture);
  });

  it('tracks getUser loading state and marks initialization complete', () => {
    const pending = userReducer(buildState(), { type: getUser.pending.type });
    expect(pending.getUserLoading).toBe(true);
    expect(pending.getUserError).toBe(null);

    const fulfilled = userReducer(pending, {
      type: getUser.fulfilled.type,
      payload: { success: true, authenticated: true, user: userFixture },
    });
    expect(fulfilled.getUserLoading).toBe(false);
    expect(fulfilled.getUserInitialized).toBe(true);
    expect(fulfilled.isAuthenticated).toBe(true);
    expect(fulfilled.user).toEqual(userFixture);

    const unauthenticated = userReducer(fulfilled, {
      type: getUser.fulfilled.type,
      payload: { success: true, authenticated: false, user: null },
    });
    expect(unauthenticated.getUserLoading).toBe(false);
    expect(unauthenticated.getUserInitialized).toBe(true);
    expect(unauthenticated.isAuthenticated).toBe(false);
    expect(unauthenticated.user).toBeNull();

    const rejected = userReducer(fulfilled, {
      type: getUser.rejected.type,
      payload: 'Get user failed',
    });
    expect(rejected.getUserLoading).toBe(false);
    expect(rejected.getUserInitialized).toBe(true);
    expect(rejected.getUserError).toBe('Get user failed');
  });

  it('clears authentication on logout success and handles failure', () => {
    const stateWithUser = buildState({ user: userFixture, isAuthenticated: true });

    const pending = userReducer(stateWithUser, { type: logoutUser.pending.type });
    expect(pending.logoutLoading).toBe(true);
    expect(pending.logoutError).toBe(null);

    const fulfilled = userReducer(pending, { type: logoutUser.fulfilled.type });
    expect(fulfilled.logoutLoading).toBe(false);
    expect(fulfilled.logoutError).toBe(null);
    expect(fulfilled.isAuthenticated).toBe(false);
    expect(fulfilled.user).toBeNull();

    const rejected = userReducer(buildState(), {
      type: logoutUser.rejected.type,
      payload: 'Logout failed',
    });
    expect(rejected.logoutLoading).toBe(false);
    expect(rejected.logoutError).toBe('Logout failed');
  });

  it('tracks updateUser loading state and updates user on success', () => {
    const pending = userReducer(buildState({ user: userFixture }), {
      type: updateUser.pending.type,
    });
    expect(pending.updateUserLoading).toBe(true);
    expect(pending.updateUserError).toBe(null);

    const fulfilled = userReducer(pending, {
      type: updateUser.fulfilled.type,
      payload: authResponse(),
    });
    expect(fulfilled.updateUserLoading).toBe(false);
    expect(fulfilled.updateUserError).toBe(null);
    expect(fulfilled.user).toEqual(userFixture);

    const rejected = userReducer(fulfilled, {
      type: updateUser.rejected.type,
      payload: 'Update failed',
    });
    expect(rejected.updateUserLoading).toBe(false);
    expect(rejected.updateUserError).toBe('Update failed');
  });
});
