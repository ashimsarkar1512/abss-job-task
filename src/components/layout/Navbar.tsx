import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import {
  AppBar,
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import fleetFlowLogo from '../../assets/fleetflow-logo.svg';
import { selectAuthLoading, selectAuthUser } from '../../features/auth/authSelectors';
import { logoutUser } from '../../features/auth/authSlice';
import { showNotification } from '../../features/ui/uiSlice';
import { PALETTE } from '../../theme/theme';

interface NavbarProps {
  onToggleSidebar?: () => void;
  showSidebarToggle?: boolean;
}

export function Navbar({ onToggleSidebar, showSidebarToggle = false }: NavbarProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectAuthUser);
  const authLoading = useAppSelector(selectAuthLoading);

  const isAdmin = user?.role === 'admin';

  const handleLogout = async () => {
    const result = await dispatch(logoutUser());
    if (logoutUser.fulfilled.match(result)) {
      dispatch(
        showNotification({
          message: 'Signed out cleanly. You can now switch roles on /login.',
          severity: 'info',
        }),
      );
      navigate('/login', { replace: true });
    }
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: PALETTE.primaryNavy,
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: { xs: 1.5, sm: 3 }, gap: 1.5 }}>
        {showSidebarToggle ? (
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Open navigation menu"
            onClick={onToggleSidebar}
            sx={{ display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        ) : null}

        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexGrow: 1, minWidth: 0 }}>
          <Box
            component="img"
            src={fleetFlowLogo}
            alt="FleetFlow logo"
            sx={{ width: 32, height: 32, flexShrink: 0 }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography
                variant="subtitle1"
                sx={{
                  color: '#FFFFFF',
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                  lineHeight: 1.2,
                }}
              >
                {isAdmin ? 'FleetFlow Dispatch Console' : 'FleetFlow Driver Workspace'}
              </Typography>
              {user ? (
                <Chip
                  size="small"
                  label={isAdmin ? 'Admin: Dispatch Manager' : 'Normal User: Delivery Driver'}
                  sx={{
                    height: 24,
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: '#CCFBF1',
                    bgcolor: 'rgba(13, 148, 136, 0.25)',
                    border: '1px solid rgba(20, 184, 166, 0.45)',
                    display: { xs: 'none', sm: 'inline-flex' },
                  }}
                />
              ) : null}
            </Stack>
          </Box>
        </Stack>

        {user ? (
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Typography
              variant="body2"
              sx={{
                color: '#CBD5E1',
                fontWeight: 500,
                display: { xs: 'none', md: 'block' },
              }}
            >
              {user.email}
            </Typography>
            <Button
              variant="outlined"
              size="small"
              color="inherit"
              disabled={authLoading}
              startIcon={<LogoutOutlinedIcon fontSize="small" />}
              onClick={handleLogout}
              sx={{
                color: '#FFFFFF',
                borderColor: 'rgba(255, 255, 255, 0.24)',
                bgcolor: 'rgba(255, 255, 255, 0.06)',
                '&:hover': {
                  borderColor: 'rgba(255, 255, 255, 0.45)',
                  bgcolor: 'rgba(255, 255, 255, 0.14)',
                },
              }}
            >
              Logout
            </Button>
          </Stack>
        ) : null}
      </Toolbar>
    </AppBar>
  );
}
