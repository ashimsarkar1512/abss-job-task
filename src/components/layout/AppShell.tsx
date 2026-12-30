import { Box } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { PALETTE } from '../../theme/theme';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  children: ReactNode;
  withSidebar?: boolean;
}

export function AppShell({ children, withSidebar = false }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: PALETTE.background,
      }}
    >
      <Navbar
        showSidebarToggle={withSidebar}
        onToggleSidebar={() => setMobileOpen((prev) => !prev)}
      />
      <Box sx={{ display: 'flex', flexGrow: 1, minWidth: 0 }}>
        {withSidebar ? (
          <Sidebar
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />
        ) : null}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            px: { xs: 2, sm: 3, lg: 4 },
            py: { xs: 2.5, sm: 3 },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
