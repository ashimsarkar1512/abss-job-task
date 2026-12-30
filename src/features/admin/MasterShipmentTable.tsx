import ClearIcon from '@mui/icons-material/Clear';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { EmptyState } from '../../components/common/EmptyState';
import { resolveActiveDriverId } from '../../services/firebase';
import { PALETTE } from '../../theme/theme';
import type {
  Shipment,
  ShipmentFilters,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import {
  makeSelectFilteredShipments,
  selectAllShipments,
  selectUniqueCities,
} from '../shipments/shipmentsSelectors';
import {
  assignShipmentToDriver,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../shipments/shipmentsSlice';
import { showNotification } from '../ui/uiSlice';
import { ShipmentTableRow } from './ShipmentTableRow';

const INITIAL_FILTERS: ShipmentFilters = {
  search: '',
  status: 'All',
  priority: 'All',
  city: 'All',
};

export function MasterShipmentTable() {
  const dispatch = useAppDispatch();
  const [filters, setFilters] = useState<ShipmentFilters>(INITIAL_FILTERS);
  const allShipments = useAppSelector(selectAllShipments);
  const cities = useAppSelector(selectUniqueCities);

  const selectFilteredShipments = useMemo(() => makeSelectFilteredShipments(), []);
  const filteredShipments = useAppSelector((state) =>
    selectFilteredShipments(state, filters),
  );

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.city !== 'All';

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handlePriorityChange = useCallback(
    (shipmentId: string, priority: ShipmentPriority) => {
      dispatch(updateShipmentPriority({ shipmentId, priority }));
      dispatch(
        showNotification({
          message: `Priority updated to ${priority}.`,
          severity: 'success',
        }),
      );
    },
    [dispatch],
  );

  const handleStatusChange = useCallback(
    (shipmentId: string, status: ShipmentStatus) => {
      dispatch(
        updateShipmentStatus({
          shipmentId,
          status,
          fallbackDriverId: resolveActiveDriverId(),
        }),
      );
      dispatch(
        showNotification({
          message: `Shipment status updated to ${status}.`,
          severity: 'info',
        }),
      );
    },
    [dispatch],
  );

  const handleToggleAssign = useCallback(
    (shipment: Shipment) => {
      const isAssigned = shipment.status !== 'Unassigned' && shipment.assignedDriverId !== null;
      if (isAssigned) {
        dispatch(unassignShipment({ shipmentId: shipment.id }));
        dispatch(
          showNotification({
            message: `${shipment.trackingId} unassigned and returned to pool.`,
            severity: 'info',
          }),
        );
      } else {
        dispatch(
          assignShipmentToDriver({
            shipmentId: shipment.id,
            driverId: resolveActiveDriverId(),
          }),
        );
        dispatch(
          showNotification({
            message: `${shipment.trackingId} dispatched to Active Driver Queue.`,
            severity: 'success',
          }),
        );
      }
    },
    [dispatch],
  );

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          sx={{ justifyContent: 'space-between', alignItems: { md: 'center' }, mb: 2.5 }}
        >
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="h6">Master Shipment Table</Typography>
              <Chip
                size="small"
                label={`${filteredShipments.length} / ${allShipments.length}`}
                sx={{ fontWeight: 600 }}
              />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Search, filter, expand manifests, or inline-edit shipment Priority and Status.
            </Typography>
          </Box>

          {hasActiveFilters ? (
            <Button
              size="small"
              variant="outlined"
              startIcon={<FilterAltOffOutlinedIcon fontSize="small" />}
              onClick={handleResetFilters}
            >
              Clear Filters
            </Button>
          ) : null}
        </Stack>

        {/* Search & Combined Filter Bar */}
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={1.5}
          sx={{ mb: 2.5, alignItems: { lg: 'center' } }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Search by Tracking ID (e.g. TRK-1001) or Recipient..."
            value={filters.search}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, search: event.target.value }))
            }
            slotProps={{
              htmlInput: { 'aria-label': 'Search shipments by Tracking ID or Recipient' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: filters.search ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
            sx={{ flex: { lg: 1.5 } }}
          />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ flex: { lg: 1.4 } }}
          >
            <FormControl size="small" fullWidth>
              <InputLabel id="filter-status-label">Status</InputLabel>
              <Select
                labelId="filter-status-label"
                label="Status"
                value={filters.status}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    status: event.target.value as ShipmentFilters['status'],
                  }))
                }
              >
                <MenuItem value="All">All Statuses</MenuItem>
                <MenuItem value="Unassigned">Unassigned</MenuItem>
                <MenuItem value="Out for Delivery">Out for Delivery</MenuItem>
                <MenuItem value="Delivered">Delivered</MenuItem>
                <MenuItem value="Failed">Failed</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel id="filter-priority-label">Priority</InputLabel>
              <Select
                labelId="filter-priority-label"
                label="Priority"
                value={filters.priority}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    priority: event.target.value as ShipmentFilters['priority'],
                  }))
                }
              >
                <MenuItem value="All">All Priorities</MenuItem>
                <MenuItem value="Standard">Standard</MenuItem>
                <MenuItem value="Express">Express</MenuItem>
                <MenuItem value="Fragile">Fragile</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel id="filter-city-label">City</InputLabel>
              <Select
                labelId="filter-city-label"
                label="City"
                value={filters.city}
                onChange={(event) =>
                  setFilters((prev) => ({ ...prev, city: event.target.value }))
                }
              >
                <MenuItem value="All">All Cities</MenuItem>
                {cities.map((city) => (
                  <MenuItem key={city} value={city}>
                    {city}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </Stack>

        {/* Master Table with Horizontal Scroll & Sticky Key Columns */}
        {filteredShipments.length === 0 ? (
          <EmptyState
            title="No matching shipments found"
            description="Try adjusting your search query or clearing one of the Status, Priority, or City filters."
            actionLabel={hasActiveFilters ? 'Reset All Filters' : undefined}
            onAction={hasActiveFilters ? handleResetFilters : undefined}
          />
        ) : (
          <TableContainer
            sx={{
              border: `1px solid ${PALETTE.border}`,
              borderRadius: 2,
              overflowX: 'auto',
              maxWidth: '100%',
            }}
          >
            <Table
              aria-label="Master shipment table"
              sx={{
                minWidth: 1440,
                tableLayout: 'fixed',
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell
                    sx={{
                      position: 'sticky',
                      left: 0,
                      zIndex: 4,
                      backgroundColor: '#F8FAFC',
                      width: 132,
                      minWidth: 132,
                      maxWidth: 132,
                      boxShadow: '2px 0 6px -2px rgba(15, 23, 42, 0.08)',
                    }}
                  >
                    Tracking ID
                  </TableCell>
                  <TableCell sx={{ width: 200, minWidth: 200 }}>Recipient</TableCell>
                  <TableCell sx={{ width: 220, minWidth: 220 }}>Full Street Address</TableCell>
                  <TableCell sx={{ width: 165, minWidth: 165 }}>City / Postal</TableCell>
                  <TableCell sx={{ width: 245, minWidth: 245 }}>Manifest Summary</TableCell>
                  <TableCell align="right" sx={{ width: 115, minWidth: 115 }}>
                    COD Total
                  </TableCell>
                  <TableCell sx={{ width: 145, minWidth: 145 }}>Priority</TableCell>
                  <TableCell sx={{ width: 175, minWidth: 175 }}>Status</TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      position: 'sticky',
                      right: 0,
                      zIndex: 4,
                      backgroundColor: '#F8FAFC',
                      width: 120,
                      minWidth: 120,
                      maxWidth: 120,
                      boxShadow: '-2px 0 6px -2px rgba(15, 23, 42, 0.08)',
                    }}
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredShipments.map((shipment) => (
                  <ShipmentTableRow
                    key={shipment.id}
                    shipment={shipment}
                    onPriorityChange={handlePriorityChange}
                    onStatusChange={handleStatusChange}
                    onToggleAssign={handleToggleAssign}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
}
