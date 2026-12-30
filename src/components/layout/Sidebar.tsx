import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DragIndicatorOutlinedIcon from '@mui/icons-material/DragIndicatorOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { useState, type ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  selectAdminKpis,
  selectShipmentsLoading,
} from '../../features/shipments/shipmentsSelectors';
import { initializeShipments } from '../../features/shipments/shipmentsThunks';
import { PALETTE } from '../../theme/theme';

export const SIDEBAR_WIDTH = 248;

interface NavSection {
  id: string;
  label: string;
  icon: ReactNode;
}

const ADMIN_SECTIONS: NavSection[] = [
  { id: 'admin-overview', label: 'Overview & KPIs', icon: <DashboardOutlinedIcon fontSize="small" /> },
  { id: 'admin-analytics', label: 'Fleet Analytics', icon: <AssessmentOutlinedIcon fontSize="small" /> },
  { id: 'admin-dispatch-board', label: 'Dispatch Board', icon: <DragIndicatorOutlinedIcon fontSize="small" /> },
  { id: 'admin-master-table', label: 'Master Shipments', icon: <TableChartOutlinedIcon fontSize="small" /> },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const dispatch = useAppDispatch();
  const kpis = useAppSelector(selectAdminKpis);
  const loading = useAppSelector(selectShipmentsLoading);
  const [activeSection, setActiveSection] = useState<string>('admin-overview');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleJumpToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onCloseMobile();
  };

  const handleConfirmReset = () => {
    setConfirmOpen(false);
    onCloseMobile();
    void dispatch(initializeShipments({ forceRefresh: true }));
  };

  const drawerContent = (
    <Stack
      sx={{
        height: '100%',
        justifyContent: 'space-between',
        bgcolor: '#FFFFFF',
        borderRight: `1px solid ${PALETTE.border}`,
      }}
    >
      <Box>
        <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
          <Typography
            variant="caption"
            sx={{
              color: PALETTE.textSecondary,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Dispatch Navigation
          </Typography>
        </Box>

        <List sx={{ px: 1.25 }}>
          {ADMIN_SECTIONS.map((section) => {
            const isSelected = activeSection === section.id;
            return (
              <ListItemButton
                key={section.id}
                selected={isSelected}
                onClick={() => handleJumpToSection(section.id)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(13, 148, 136, 0.1)',
                    color: PALETTE.primaryTealDark,
                    '& .MuiListItemIcon-root': {
                      color: PALETTE.primaryTealDark,
                    },
                    '&:hover': {
                      bgcolor: 'rgba(13, 148, 136, 0.15)',
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 34, color: PALETTE.textSecondary }}>
                  {section.icon}
                </ListItemIcon>
                <ListItemText
                  primary={section.label}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: '0.875rem',
                        fontWeight: isSelected ? 600 : 500,
                      },
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>

        <Divider sx={{ my: 1.5, mx: 2 }} />

        <Box sx={{ px: 2.5, py: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: PALETTE.textSecondary,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Live Store Snapshot
          </Typography>
          <Stack spacing={1} sx={{ mt: 1.5 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
              <Typography variant="body2">Unassigned Pool</Typography>
              <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                {kpis.unassigned}
              </Typography>
            </Stack>
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
              <Typography variant="body2">Active Route</Typography>
              <Typography variant="body2" color="secondary.main" sx={{ fontWeight: 700 }}>
                {kpis.active}
              </Typography>
            </Stack>
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
              <Typography variant="body2">Completed / Failed</Typography>
              <Typography variant="body2" color="text.primary" sx={{ fontWeight: 700 }}>
                {kpis.delivered} / {kpis.failed}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Box>

      <Box sx={{ p: 2, borderTop: `1px solid ${PALETTE.border}`, bgcolor: '#F8FAFC' }}>
        <Button
          fullWidth
          variant="outlined"
          size="small"
          disabled={loading}
          startIcon={<RefreshIcon fontSize="small" />}
          onClick={() => setConfirmOpen(true)}
        >
          Re-seed DummyJSON
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Synced with Redux &amp; LocalStorage
        </Typography>
      </Box>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset Shipment Data?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This clears your current LocalStorage shipment assignments, route sequences, and
            delivery statuses, and fetches a fresh 20-shipment dataset from DummyJSON.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={handleConfirmReset}>
            Confirm Reset
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );

  return (
    <Box component="nav" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onCloseMobile}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            mt: '64px',
            height: 'calc(100% - 64px)',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            mt: '64px',
            height: 'calc(100% - 64px)',
            borderRight: 'none',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}
