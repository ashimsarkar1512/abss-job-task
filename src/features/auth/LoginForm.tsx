import { zodResolver } from '@hookform/resolvers/zod';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { DEMO_ACCOUNTS } from '../../services/firebase';
import { PALETTE } from '../../theme/theme';
import { reconcileDriverUid } from '../shipments/shipmentsSlice';
import { showNotification } from '../ui/uiSlice';
import {
  selectAuthError,
  selectAuthLoading,
  selectFirebaseConfigured,
} from './authSelectors';
import { clearAuthError, loginUser } from './authSlice';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const dispatch = useAppDispatch();
  const loading = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);
  const firebaseConfigured = useAppSelector(selectFirebaseConfigured);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleFillDemo = (role: 'admin' | 'driver') => {
    dispatch(clearAuthError());
    const email =
      role === 'admin' ? DEMO_ACCOUNTS.adminEmail : DEMO_ACCOUNTS.driverEmail;
    const password =
      (role === 'admin'
        ? import.meta.env.VITE_DEMO_ADMIN_PASSWORD?.trim()
        : import.meta.env.VITE_DEMO_DRIVER_PASSWORD?.trim()) || '123456';

    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });

    dispatch(
      showNotification({
        message: `Filled ${role} demo credentials. Click Sign In to continue.`,
        severity: 'info',
      }),
    );
  };

  const onSubmit = async (values: LoginFormValues) => {
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      if (result.payload.role === 'user') {
        dispatch(reconcileDriverUid({ realDriverUid: result.payload.uid }));
      }
      dispatch(
        showNotification({
          message: `Signed in as ${result.payload.displayName}`,
          severity: 'success',
        }),
      );
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 3, sm: 4 },
        width: '100%',
        maxWidth: 440,
        borderRadius: 3,
        boxShadow: '0 10px 30px rgba(20, 36, 58, 0.08)',
      }}
    >
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="h5" gutterBottom>
            Sign in to FleetFlow
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Authenticate with Firebase Email/Password to access Dispatch Manager or Driver
            Workspace.
          </Typography>
        </Box>

        {!firebaseConfigured ? (
          <Alert severity="warning">
            Firebase environment variables are not configured. Copy{' '}
            <strong>.env.example</strong> to <strong>.env</strong>, add your Firebase Web App
            keys, and restart the dev server.
          </Alert>
        ) : null}

        {authError ? (
          <Alert severity="error" onClose={() => dispatch(clearAuthError())}>
            <Typography variant="body2" color="inherit" sx={{ fontWeight: 500 }}>
              {authError}
            </Typography>
          </Alert>
        ) : null}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack spacing={2}>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Work Email"
                  type="email"
                  fullWidth
                  autoComplete="email"
                  placeholder="admin@dispatch.demo"
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                  onChange={(event) => {
                    if (authError) dispatch(clearAuthError());
                    field.onChange(event);
                  }}
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  autoComplete="current-password"
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                  onChange={(event) => {
                    if (authError) dispatch(clearAuthError());
                    field.onChange(event);
                  }}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((prev) => !prev)}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? (
                              <VisibilityOff fontSize="small" />
                            ) : (
                              <Visibility fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              )}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading || !firebaseConfigured}
              sx={{ py: 1.25, mt: 0.5 }}
            >
              {loading ? (
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <CircularProgress size={18} color="inherit" />
                  <span>Authenticating...</span>
                </Stack>
              ) : (
                'Sign In'
              )}
            </Button>
          </Stack>
        </Box>

        <Divider>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            QUICK DEMO ACCESS
          </Typography>
        </Divider>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
          <Button
            variant="outlined"
            size="small"
            fullWidth
            startIcon={<AdminPanelSettingsOutlinedIcon fontSize="small" />}
            onClick={() => handleFillDemo('admin')}
            sx={{
              borderColor: PALETTE.border,
              color: PALETTE.primaryNavy,
              justifyContent: 'flex-start',
            }}
          >
            Fill Admin Demo
          </Button>
          <Button
            variant="outlined"
            size="small"
            fullWidth
            startIcon={<LocalShippingOutlinedIcon fontSize="small" />}
            onClick={() => handleFillDemo('driver')}
            sx={{
              borderColor: PALETTE.border,
              color: PALETTE.primaryTealDark,
              justifyContent: 'flex-start',
            }}
          >
            Fill Driver Demo
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
