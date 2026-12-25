import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getErrorMessage } from '@/lib/apiError';
import {
  getSession as getSessionRequest,
  login,
  logout,
  register as registerRequest,
  updateUserProfile,
} from '@/services/http/auth';
import type { AuthResponse, LoginPayload, RegisterPayload, SessionResponse, UpdateUserPayload, User } from '@/types';

export interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  registerLoading: boolean;
  registerError: string | null;
  loginLoading: boolean;
  loginError: string | null;
  getUserLoading: boolean;
  getUserError: string | null;
  getUserInitialized: boolean;
  logoutLoading: boolean;
  logoutError: string | null;
  updateUserLoading: boolean;
  updateUserError: string | null;
}

const initialState: UserState = {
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
};

export const registerUser = createAsyncThunk<AuthResponse, RegisterPayload, { rejectValue: string }>(
  'users/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await registerRequest(userData);
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Register failed'));
    }
  }
);

export const loginUser = createAsyncThunk<AuthResponse, LoginPayload, { rejectValue: string }>(
  'users/loginUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await login(userData);
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Login failed'));
    }
  }
);

export const getUser = createAsyncThunk<SessionResponse, void, { rejectValue: string }>(
  'users/getUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getSessionRequest();
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Get user failed'));
    }
  }
);

export const logoutUser = createAsyncThunk<{ success: boolean; message: string }, void, { rejectValue: string }>(
  'users/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await logout();
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Logout failed'));
    }
  }
);

export const updateUser = createAsyncThunk<AuthResponse, UpdateUserPayload, { rejectValue: string }>(
  'users/updateUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await updateUserProfile(userData);
      return response;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Update user failed'));
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.registerLoading = true;
        state.registerError = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.registerLoading = false;
        state.registerError = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerLoading = false;
        state.registerError = action.payload ?? 'Register failed';
      })
      .addCase(loginUser.pending, (state) => {
        state.loginLoading = true;
        state.loginError = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loginLoading = false;
        state.loginError = null;
        state.isAuthenticated = true;
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginLoading = false;
        state.loginError = action.payload ?? 'Login failed';
      })
      .addCase(getUser.pending, (state) => {
        state.getUserLoading = true;
        state.getUserError = null;
      })
      .addCase(getUser.fulfilled, (state, action) => {
        state.getUserLoading = false;
        state.getUserError = null;
        state.getUserInitialized = true;
        state.isAuthenticated = Boolean(action.payload.authenticated && action.payload.user);
        state.user = action.payload.user;
      })
      .addCase(getUser.rejected, (state, action) => {
        state.getUserLoading = false;
        state.getUserError = action.payload ?? 'Get user failed';
        state.getUserInitialized = true;
      })
      .addCase(logoutUser.pending, (state) => {
        state.logoutLoading = true;
        state.logoutError = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.logoutLoading = false;
        state.logoutError = null;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.logoutLoading = false;
        state.logoutError = action.payload ?? 'Logout failed';
      })
      .addCase(updateUser.pending, (state) => {
        state.updateUserLoading = true;
        state.updateUserError = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.updateUserLoading = false;
        state.updateUserError = null;
        state.user = action.payload.user;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.updateUserLoading = false;
        state.updateUserError = action.payload ?? 'Update user failed';
      });
  },
});

export default userSlice.reducer;
