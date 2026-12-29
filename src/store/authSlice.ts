import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthState, AuthUser } from '@/types/auth';

const initialState: AuthState = {
  user: null,
  isInitialized: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.isInitialized = true;
      state.loading = false;
      state.error = null;
    },
    setAuthInitialized(state, action: PayloadAction<boolean>) {
      state.isInitialized = action.payload;
    },
    setAuthLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setAuthError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.loading = false;
    },
    clearAuthError(state) {
      state.error = null;
    },
    clearAuth(state) {
      state.user = null;
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setAuthUser,
  setAuthInitialized,
  setAuthLoading,
  setAuthError,
  clearAuthError,
  clearAuth,
} = authSlice.actions;

export const authReducer = authSlice.reducer;
