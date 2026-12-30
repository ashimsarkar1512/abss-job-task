import AddTaskIcon from '@mui/icons-material/AddTask';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import PersonRemoveOutlinedIcon from '@mui/icons-material/PersonRemoveOutlined';
import {
  Alert,
  Box,
  Chip,
  Collapse,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  type SelectChangeEvent,
} from '@mui/material';
import { memo, useState } from 'react';
import { TruncatedText } from '../../components/common/TruncatedText';
import { PALETTE } from '../../theme/theme';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import {
  formatCityPostal,
  formatCurrency,
  formatFullAddress,
  summarizeManifest,
} from '../../utils/formatters';

interface ShipmentTableRowProps {
  shipment: Shipment;
  onPriorityChange: (shipmentId: string, priority: ShipmentPriority) => void;
  onStatusChange: (shipmentId: string, status: ShipmentStatus) => void;
  onToggleAssign: (shipment: Shipment) => void;
}

const PRIORITIES: ShipmentPriority[] = ['Standard', 'Express', 'Fragile'];
const STATUSES: ShipmentStatus[] = [
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
];

const PRIORITY_DOT_COLOR: Record<ShipmentPriority, string> = {
  Standard: PALETTE.primaryNavy,
  Express: PALETTE.primaryTeal,
  Fragile: PALETTE.warning,
};

const STATUS_DOT_COLOR: Record<ShipmentStatus, string> = {
  Unassigned: PALETTE.textSecondary,
  'Out for Delivery': PALETTE.primaryTeal,
  Delivered: PALETTE.success,
  Failed: PALETTE.danger,
};

export const ShipmentTableRow = memo(function ShipmentTableRow({
  shipment,
  onPriorityChange,
  onStatusChange,
  onToggleAssign,
}: ShipmentTableRowProps) {
  const [expanded, setExpanded] = useState(false);

  const manifestSummary = summarizeManifest(shipment.manifestItems);
  const manifestTooltip =
    shipment.manifestItems.length > 0
      ? shipment.manifestItems
          .map((item) => `${item.quantity}x ${item.title} (${formatCurrency(item.subtotal)})`)
          .join(' • ')
      : 'No parcel items';

  const isAssigned = shipment.status !== 'Unassigned' && shipment.assignedDriverId !== null;

  const handlePrioritySelect = (event: SelectChangeEvent<ShipmentPriority>) => {
    onPriorityChange(shipment.id, event.target.value as ShipmentPriority);
  };

  const handleStatusSelect = (event: SelectChangeEvent<ShipmentStatus>) => {
    onStatusChange(shipment.id, event.target.value as ShipmentStatus);
  };

  return (
    <>
      <TableRow
        hover
        sx={{
          height: 56,
          '& > td': {
            py: 1,
            height: 56,
            verticalAlign: 'middle',
          },
          '&:hover > td.sticky-cell': {
            backgroundColor: '#F8FAFC',
          },
        }}
      >
        {/* 1. Sticky Left: Tracking ID */}
        <TableCell
          className="sticky-cell"
          sx={{
            position: 'sticky',
            left: 0,
            zIndex: 2,
            backgroundColor: '#FFFFFF',
            width: 132,
            minWidth: 132,
            maxWidth: 132,
            boxShadow: '2px 0 6px -2px rgba(15, 23, 42, 0.08)',
          }}
        >
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Typography
              variant="body2"
              color="primary.main"
              noWrap
              sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {shipment.trackingId}
            </Typography>
          </Stack>
        </TableCell>

        {/* 2. Recipient */}
        <TableCell sx={{ width: 200, minWidth: 200, maxWidth: 200 }}>
          <TruncatedText
            text={`${shipment.recipient} — ${shipment.company}`}
            tooltipTitle={`${shipment.recipient} (${shipment.company}) • ${shipment.phone}`}
            variant="body2"
            color="text.primary"
            sx={{ fontWeight: 600 }}
          />
        </TableCell>

        {/* 3. Full Street Address */}
        <TableCell sx={{ width: 220, minWidth: 220, maxWidth: 220 }}>
          <TruncatedText
            text={shipment.streetAddress}
            tooltipTitle={formatFullAddress(shipment)}
            variant="body2"
            color="text.secondary"
          />
        </TableCell>

        {/* 4. City / Postal Code */}
        <TableCell sx={{ width: 165, minWidth: 165, maxWidth: 165 }}>
          <TruncatedText
            text={formatCityPostal(shipment)}
            variant="body2"
            color="text.secondary"
          />
        </TableCell>

        {/* 5. Manifest Items Summary */}
        <TableCell sx={{ width: 245, minWidth: 245, maxWidth: 245 }}>
          <TruncatedText
            text={manifestSummary}
            tooltipTitle={manifestTooltip}
            variant="body2"
            color="text.secondary"
          />
        </TableCell>

        {/* 6. COD Total */}
        <TableCell
          align="right"
          sx={{
            width: 115,
            minWidth: 115,
            maxWidth: 115,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatCurrency(shipment.codAmount)}
        </TableCell>

        {/* 7. Inline Editable Priority */}
        <TableCell sx={{ width: 145, minWidth: 145, maxWidth: 145 }}>
          <Select<ShipmentPriority>
            size="small"
            fullWidth
            value={shipment.priority}
            onChange={handlePrioritySelect}
            inputProps={{ 'aria-label': `Priority for ${shipment.trackingId}` }}
            sx={{ fontSize: '0.8rem', height: 34 }}
            renderValue={(selected) => (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: PRIORITY_DOT_COLOR[selected],
                    flexShrink: 0,
                  }}
                />
                <span>{selected}</span>
              </Stack>
            )}
          >
            {PRIORITIES.map((option) => (
              <MenuItem key={option} value={option} sx={{ fontSize: '0.84rem' }}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </TableCell>

        {/* 8. Inline Editable Status */}
        <TableCell sx={{ width: 175, minWidth: 175, maxWidth: 175 }}>
          <Select<ShipmentStatus>
            size="small"
            fullWidth
            value={shipment.status}
            onChange={handleStatusSelect}
            inputProps={{ 'aria-label': `Status for ${shipment.trackingId}` }}
            sx={{ fontSize: '0.8rem', height: 34 }}
            renderValue={(selected) => (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: STATUS_DOT_COLOR[selected],
                    flexShrink: 0,
                  }}
                />
                <span>{selected}</span>
              </Stack>
            )}
          >
            {STATUSES.map((option) => (
              <MenuItem key={option} value={option} sx={{ fontSize: '0.84rem' }}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </TableCell>

        {/* 9. Sticky Right: Actions */}
        <TableCell
          align="center"
          className="sticky-cell"
          sx={{
            position: 'sticky',
            right: 0,
            zIndex: 2,
            backgroundColor: '#FFFFFF',
            width: 120,
            minWidth: 120,
            maxWidth: 120,
            boxShadow: '-2px 0 6px -2px rgba(15, 23, 42, 0.08)',
          }}
        >
          <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center', alignItems: 'center' }}>
            <Tooltip title={expanded ? 'Hide manifest details' : 'View manifest details'}>
              <IconButton
                size="small"
                aria-label={`${expanded ? 'Collapse' : 'Expand'} manifest for ${shipment.trackingId}`}
                onClick={() => setExpanded((prev) => !prev)}
                color={expanded ? 'secondary' : 'default'}
              >
                {expanded ? (
                  <KeyboardArrowUpIcon fontSize="small" />
                ) : (
                  <KeyboardArrowDownIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
            <Tooltip
              title={isAssigned ? 'Unassign from driver queue' : 'Assign to driver queue'}
            >
              <IconButton
                size="small"
                aria-label={`${isAssigned ? 'Unassign' : 'Assign'} ${shipment.trackingId}`}
                onClick={() => onToggleAssign(shipment)}
                color={isAssigned ? 'default' : 'secondary'}
              >
                {isAssigned ? (
                  <PersonRemoveOutlinedIcon fontSize="small" />
                ) : (
                  <AddTaskIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Stack>
        </TableCell>
      </TableRow>

      {/* Expandable Nested Parcel Manifest Row */}
      <TableRow>
        <TableCell colSpan={9} sx={{ p: 0, borderBottom: expanded ? undefined : 'none' }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box
              sx={{
                px: 3,
                py: 2,
                bgcolor: '#F8FAFC',
                borderTop: `1px solid ${PALETTE.border}`,
              }}
            >
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                sx={{ justifyContent: 'space-between', mb: 1.5 }}
              >
                <Box>
                  <Typography variant="subtitle2" color="text.primary">
                    Parcel Manifest &amp; Delivery Contact — {shipment.trackingId}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Recipient: {shipment.recipient} ({shipment.company}) &bull; Phone:{' '}
                    {shipment.phone} &bull; Address: {formatFullAddress(shipment)}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Chip
                    size="small"
                    label={`${shipment.manifestItems.length} Line Items`}
                    variant="outlined"
                  />
                  <Chip
                    size="small"
                    color="secondary"
                    label={`COD Total: ${formatCurrency(shipment.codAmount)}`}
                  />
                </Stack>
              </Stack>

              {shipment.driverNote ? (
                <Alert severity="error" sx={{ mb: 1.5, py: 0.25 }}>
                  <strong>Driver Note:</strong> {shipment.driverNote}
                </Alert>
              ) : null}

              <Table size="small" aria-label={`Manifest for ${shipment.trackingId}`}>
                <TableHead>
                  <TableRow>
                    <TableCell>Product Title</TableCell>
                    <TableCell align="right">Qty</TableCell>
                    <TableCell align="right">Unit Price</TableCell>
                    <TableCell align="right">Subtotal</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {shipment.manifestItems.map((item) => (
                    <TableRow key={`${shipment.id}-${item.id}`}>
                      <TableCell>{item.title}</TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                      <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrency(item.price)}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
                      >
                        {formatCurrency(item.subtotal)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
});
