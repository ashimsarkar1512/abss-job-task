import type { RootState } from '../../app/store';

export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectAuthInitialized = (state: RootState) => state.auth.initialized;
export const selectAuthLoading = (state: RootState) => state.auth.loading;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectFirebaseConfigured = (state: RootState) => state.auth.firebaseConfigured;
