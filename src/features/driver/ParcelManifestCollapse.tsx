import {
  Box,
  Collapse,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { PALETTE } from '../../theme/theme';
import type { ManifestItem } from '../../types/shipment';
import { formatCurrency } from '../../utils/formatters';

interface ParcelManifestCollapseProps {
  open: boolean;
  items: ManifestItem[];
  codAmount: number;
  trackingId: string;
}

export function ParcelManifestCollapse({
  open,
  items,
  codAmount,
  trackingId,
}: ParcelManifestCollapseProps) {
  return (
    <Collapse in={open} timeout="auto" unmountOnExit>
      <Divider />
      <Box sx={{ px: { xs: 2, sm: 3 }, py: 2, bgcolor: '#F8FAFC' }}>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mb: 1,
            fontWeight: 700,
            color: PALETTE.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          Parcel Manifest Details ({items.length}{' '}
          {items.length === 1 ? 'Item' : 'Items'})
        </Typography>

        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small" aria-label={`Parcel manifest for ${trackingId}`}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ pl: 0 }}>Product Title</TableCell>
                <TableCell align="right">Qty</TableCell>
                <TableCell align="right">Unit Price</TableCell>
                <TableCell align="right" sx={{ pr: 0 }}>
                  Subtotal
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} sx={{ pl: 0, color: 'text.secondary' }}>
                    No line items recorded in manifest.
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={`${trackingId}-${item.id}`}>
                    <TableCell sx={{ pl: 0, fontWeight: 500 }}>{item.title}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {item.quantity}
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(item.price)}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ pr: 0, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
                    >
                      {formatCurrency(item.subtotal)}
                    </TableCell>
                  </TableRow>
                ))
              )}
              <TableRow>
                <TableCell colSpan={3} align="right" sx={{ borderBottom: 'none', fontWeight: 700 }}>
                  COD Collectible Total
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    pr: 0,
                    borderBottom: 'none',
                    fontWeight: 700,
                    color: PALETTE.primaryNavy,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatCurrency(codAmount)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      </Box>
    </Collapse>
  );
}
