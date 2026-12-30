import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  formatFirebaseAuthError,
  isFirebaseConfigured,
  loginWithFirebaseEmailPassword,
  logoutFromFirebase,
} from '../../services/firebase';
import type { AuthState, AuthUser } from '../../types/auth';

const initialState: AuthState = {
  user: null,
  initialized: false,
  loading: false,
  error: null,
  firebaseConfigured: isFirebaseConfigured,
};

export const loginUser = createAsyncThunk<
  AuthUser,
  { email: string; password: string },
  { rejectValue: string }
>('auth/loginUser', async ({ email, password }, { rejectWithValue }) => {
  try {
    return await loginWithFirebaseEmailPassword(email, password);
  } catch (error) {
    return rejectWithValue(formatFirebaseAuthError(error));
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await logoutFromFirebase();
    } catch (error) {
      return rejectWithValue(formatFirebaseAuthError(error));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUser: (state, action: PayloadAction<AuthUser | null>) => {
      state.user = action.payload;
      state.initialized = true;
      state.loading = false;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
        state.loading = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Sign-in failed.';
      })
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.loading = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Logout failed.';
      });
  },
});

export const { setAuthUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
