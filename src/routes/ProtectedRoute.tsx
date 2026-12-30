import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { selectAuthInitialized, selectAuthUser } from '../features/auth/authSelectors';
import type { UserRole } from '../types/auth';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const user = useAppSelector(selectAuthUser);
  const initialized = useAppSelector(selectAuthInitialized);
  const location = useLocation();

  if (!initialized) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
        }}
      >
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <CircularProgress color="secondary" size={36} />
          <Typography variant="body2" color="text.secondary">
            Verifying Firebase session...
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const redirectTarget = user.role === 'admin' ? '/admin' : '/workspace';
    return <Navigate to={redirectTarget} replace />;
  }

  return <>{children}</>;
}
