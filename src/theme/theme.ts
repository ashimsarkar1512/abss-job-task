import { alpha, createTheme } from '@mui/material/styles';

export const PALETTE = {
  primaryNavy: '#14243A',
  secondaryNavy: '#1E293B',
  primaryTeal: '#0D9488',
  primaryTealDark: '#0F766E',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  success: '#16A34A',
  warning: '#F59E0B',
  danger: '#DC2626',
  textPrimary: '#172033',
  textSecondary: '#64748B',
  border: '#E2E8F0',
} as const;

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: PALETTE.primaryNavy,
      light: PALETTE.secondaryNavy,
      dark: '#0D1829',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: PALETTE.primaryTeal,
      light: '#14B8A6',
      dark: PALETTE.primaryTealDark,
      contrastText: '#FFFFFF',
    },
    success: {
      main: PALETTE.success,
      light: '#22C55E',
      dark: '#15803D',
    },
    warning: {
      main: PALETTE.warning,
      light: '#FBBF24',
      dark: '#D97706',
    },
    error: {
      main: PALETTE.danger,
      light: '#EF4444',
      dark: '#B91C1C',
    },
    background: {
      default: PALETTE.background,
      paper: PALETTE.surface,
    },
    text: {
      primary: PALETTE.textPrimary,
      secondary: PALETTE.textSecondary,
    },
    divider: PALETTE.border,
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: PALETTE.textPrimary,
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: PALETTE.textPrimary,
    },
    h6: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: PALETTE.textPrimary,
    },
    subtitle1: {
      fontWeight: 600,
      color: PALETTE.textPrimary,
    },
    subtitle2: {
      fontWeight: 600,
      fontSize: '0.8125rem',
      color: PALETTE.textSecondary,
    },
    body2: {
      color: PALETTE.textSecondary,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: PALETTE.background,
          color: PALETTE.textPrimary,
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderColor: PALETTE.border,
        },
        outlined: {
          borderColor: PALETTE.border,
          boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          borderColor: PALETTE.border,
          borderRadius: 12,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
          '&.MuiButton-containedPrimary': {
            backgroundColor: PALETTE.primaryNavy,
            '&:hover': {
              backgroundColor: PALETTE.secondaryNavy,
            },
          },
          '&.MuiButton-containedSecondary': {
            backgroundColor: PALETTE.primaryTeal,
            '&:hover': {
              backgroundColor: PALETTE.primaryTealDark,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: '#F8FAFC',
          color: PALETTE.textSecondary,
          fontWeight: 600,
          fontSize: '0.75rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          borderBottom: `1px solid ${PALETTE.border}`,
          whiteSpace: 'nowrap',
        },
        body: {
          fontSize: '0.84rem',
          borderBottom: `1px solid ${PALETTE.border}`,
          color: PALETTE.textPrimary,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#FFFFFF',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: PALETTE.border,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#CBD5E1',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: PALETTE.primaryTeal,
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          border: `1px solid ${PALETTE.border}`,
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.16)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: PALETTE.primaryNavy,
          fontSize: '0.75rem',
          padding: '6px 10px',
          borderRadius: 6,
          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          alignItems: 'center',
          '&.MuiAlert-standardInfo': {
            backgroundColor: alpha(PALETTE.primaryTeal, 0.08),
            color: PALETTE.primaryNavy,
            border: `1px solid ${alpha(PALETTE.primaryTeal, 0.2)}`,
            '& .MuiAlert-icon': {
              color: PALETTE.primaryTeal,
            },
          },
        },
      },
    },
  },
});
