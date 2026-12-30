import BoltIcon from '@mui/icons-material/Bolt';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Chip, type ChipProps } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { ReactElement } from 'react';
import { PALETTE } from '../../theme/theme';
import type { ShipmentPriority } from '../../types/shipment';

interface PriorityChipProps {
  priority: ShipmentPriority;
  size?: ChipProps['size'];
}

const PRIORITY_CONFIG: Record<
  ShipmentPriority,
  { color: string; bg: string; icon: ReactElement }
> = {
  Standard: {
    color: PALETTE.primaryNavy,
    bg: alpha(PALETTE.primaryNavy, 0.08),
    icon: <Inventory2OutlinedIcon sx={{ fontSize: 14 }} />,
  },
  Express: {
    color: PALETTE.primaryTealDark,
    bg: alpha(PALETTE.primaryTeal, 0.12),
    icon: <BoltIcon sx={{ fontSize: 15 }} />,
  },
  Fragile: {
    color: '#B45309',
    bg: alpha(PALETTE.warning, 0.16),
    icon: <WarningAmberIcon sx={{ fontSize: 15 }} />,
  },
};

export function PriorityChip({ priority, size = 'small' }: PriorityChipProps) {
  const config = PRIORITY_CONFIG[priority];

  return (
    <Chip
      size={size}
      icon={config.icon}
      label={priority}
      sx={{
        color: config.color,
        backgroundColor: config.bg,
        border: `1px solid ${alpha(config.color, 0.24)}`,
        fontWeight: 600,
        fontSize: size === 'small' ? '0.75rem' : '0.8125rem',
        '& .MuiChip-icon': {
          color: config.color,
        },
      }}
    />
  );
}
