import { Box, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppSelector } from '../../app/hooks';
import { PALETTE } from '../../theme/theme';
import { formatCurrency } from '../../utils/formatters';
import {
  selectDeliveryPerformanceData,
  selectPriorityChartData,
  selectStatusChartData,
} from '../shipments/shipmentsSelectors';

export function AnalyticsSection() {
  const statusData = useAppSelector(selectStatusChartData);
  const priorityData = useAppSelector(selectPriorityChartData);
  const performanceData = useAppSelector(selectDeliveryPerformanceData);

  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, lg: 4 }}>
        <Card sx={{ height: '100%' }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack spacing={0.5} sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Shipment Status Distribution</Typography>
              <Typography variant="caption" color="text.secondary">
                Live breakdown across dispatch lifecycle
              </Typography>
            </Stack>
            <Box sx={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value ?? 0} shipments`, 'Count']}
                    contentStyle={{
                      borderRadius: 8,
                      border: `1px solid ${PALETTE.border}`,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 6, lg: 4 }}>
        <Card sx={{ height: '100%' }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack spacing={0.5} sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Delivery Performance &amp; COD</Typography>
              <Typography variant="caption" color="text.secondary">
                COD value ($) grouped by operational stage
              </Typography>
            </Stack>
            <Box sx={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} vertical={false} />
                  <XAxis dataKey="stage" tick={{ fontSize: 11, fill: PALETTE.textSecondary }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: PALETTE.textSecondary }}
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      name === 'codTotal'
                        ? formatCurrency(Number(value ?? 0))
                        : `${value ?? 0} stops`,
                      name === 'codTotal' ? 'COD Total' : 'Shipments',
                    ]}
                    contentStyle={{
                      borderRadius: 8,
                      border: `1px solid ${PALETTE.border}`,
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="codTotal"
                    name="COD Total"
                    fill={PALETTE.primaryTeal}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 6, lg: 4 }}>
        <Card sx={{ height: '100%' }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack spacing={0.5} sx={{ mb: 2 }}>
              <Typography variant="subtitle1">Priority Distribution</Typography>
              <Typography variant="caption" color="text.secondary">
                Handling tier breakdown across shipments
              </Typography>
            </Stack>
            <Box sx={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} vertical={false} />
                  <XAxis dataKey="priority" tick={{ fontSize: 12, fill: PALETTE.textSecondary }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: PALETTE.textSecondary }} />
                  <Tooltip
                    formatter={(value) => [`${value ?? 0} shipments`, 'Count']}
                    contentStyle={{
                      borderRadius: 8,
                      border: `1px solid ${PALETTE.border}`,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.priority} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
