import api from '@/lib/api';
import type { AuthResponse, LoginPayload, RegisterPayload, SessionResponse, UpdateUserPayload } from '@/types';

export const register = (userData: RegisterPayload) =>
  api.post<AuthResponse>('/auth/register', userData).then((res) => res.data);

export const login = (userData: LoginPayload) =>
  api.post<AuthResponse>('/auth/login', userData).then((res) => res.data);

export const getSession = () => api.get<SessionResponse>('/auth/session').then((res) => res.data);

export const getUser = () => api.get<AuthResponse>('/users/me').then((res) => res.data);

export const logout = () =>
  api.post<{ success: boolean; message: string }>('/auth/logout').then((res) => res.data);

export const updateUserProfile = (userData: UpdateUserPayload) =>
  api.put<AuthResponse>('/users/profile', userData).then((res) => res.data);

export const forgotPassword = (email: string) =>
  api.post<{ success: boolean; message: string }>('/auth/forgot-password', { email }).then(
    (res) => res.data
  );

export const resetPassword = (token: string, password: string) =>
  api.post<AuthResponse>('/auth/reset-password', { token, password }).then((res) => res.data);
