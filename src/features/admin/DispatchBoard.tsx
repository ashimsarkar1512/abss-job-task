import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutlineOutlined';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState, type ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { DEMO_ACCOUNTS, resolveActiveDriverId } from '../../services/firebase';
import { PALETTE } from '../../theme/theme';
import type { Shipment } from '../../types/shipment';
import { formatCityPostal, formatCurrency } from '../../utils/formatters';
import { PriorityChip } from '../../components/common/PriorityChip';
import { StatusChip } from '../../components/common/StatusChip';
import { TruncatedText } from '../../components/common/TruncatedText';
import {
  selectActiveDriverQueue,
  selectShipmentById,
  selectUnassignedShipments,
} from '../shipments/shipmentsSelectors';
import {
  assignShipmentToDriver,
  reorderDriverRoute,
  unassignShipment,
} from '../shipments/shipmentsSlice';
import { showNotification } from '../ui/uiSlice';

const POOL_CONTAINER_ID = 'unassigned-pool';
const QUEUE_CONTAINER_ID = 'driver-queue';

interface DispatchCardProps {
  shipment: Shipment;
  variant: 'pool' | 'queue';
  routeIndex?: number;
  onQuickAction: (shipment: Shipment) => void;
}

function SortableDispatchCard({
  shipment,
  variant,
  routeIndex,
  onQuickAction,
}: DispatchCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: shipment.id,
      data: {
        container: variant === 'pool' ? POOL_CONTAINER_ID : QUEUE_CONTAINER_ID,
        shipment,
      },
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  };

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: '#FFFFFF',
        borderColor: isDragging ? PALETTE.primaryTeal : PALETTE.border,
        '&:hover': {
          borderColor: '#CBD5E1',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
        },
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <IconButton
          size="small"
          aria-label={`Drag ${shipment.trackingId}`}
          {...attributes}
          {...listeners}
          sx={{
            cursor: 'grab',
            color: PALETTE.textSecondary,
            touchAction: 'none',
            p: 0.5,
            '&:active': { cursor: 'grabbing' },
          }}
        >
          <DragIndicatorIcon fontSize="small" />
        </IconButton>

        {variant === 'queue' && typeof routeIndex === 'number' ? (
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              bgcolor: PALETTE.primaryTeal,
              color: '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {routeIndex + 1}
          </Box>
        ) : null}

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
              {shipment.trackingId}
            </Typography>
            <Typography variant="body2" color="text.primary" noWrap sx={{ fontWeight: 600 }}>
              {shipment.recipient}
            </Typography>
            {variant === 'queue' ? <StatusChip status={shipment.status} /> : null}
          </Stack>

          <TruncatedText
            variant="caption"
            color="text.secondary"
            text={`${shipment.streetAddress}, ${formatCityPostal(shipment)}`}
            sx={{ mt: 0.25 }}
          />
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
          <PriorityChip priority={shipment.priority} />
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', minWidth: 56, textAlign: 'right' }}
          >
            {formatCurrency(shipment.codAmount)}
          </Typography>
          <Tooltip
            title={
              variant === 'pool'
                ? 'Assign to Active Driver Queue'
                : 'Return to Unassigned Pool'
            }
          >
            <IconButton
              size="small"
              color={variant === 'pool' ? 'secondary' : 'default'}
              aria-label={
                variant === 'pool'
                  ? `Assign ${shipment.trackingId}`
                  : `Unassign ${shipment.trackingId}`
              }
              onClick={() => onQuickAction(shipment)}
            >
              {variant === 'pool' ? (
                <AddCircleOutlineIcon fontSize="small" />
              ) : (
                <RemoveCircleOutlineIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Paper>
  );
}

interface DroppableColumnProps {
  id: string;
  title: string;
  subtitle: string;
  count: number;
  badgeColor: string;
  children: ReactNode;
  isEmpty: boolean;
  emptyText: string;
}

function DroppableColumn({
  id,
  title,
  subtitle,
  count,
  badgeColor,
  children,
  isEmpty,
  emptyText,
}: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { container: id },
  });

  return (
    <Card
      sx={{
        height: '100%',
        borderColor: isOver ? PALETTE.primaryTeal : PALETTE.border,
        bgcolor: isOver ? alpha(PALETTE.primaryTeal, 0.03) : '#FFFFFF',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
        >
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="subtitle1">{title}</Typography>
              <Chip
                size="small"
                label={count}
                sx={{
                  height: 22,
                  minWidth: 28,
                  fontWeight: 700,
                  bgcolor: alpha(badgeColor, 0.12),
                  color: badgeColor,
                }}
              />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          </Box>
        </Stack>

        <Box
          ref={setNodeRef}
          sx={{
            minHeight: 280,
            maxHeight: 420,
            overflowY: 'auto',
            p: 1,
            borderRadius: 2,
            bgcolor: '#F8FAFC',
            border: `1px dashed ${isOver ? PALETTE.primaryTeal : PALETTE.border}`,
          }}
        >
          {isEmpty ? (
            <Box
              sx={{
                minHeight: 256,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                px: 2,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {emptyText}
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1}>{children}</Stack>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

export function DispatchBoard() {
  const dispatch = useAppDispatch();
  const unassigned = useAppSelector(selectUnassignedShipments);
  const driverQueue = useAppSelector(selectActiveDriverQueue);
  const [activeId, setActiveId] = useState<string | null>(null);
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

  const unassignedIds = unassigned.map((item) => item.id);
  const queueIds = driverQueue.map((item) => item.id);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleAssignQuick = (shipment: Shipment) => {
    const driverId = resolveActiveDriverId();
    dispatch(assignShipmentToDriver({ shipmentId: shipment.id, driverId }));
    dispatch(
      showNotification({
        message: `${shipment.trackingId} assigned to driver queue (Out for Delivery).`,
        severity: 'success',
      }),
    );
  };

  const handleUnassignQuick = (shipment: Shipment) => {
    dispatch(unassignShipment({ shipmentId: shipment.id }));
    dispatch(
      showNotification({
        message: `${shipment.trackingId} returned to unassigned pool.`,
        severity: 'info',
      }),
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) {
      return;
    }

    const draggedId = String(active.id);
    const overId = String(over.id);

    const activeInPool = unassignedIds.includes(draggedId);
    const activeInQueue = queueIds.includes(draggedId);
    const overIsPool = overId === POOL_CONTAINER_ID || unassignedIds.includes(overId);
    const overIsQueue = overId === QUEUE_CONTAINER_ID || queueIds.includes(overId);

    const driverId = resolveActiveDriverId();

    // Pool -> Driver Queue
    if (activeInPool && overIsQueue) {
      const targetIndex = queueIds.indexOf(overId);
      dispatch(
        assignShipmentToDriver({
          shipmentId: draggedId,
          driverId,
          targetIndex: targetIndex >= 0 ? targetIndex : undefined,
        }),
      );
      dispatch(
        showNotification({
          message: 'Shipment assigned to Active Driver Queue.',
          severity: 'success',
        }),
      );
      return;
    }

    // Driver Queue -> Pool
    if (activeInQueue && overIsPool) {
      dispatch(unassignShipment({ shipmentId: draggedId }));
      dispatch(
        showNotification({
          message: 'Shipment unassigned and moved back to pool.',
          severity: 'info',
        }),
      );
      return;
    }

    // Reorder inside Driver Queue
    if (activeInQueue && overIsQueue && draggedId !== overId) {
      const oldIndex = queueIds.indexOf(draggedId);
      const newIndex = queueIds.indexOf(overId);
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(queueIds, oldIndex, newIndex);
        dispatch(reorderDriverRoute({ orderedIds: reordered }));
        dispatch(
          showNotification({
            message: 'Driver route sequence updated.',
            severity: 'info',
          }),
        );
      }
    }
  };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 2 }}
      >
        <Box>
          <Typography variant="h6">Split-Screen Drag-and-Drop Dispatch Board</Typography>
          <Typography variant="body2" color="text.secondary">
            Drag parcels between the Unassigned Pool and Active Driver Queue — changes sync
            immediately to <code>/workspace</code>.
          </Typography>
        </Box>
      </Stack>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <SortableContext items={unassignedIds} strategy={verticalListSortingStrategy}>
              <DroppableColumn
                id={POOL_CONTAINER_ID}
                title="Unassigned Shipments Pool"
                subtitle="Drag to Driver Queue or click + to assign"
                count={unassigned.length}
                badgeColor={PALETTE.primaryNavy}
                isEmpty={unassigned.length === 0}
                emptyText="All shipments are currently assigned. Drop a shipment here to unassign it."
              >
                {unassigned.map((shipment) => (
                  <SortableDispatchCard
                    key={shipment.id}
                    shipment={shipment}
                    variant="pool"
                    onQuickAction={handleAssignQuick}
                  />
                ))}
              </DroppableColumn>
            </SortableContext>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <SortableContext items={queueIds} strategy={verticalListSortingStrategy}>
              <DroppableColumn
                id={QUEUE_CONTAINER_ID}
                title="Active Driver Queue"
                subtitle={`Assigned to ${DEMO_ACCOUNTS.driverEmail} • Drag to reorder route`}
                count={driverQueue.length}
                badgeColor={PALETTE.primaryTeal}
                isEmpty={driverQueue.length === 0}
                emptyText="Drop unassigned shipments here to dispatch them to the active driver."
              >
                {driverQueue.map((shipment, index) => (
                  <SortableDispatchCard
                    key={shipment.id}
                    shipment={shipment}
                    variant="queue"
                    routeIndex={index}
                    onQuickAction={handleUnassignQuick}
                  />
                ))}
              </DroppableColumn>
            </SortableContext>
          </Grid>
        </Grid>

        <DragOverlay>
          {activeShipment ? (
            <Paper
              elevation={4}
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: `1.5px solid ${PALETTE.primaryTeal}`,
                bgcolor: '#FFFFFF',
                minWidth: 280,
                boxShadow: '0 14px 32px rgba(15, 23, 42, 0.18)',
              }}
            >
              <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                <DragIndicatorIcon fontSize="small" color="secondary" />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
                    {activeShipment.trackingId}
                  </Typography>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                    {activeShipment.recipient}
                  </Typography>
                </Box>
                <PriorityChip priority={activeShipment.priority} />
              </Stack>
            </Paper>
          ) : null}
        </DragOverlay>
      </DndContext>
    </Box>
  );
}
