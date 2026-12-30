import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { EmptyState } from '../../components/common/EmptyState';
import { PALETTE } from '../../theme/theme';
import type { Shipment } from '../../types/shipment';
import { formatCurrency } from '../../utils/formatters';
import { selectAuthUser } from '../auth/authSelectors';
import {
  makeSelectDriverShipments,
  selectShipmentById,
} from '../shipments/shipmentsSelectors';
import {
  markShipmentDelivered,
  markShipmentFailed,
  reorderDriverRoute,
} from '../shipments/shipmentsSlice';
import { showNotification } from '../ui/uiSlice';
import { FailureReasonDialog } from './FailureReasonDialog';
import { RouteStopCard } from './RouteStopCard';

export function SortableRouteList() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const selectDriverShipments = useMemo(() => makeSelectDriverShipments(), []);
  const assignedShipments = useAppSelector((state) =>
    selectDriverShipments(state, user?.uid ?? null),
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const [failTarget, setFailTarget] = useState<Shipment | null>(null);
  const activeShipment = useAppSelector((state) =>
    activeId ? selectShipmentById(state, activeId) : undefined,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const shipmentIds = assignedShipments.map((s) => s.id);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    const oldIndex = shipmentIds.indexOf(String(active.id));
    const newIndex = shipmentIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) {
      return;
    }
    const reordered = arrayMove(shipmentIds, oldIndex, newIndex);
    dispatch(reorderDriverRoute({ orderedIds: reordered }));
    dispatch(
      showNotification({
        message: 'Delivery route sequence updated and persisted.',
        severity: 'info',
      }),
    );
  };

  const handleMarkDelivered = (shipment: Shipment) => {
    dispatch(markShipmentDelivered({ shipmentId: shipment.id }));
    dispatch(
      showNotification({
        message: `${shipment.trackingId} marked as Delivered (${formatCurrency(shipment.codAmount)} collected).`,
        severity: 'success',
      }),
    );
  };

  const handleSubmitFailure = (shipmentId: string, reason: string) => {
    dispatch(markShipmentFailed({ shipmentId, reason }));
    setFailTarget(null);
    dispatch(
      showNotification({
        message: 'Delivery marked as Failed and driver note saved.',
        severity: 'warning',
      }),
    );
  };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 2 }}
      >
        <Box>
          <Typography variant="h6">
            My Assigned Route Sequence (Drag &amp; Drop to Reorder)
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Synced live with Redux Store &bull; Reorder stops or inspect parcel manifests
            below.
          </Typography>
        </Box>
      </Stack>

      {assignedShipments.length === 0 ? (
        <EmptyState
          icon={<LocalShippingOutlinedIcon />}
          title="No assigned deliveries yet"
          description="Your queue is currently empty. Ask the Dispatch Manager (/admin) to assign shipments to your route."
        />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={shipmentIds} strategy={verticalListSortingStrategy}>
            <Stack spacing={2}>
              {assignedShipments.map((shipment, index) => (
                <RouteStopCard
                  key={shipment.id}
                  shipment={shipment}
                  stopNumber={index + 1}
                  onMarkDelivered={handleMarkDelivered}
                  onRequestFail={(target) => setFailTarget(target)}
                />
              ))}
            </Stack>
          </SortableContext>

          <DragOverlay>
            {activeShipment ? (
              <Paper
                elevation={4}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: `1.5px solid ${PALETTE.primaryTeal}`,
                  bgcolor: '#FFFFFF',
                  boxShadow: '0 14px 30px rgba(15, 23, 42, 0.16)',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {activeShipment.trackingId} &mdash; {activeShipment.recipient}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {activeShipment.streetAddress}, {activeShipment.city}
                </Typography>
              </Paper>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <FailureReasonDialog
        shipment={failTarget}
        onClose={() => setFailTarget(null)}
        onSubmitReason={handleSubmitFailure}
      />
    </Box>
  );
}
