import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { AppShell } from '../components/layout/AppShell';
import { AdminKpiGrid } from '../features/admin/AdminKpiGrid';
import { AnalyticsSection } from '../features/admin/AnalyticsSection';
import { DispatchBoard } from '../features/admin/DispatchBoard';
import { MasterShipmentTable } from '../features/admin/MasterShipmentTable';
import { selectAuthUser } from '../features/auth/authSelectors';
import {
  selectAllShipments,
  selectShipmentsError,
  selectShipmentsLoading,
} from '../features/shipments/shipmentsSelectors';
import { initializeShipments } from '../features/shipments/shipmentsThunks';

export function AdminDashboardPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const shipments = useAppSelector(selectAllShipments);
  const loading = useAppSelector(selectShipmentsLoading);
  const error = useAppSelector(selectShipmentsError);

  return (
    <AppShell withSidebar>
      <Stack spacing={3.5} sx={{ maxWidth: 1600, mx: 'auto' }}>
        {/* Welcome Header */}
        <Box id="admin-overview">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' }, mb: 2 }}
          >
            <Box>
              <Typography variant="h5">Dispatch Manager Console</Typography>
              <Typography variant="body2" color="text.secondary">
                Welcome back, {user?.displayName ?? 'Dispatch Manager'}. Assign DummyJSON
                shipments, manage priorities, and monitor fleet execution in real time.
              </Typography>
            </Box>
          </Stack>

          <Alert icon={<InfoOutlinedIcon fontSize="small" />} severity="info">
            Dispatcher Control Center &bull; All assignments, priority changes, and status
            updates sync live via Redux Toolkit &amp; LocalStorage to the Driver Workspace (
            <code>/workspace</code>).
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
                Retry Seed
              </Button>
            }
          >
            {error}
          </Alert>
        ) : null}

        {loading && shipments.length === 0 ? (
          <LoadingSkeleton variant="admin" />
        ) : (
          <>
            <AdminKpiGrid />

            <Box id="admin-analytics">
              <AnalyticsSection />
            </Box>

            <Box id="admin-dispatch-board">
              <DispatchBoard />
            </Box>

            <Box id="admin-master-table">
              <MasterShipmentTable />
            </Box>
          </>
        )}
      </Stack>
    </AppShell>
  );
}
