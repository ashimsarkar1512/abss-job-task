import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { NotificationSeverity, SnackbarMessage } from '../../types/ui';

interface UiState {
  snackbar: SnackbarMessage | null;
}

const initialState: UiState = {
  snackbar: null,
};

let nextMessageId = 1;

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showNotification: (
      state,
      action: PayloadAction<{ message: string; severity?: NotificationSeverity }>,
    ) => {
      state.snackbar = {
        id: nextMessageId++,
        message: action.payload.message,
        severity: action.payload.severity ?? 'info',
      };
    },
    dismissNotification: (state) => {
      state.snackbar = null;
    },
  },
});

export const { showNotification, dismissNotification } = uiSlice.actions;
export default uiSlice.reducer;
