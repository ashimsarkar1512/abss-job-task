import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Alert, Box, Button, Chip, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { AppShell } from '../components/layout/AppShell';
import { selectAuthUser } from '../features/auth/authSelectors';
import { DriverKpiGrid } from '../features/driver/DriverKpiGrid';
import { SortableRouteList } from '../features/driver/SortableRouteList';
import {
  selectAllShipments,
  selectShipmentsError,
  selectShipmentsLoading,
} from '../features/shipments/shipmentsSelectors';
import { initializeShipments } from '../features/shipments/shipmentsThunks';
import { formatDisplayDate } from '../utils/formatters';

export function DriverWorkspacePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const allShipments = useAppSelector(selectAllShipments);
  const loading = useAppSelector(selectShipmentsLoading);
  const error = useAppSelector(selectShipmentsError);

  const todayFormatted = formatDisplayDate();

  return (
    <AppShell>
      <Stack spacing={3} sx={{ maxWidth: 1200, mx: 'auto' }}>
        {/* Driver Header */}
        <Box>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' }, mb: 2 }}
          >
            <Box>
              <Typography variant="h5">
                Welcome, {user?.displayName ?? 'Delivery Driver'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {todayFormatted} &bull; Driver ID: <strong>{user?.email}</strong>
              </Typography>
            </Box>
            <Chip
              size="small"
              variant="outlined"
              color="secondary"
              label="Live Route Sync Active"
              sx={{ alignSelf: { xs: 'flex-start', sm: 'auto' }, fontWeight: 600 }}
            />
          </Stack>

          <Alert icon={<InfoOutlinedIcon fontSize="small" />} severity="info">
            Driver Workspace &bull; Drag stops to sequence your route, expand parcel
            manifests, and record Delivered or Failed status updates.
          </Alert>
        </Box>

        {error ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                startIcon={<RefreshIcon fontSize="small" />}
                onClick={() => void dispatch(initializeShipments({ forceRefresh: true }))}
              >
                Retry Load
              </Button>
            }
          >
            {error}
          </Alert>
        ) : null}

        {loading && allShipments.length === 0 ? (
          <LoadingSkeleton variant="driver" />
        ) : (
          <>
            <DriverKpiGrid />
            <SortableRouteList />
          </>
        )}
      </Stack>
    </AppShell>
  );
}
