import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Shipment } from '../../types/shipment';

const failureSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, 'Please provide a brief failure reason (at least 3 characters).')
    .max(250, 'Reason cannot exceed 250 characters.'),
});

type FailureFormValues = z.infer<typeof failureSchema>;

interface FailureReasonDialogProps {
  shipment: Shipment | null;
  onClose: () => void;
  onSubmitReason: (shipmentId: string, reason: string) => void;
}

export function FailureReasonDialog({
  shipment,
  onClose,
  onSubmitReason,
}: FailureReasonDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FailureFormValues>({
    resolver: zodResolver(failureSchema),
    defaultValues: { reason: '' },
  });

  useEffect(() => {
    if (shipment) {
      reset({ reason: shipment.driverNote || '' });
    }
  }, [shipment, reset]);

  const handleFormSubmit = (values: FailureFormValues) => {
    if (!shipment) {
      return;
    }
    onSubmitReason(shipment.id, values.reason.trim());
    reset({ reason: '' });
  };

  return (
    <Dialog
      open={Boolean(shipment)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="failure-dialog-title"
    >
      <DialogTitle id="failure-dialog-title">
        Report Failed Delivery {shipment ? `(${shipment.trackingId})` : ''}
      </DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
        <DialogContent sx={{ pt: 1 }}>
          <DialogContentText sx={{ mb: 2, fontSize: '0.875rem' }}>
            Record why this stop could not be completed. This note is saved to Redux and visible
            to the Dispatch Manager.
          </DialogContentText>

          <Controller
            name="reason"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                autoFocus
                fullWidth
                multiline
                minRows={3}
                label="Failure Reason / Driver Note"
                placeholder="e.g., Customer unavailable, security gate locked..."
                error={Boolean(errors.reason)}
                helperText={errors.reason?.message}
              />
            )}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="error">
            Save Failure Note
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
