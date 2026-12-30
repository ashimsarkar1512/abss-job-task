import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import { Box, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import fleetFlowLogo from '../assets/fleetflow-logo.svg';
import { selectAuthInitialized, selectAuthUser } from '../features/auth/authSelectors';
import { LoginForm } from '../features/auth/LoginForm';
import { PALETTE } from '../theme/theme';

const HIGHLIGHTS = [
  'Split-screen drag-and-drop dispatch board synced live with Redux Toolkit',
  'Sticky-column master shipment table with instant search & combined filters',
  'Driver route sequencing with expandable parcel manifests & COD tracking',
  'Role-protected routes backed by real Firebase Email/Password authentication',
];

export function LoginPage() {
  const user = useAppSelector(selectAuthUser);
  const initialized = useAppSelector(selectAuthInitialized);

  if (!initialized) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: PALETTE.background,
        }}
      >
        <CircularProgress color="secondary" size={34} />
      </Box>
    );
  }

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/workspace'} replace />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        bgcolor: PALETTE.background,
      }}
    >
      <Grid container sx={{ flexGrow: 1 }}>
        <Grid
          size={{ xs: 12, md: 5 }}
          sx={{
            bgcolor: PALETTE.primaryNavy,
            color: '#FFFFFF',
            p: { xs: 3.5, sm: 5, md: 6 },
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Box
              component="img"
              src={fleetFlowLogo}
              alt="FleetFlow"
              sx={{ width: 38, height: 38 }}
            />
            <Box>
              <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, lineHeight: 1.1 }}>
                FleetFlow
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Logistics &amp; Delivery Route Dispatch Console
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ my: { xs: 4, md: 0 } }}>
            <Typography
              variant="overline"
              sx={{ color: '#2DD4BF', fontWeight: 700, letterSpacing: '0.1em' }}
            >
              LAST-MILE OPERATIONS PLATFORM
            </Typography>
            <Typography
              variant="h4"
              sx={{ color: '#FFFFFF', mt: 1, mb: 2, lineHeight: 1.2 }}
            >
              Unified Dispatch &amp; Driver Route Execution
            </Typography>
            <Typography variant="body2" sx={{ color: '#CBD5E1', mb: 3.5, maxWidth: 420 }}>
              Coordinate last-mile assignments from DummyJSON manifests in real time across
              dispatch managers and field delivery drivers.
            </Typography>

            <Stack spacing={1.5}>
              {HIGHLIGHTS.map((item) => (
                <Stack key={item} direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
                  <CheckCircleOutlineIcon
                    sx={{ color: '#2DD4BF', fontSize: 18, mt: '2px', flexShrink: 0 }}
                  />
                  <Typography variant="body2" sx={{ color: '#E2E8F0' }}>
                    {item}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>

          <Typography variant="caption" sx={{ color: '#64748B' }}>
            ABSS Frontend Assessment &bull; React + TypeScript + MUI + Redux Toolkit
          </Typography>
        </Grid>

        <Grid
          size={{ xs: 12, md: 7 }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: { xs: 2.5, sm: 4 },
          }}
        >
          <LoginForm />
        </Grid>
      </Grid>
    </Box>
  );
}
