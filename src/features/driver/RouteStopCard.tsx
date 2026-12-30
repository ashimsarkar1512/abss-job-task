import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState } from 'react';
import { PriorityChip } from '../../components/common/PriorityChip';
import { StatusChip } from '../../components/common/StatusChip';
import { TruncatedText } from '../../components/common/TruncatedText';
import { PALETTE } from '../../theme/theme';
import type { Shipment } from '../../types/shipment';
import { formatCurrency, formatFullAddress } from '../../utils/formatters';
import { ParcelManifestCollapse } from './ParcelManifestCollapse';

interface RouteStopCardProps {
  shipment: Shipment;
  stopNumber: number;
  onMarkDelivered: (shipment: Shipment) => void;
  onRequestFail: (shipment: Shipment) => void;
}

export function RouteStopCard({
  shipment,
  stopNumber,
  onMarkDelivered,
  onRequestFail,
}: RouteStopCardProps) {
  const [manifestOpen, setManifestOpen] = useState(stopNumber === 1);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: shipment.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const fullAddress = formatFullAddress(shipment);
  const isDelivered = shipment.status === 'Delivered';
  const isFailed = shipment.status === 'Failed';

  return (
    <Card
      ref={setNodeRef}
      style={style}
      sx={{
        overflow: 'hidden',
        borderColor: isDragging
          ? PALETTE.primaryTeal
          : isDelivered
            ? alpha(PALETTE.success, 0.35)
            : isFailed
              ? alpha(PALETTE.danger, 0.35)
              : PALETTE.border,
        boxShadow: isDragging
          ? '0 12px 28px rgba(15, 23, 42, 0.14)'
          : '0 1px 3px rgba(15, 23, 42, 0.05)',
      }}
    >
      <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { md: 'center' } }}
        >
          {/* Left: Drag Handle + Route Sequence + Stop Details */}
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', minWidth: 0, flexGrow: 1 }}>
            <IconButton
              size="small"
              aria-label={`Reorder stop ${stopNumber} (${shipment.trackingId})`}
              {...attributes}
              {...listeners}
              sx={{
                mt: 0.25,
                cursor: 'grab',
                touchAction: 'none',
                color: PALETTE.textSecondary,
                '&:active': { cursor: 'grabbing' },
              }}
            >
              <DragIndicatorIcon fontSize="small" />
            </IconButton>

            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                bgcolor: isDelivered
                  ? PALETTE.success
                  : isFailed
                    ? PALETTE.danger
                    : PALETTE.primaryTeal,
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.84rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                mt: 0.25,
              }}
            >
              {stopNumber}
            </Box>

            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 700 }}>
                  {shipment.trackingId}
                </Typography>
                <Typography variant="subtitle1" noWrap>
                  {shipment.recipient}
                </Typography>
                <PriorityChip priority={shipment.priority} />
                <StatusChip status={shipment.status} />
                <Chip
                  size="small"
                  label={`COD: ${formatCurrency(shipment.codAmount)}`}
                  sx={{
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                    bgcolor: '#F1F5F9',
                    color: PALETTE.primaryNavy,
                  }}
                />
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 0.5, sm: 2 }}
                sx={{ mt: 1, alignItems: { sm: 'center' } }}
              >
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                  <LocationOnOutlinedIcon
                    sx={{ fontSize: 16, color: PALETTE.textSecondary, flexShrink: 0 }}
                  />
                  <TruncatedText
                    text={fullAddress}
                    variant="body2"
                    color="text.secondary"
                    sx={{ maxWidth: { xs: 260, sm: 380, md: 460 } }}
                  />
                </Stack>

                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', flexShrink: 0 }}>
                  <BusinessOutlinedIcon sx={{ fontSize: 15, color: PALETTE.textSecondary }} />
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {shipment.company}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', flexShrink: 0 }}>
                  <PhoneOutlinedIcon sx={{ fontSize: 15, color: PALETTE.textSecondary }} />
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {shipment.phone}
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          </Stack>

          {/* Right: Manifest Toggle & Delivery Execution Chips */}
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              alignItems: 'center',
              flexWrap: 'wrap',
              flexShrink: 0,
              justifyContent: { xs: 'flex-end', md: 'flex-end' },
            }}
          >
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              endIcon={manifestOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
              onClick={() => setManifestOpen((prev) => !prev)}
              sx={{
                borderColor: PALETTE.border,
                color: PALETTE.textPrimary,
                bgcolor: '#FAFBFD',
              }}
            >
              Manifest ({shipment.manifestItems.length})
            </Button>

            <Chip
              clickable
              icon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
              label={isDelivered ? 'Delivered' : 'Deliver'}
              onClick={() => {
                if (!isDelivered) {
                  onMarkDelivered(shipment);
                }
              }}
              sx={{
                fontWeight: 700,
                px: 0.5,
                height: 32,
                bgcolor: isDelivered ? PALETTE.success : alpha(PALETTE.success, 0.12),
                color: isDelivered ? '#FFFFFF' : PALETTE.success,
                border: `1px solid ${alpha(PALETTE.success, 0.35)}`,
                '& .MuiChip-icon': {
                  color: isDelivered ? '#FFFFFF' : PALETTE.success,
                },
                '&:hover': {
                  bgcolor: isDelivered ? PALETTE.success : alpha(PALETTE.success, 0.2),
                },
              }}
            />

            <Chip
              clickable
              icon={<ErrorOutlineIcon sx={{ fontSize: 16 }} />}
              label={isFailed ? 'Failed' : 'Fail'}
              onClick={() => onRequestFail(shipment)}
              sx={{
                fontWeight: 700,
                px: 0.5,
                height: 32,
                bgcolor: isFailed ? PALETTE.danger : alpha(PALETTE.danger, 0.1),
                color: isFailed ? '#FFFFFF' : PALETTE.danger,
                border: `1px solid ${alpha(PALETTE.danger, 0.32)}`,
                '& .MuiChip-icon': {
                  color: isFailed ? '#FFFFFF' : PALETTE.danger,
                },
                '&:hover': {
                  bgcolor: isFailed ? PALETTE.danger : alpha(PALETTE.danger, 0.18),
                },
              }}
            />
          </Stack>
        </Stack>

        {isDelivered ? (
          <Alert severity="success" sx={{ mt: 1.5, py: 0.25 }}>
            Delivered &bull; COD {formatCurrency(shipment.codAmount)} collected and cleared from
            pending balance.
          </Alert>
        ) : null}

        {isFailed && shipment.driverNote ? (
          <Alert severity="error" sx={{ mt: 1.5, py: 0.25 }}>
            <strong>Delivery Failed:</strong> {shipment.driverNote}
          </Alert>
        ) : null}
      </Box>

      <ParcelManifestCollapse
        open={manifestOpen}
        items={shipment.manifestItems}
        codAmount={shipment.codAmount}
        trackingId={shipment.trackingId}
      />
    </Card>
  );
}
