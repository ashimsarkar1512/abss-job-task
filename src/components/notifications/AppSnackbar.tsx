import { Alert, Snackbar, type SnackbarCloseReason } from '@mui/material';
import type { SyntheticEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { dismissNotification } from '../../features/ui/uiSlice';

export function AppSnackbar() {
  const dispatch = useAppDispatch();
  const snackbar = useAppSelector((state) => state.ui.snackbar);

  const handleSnackbarClose = (
    _event: SyntheticEvent | Event | null,
    reason: SnackbarCloseReason,
  ) => {
    if (reason === 'clickaway') {
      return;
    }
    dispatch(dismissNotification());
  };

  const handleAlertClose = () => {
    dispatch(dismissNotification());
  };

  return (
    <Snackbar
      key={snackbar?.id}
      open={Boolean(snackbar)}
      autoHideDuration={3600}
      onClose={handleSnackbarClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      {snackbar ? (
        <Alert
          onClose={handleAlertClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.2)' }}
        >
          {snackbar.message}
        </Alert>
      ) : undefined}
    </Snackbar>
  );
}
