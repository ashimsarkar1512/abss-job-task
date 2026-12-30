import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Chip, type ChipProps } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { ReactElement } from 'react';
import { PALETTE } from '../../theme/theme';
import type { ShipmentStatus } from '../../types/shipment';

interface StatusChipProps {
  status: ShipmentStatus;
  size?: ChipProps['size'];
}

const STATUS_CONFIG: Record<
  ShipmentStatus,
  { color: string; bg: string; icon: ReactElement }
> = {
  Unassigned: {
    color: PALETTE.textSecondary,
    bg: alpha(PALETTE.textSecondary, 0.1),
    icon: <HourglassEmptyIcon sx={{ fontSize: 15 }} />,
  },
  'Out for Delivery': {
    color: PALETTE.primaryTealDark,
    bg: alpha(PALETTE.primaryTeal, 0.12),
    icon: <LocalShippingOutlinedIcon sx={{ fontSize: 15 }} />,
  },
  Delivered: {
    color: PALETTE.success,
    bg: alpha(PALETTE.success, 0.12),
    icon: <CheckCircleOutlineIcon sx={{ fontSize: 15 }} />,
  },
  Failed: {
    color: PALETTE.danger,
    bg: alpha(PALETTE.danger, 0.12),
    icon: <ErrorOutlineIcon sx={{ fontSize: 15 }} />,
  },
};

export function StatusChip({ status, size = 'small' }: StatusChipProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Chip
      size={size}
      icon={config.icon}
      label={status}
      sx={{
        color: config.color,
        backgroundColor: config.bg,
        border: `1px solid ${alpha(config.color, 0.25)}`,
        fontWeight: 600,
        fontSize: size === 'small' ? '0.75rem' : '0.8125rem',
        '& .MuiChip-icon': {
          color: config.color,
        },
      }}
    />
  );
}
