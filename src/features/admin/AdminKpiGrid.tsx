import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Box, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { useAppSelector } from '../../app/hooks';
import { PALETTE } from '../../theme/theme';
import { selectAdminKpis } from '../shipments/shipmentsSelectors';

interface KpiItem {
  label: string;
  value: number;
  subtitle: string;
  color: string;
  icon: ReactNode;
}

export function AdminKpiGrid() {
  const kpis = useAppSelector(selectAdminKpis);

  const items: KpiItem[] = [
    {
      label: 'Total Shipments',
      value: kpis.total,
      subtitle: 'Active manifest batch',
      color: PALETTE.primaryNavy,
      icon: <Inventory2OutlinedIcon fontSize="small" />,
    },
    {
      label: 'Unassigned',
      value: kpis.unassigned,
      subtitle: 'Awaiting dispatch',
      color: PALETTE.textSecondary,
      icon: <HourglassEmptyIcon fontSize="small" />,
    },
    {
      label: 'Active Deliveries',
      value: kpis.active,
      subtitle: 'Out for delivery',
      color: PALETTE.primaryTeal,
      icon: <LocalShippingOutlinedIcon fontSize="small" />,
    },
    {
      label: 'Delivered',
      value: kpis.delivered,
      subtitle: 'Completed stops',
      color: PALETTE.success,
      icon: <CheckCircleOutlineIcon fontSize="small" />,
    },
    {
      label: 'Failed',
      value: kpis.failed,
      subtitle: 'Requires attention',
      color: PALETTE.danger,
      icon: <ErrorOutlineIcon fontSize="small" />,
    },
  ];

  return (
    <Grid container spacing={2}>
      {items.map((item) => (
        <Grid key={item.label} size={{ xs: 12, sm: 6, md: 2.4 }}>
          <Card
            sx={{
              height: '100%',
              '&:hover': {
                borderColor: alpha(item.color, 0.35),
                boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
              },
            }}
          >
            <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: PALETTE.textSecondary,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {item.label}
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      mt: 0.75,
                      fontVariantNumeric: 'tabular-nums',
                      color: PALETTE.textPrimary,
                    }}
                  >
                    {item.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.subtitle}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: alpha(item.color, 0.1),
                    color: item.color,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
