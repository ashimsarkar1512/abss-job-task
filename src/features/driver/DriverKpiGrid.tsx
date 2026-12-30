import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { Box, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useMemo } from 'react';
import { useAppSelector } from '../../app/hooks';
import { PALETTE } from '../../theme/theme';
import { formatCurrency } from '../../utils/formatters';
import { selectAuthUser } from '../auth/authSelectors';
import { makeSelectDriverKpis } from '../shipments/shipmentsSelectors';

export function DriverKpiGrid() {
  const user = useAppSelector(selectAuthUser);
  const selectDriverKpis = useMemo(() => makeSelectDriverKpis(), []);
  const kpis = useAppSelector((state) => selectDriverKpis(state, user?.uid ?? null));

  const cards = [
    {
      label: 'Assigned Stops',
      value: String(kpis.assignedCount),
      subtitle: 'Total stops in your active manifest',
      color: PALETTE.primaryNavy,
      icon: <LocalShippingOutlinedIcon fontSize="small" />,
    },
    {
      label: 'Completed Deliveries',
      value: `${kpis.completedCount} / ${kpis.assignedCount}`,
      subtitle:
        kpis.assignedCount > 0
          ? `${Math.round((kpis.completedCount / kpis.assignedCount) * 100)}% route completion`
          : 'No stops assigned yet',
      color: PALETTE.success,
      icon: <CheckCircleOutlineIcon fontSize="small" />,
    },
    {
      label: 'Remaining COD Cash',
      value: formatCurrency(kpis.remainingCod),
      subtitle: 'Pending cash to collect on active stops',
      color: PALETTE.warning,
      icon: <PaymentsOutlinedIcon fontSize="small" />,
    },
  ];

  return (
    <Grid container spacing={2}>
      {cards.map((card) => (
        <Grid key={card.label} size={{ xs: 12, sm: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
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
                    {card.label}
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      mt: 0.75,
                      fontVariantNumeric: 'tabular-nums',
                      color: PALETTE.textPrimary,
                    }}
                  >
                    {card.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {card.subtitle}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: alpha(card.color, 0.12),
                    color: card.color,
                    flexShrink: 0,
                  }}
                >
                  {card.icon}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
