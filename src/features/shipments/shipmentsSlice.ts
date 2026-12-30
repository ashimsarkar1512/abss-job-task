import {
  createEntityAdapter,
  createSlice,
  type EntityState,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { DEMO_ACCOUNTS } from '../../services/firebase';
import type { Shipment, ShipmentPriority, ShipmentStatus } from '../../types/shipment';

export const shipmentsAdapter = createEntityAdapter<Shipment>();

export interface ShipmentsState extends EntityState<Shipment, string> {
  loading: boolean;
  error: string | null;
  hydrated: boolean;
}

const initialState: ShipmentsState = shipmentsAdapter.getInitialState({
  loading: false,
  error: null,
  hydrated: false,
});

function normalizeDriverRouteOrder(state: ShipmentsState, driverId: string): void {
  const assigned = state.ids
    .map((id) => state.entities[id])
    .filter(
      (item): item is Shipment =>
        Boolean(item) && item.assignedDriverId === driverId && item.status !== 'Unassigned',
    )
    .sort((a, b) => a.routeOrder - b.routeOrder);

  assigned.forEach((shipment, index) => {
    shipment.routeOrder = index;
  });
}

const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState,
  reducers: {
    seedRequestStarted: (state) => {
      state.loading = true;
      state.error = null;
    },
    seedRequestFailed: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    hydrateShipments: (state, action: PayloadAction<Shipment[]>) => {
      shipmentsAdapter.setAll(state, action.payload);
      state.loading = false;
      state.error = null;
      state.hydrated = true;
    },
    assignShipmentToDriver: (
      state,
      action: PayloadAction<{
        shipmentId: string;
        driverId: string;
        targetIndex?: number;
      }>,
    ) => {
      const { shipmentId, driverId, targetIndex } = action.payload;
      const target = state.entities[shipmentId];
      if (!target) {
        return;
      }

      // Prevent duplicate assignment: if already assigned to this driver, ignore or reorder safely
      if (target.assignedDriverId === driverId && target.status !== 'Unassigned') {
        return;
      }

      const currentQueue = state.ids
        .map((id) => state.entities[id])
        .filter(
          (item): item is Shipment =>
            Boolean(item) &&
            item.id !== shipmentId &&
            item.assignedDriverId === driverId &&
            item.status !== 'Unassigned',
        )
        .sort((a, b) => a.routeOrder - b.routeOrder);

      const insertAt =
        typeof targetIndex === 'number' && targetIndex >= 0
          ? Math.min(targetIndex, currentQueue.length)
          : currentQueue.length;

      target.assignedDriverId = driverId;
      target.status = 'Out for Delivery';
      target.driverNote = '';

      currentQueue.splice(insertAt, 0, target);
      currentQueue.forEach((item, index) => {
        item.routeOrder = index;
      });
    },
    unassignShipment: (state, action: PayloadAction<{ shipmentId: string }>) => {
      const target = state.entities[action.payload.shipmentId];
      if (!target) {
        return;
      }
      const previousDriverId = target.assignedDriverId;
      target.assignedDriverId = null;
      target.status = 'Unassigned';
      target.routeOrder = -1;
      target.driverNote = '';

      if (previousDriverId) {
        normalizeDriverRouteOrder(state, previousDriverId);
      }
    },
    reorderDriverRoute: (
      state,
      action: PayloadAction<{ orderedIds: string[] }>,
    ) => {
      const { orderedIds } = action.payload;
      orderedIds.forEach((id, index) => {
        const entity = state.entities[id];
        if (entity && entity.assignedDriverId !== null) {
          entity.routeOrder = index;
        }
      });
    },
    updateShipmentPriority: (
      state,
      action: PayloadAction<{ shipmentId: string; priority: ShipmentPriority }>,
    ) => {
      const target = state.entities[action.payload.shipmentId];
      if (!target) {
        return;
      }
      target.priority = action.payload.priority;
    },
    updateShipmentStatus: (
      state,
      action: PayloadAction<{
        shipmentId: string;
        status: ShipmentStatus;
        fallbackDriverId: string;
      }>,
    ) => {
      const { shipmentId, status, fallbackDriverId } = action.payload;
      const target = state.entities[shipmentId];
      if (!target) {
        return;
      }

      if (status === 'Unassigned') {
        const previousDriverId = target.assignedDriverId;
        target.status = 'Unassigned';
        target.assignedDriverId = null;
        target.routeOrder = -1;
        target.driverNote = '';
        if (previousDriverId) {
          normalizeDriverRouteOrder(state, previousDriverId);
        }
        return;
      }

      if (!target.assignedDriverId) {
        target.assignedDriverId = fallbackDriverId;
        const maxOrder = state.ids
          .map((id) => state.entities[id])
          .filter(
            (item): item is Shipment =>
              Boolean(item) &&
              item.assignedDriverId === fallbackDriverId &&
              item.status !== 'Unassigned',
          )
          .reduce((max, item) => Math.max(max, item.routeOrder), -1);
        target.routeOrder = maxOrder + 1;
      }

      target.status = status;
      if (status === 'Out for Delivery') {
        target.driverNote = '';
      } else if (status === 'Failed' && !target.driverNote) {
        target.driverNote = 'Marked as failed by dispatch manager';
      }
    },
    markShipmentDelivered: (state, action: PayloadAction<{ shipmentId: string }>) => {
      const target = state.entities[action.payload.shipmentId];
      if (!target || target.assignedDriverId === null) {
        return;
      }
      target.status = 'Delivered';
    },
    markShipmentFailed: (
      state,
      action: PayloadAction<{ shipmentId: string; reason: string }>,
    ) => {
      const target = state.entities[action.payload.shipmentId];
      const trimmedReason = action.payload.reason.trim();
      if (!target || target.assignedDriverId === null || !trimmedReason) {
        return;
      }
      target.status = 'Failed';
      target.driverNote = trimmedReason;
    },
    reconcileDriverUid: (state, action: PayloadAction<{ realDriverUid: string }>) => {
      const { realDriverUid } = action.payload;
      if (!realDriverUid || realDriverUid === DEMO_ACCOUNTS.driverFallbackId) {
        return;
      }
      for (const id of state.ids) {
        const entity = state.entities[id];
        if (entity && entity.assignedDriverId === DEMO_ACCOUNTS.driverFallbackId) {
          entity.assignedDriverId = realDriverUid;
        }
      }
    },
  },
});

export const {
  seedRequestStarted,
  seedRequestFailed,
  hydrateShipments,
  assignShipmentToDriver,
  unassignShipment,
  reorderDriverRoute,
  updateShipmentPriority,
  updateShipmentStatus,
  markShipmentDelivered,
  markShipmentFailed,
  reconcileDriverUid,
} = shipmentsSlice.actions;

export default shipmentsSlice.reducer;
