import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import { DEMO_ACCOUNTS } from '../../services/firebase';
import { PALETTE } from '../../theme/theme';
import type {
  AdminKpis,
  DriverKpis,
  Shipment,
  ShipmentFilters,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import { shipmentsAdapter } from './shipmentsSlice';

const adapterSelectors = shipmentsAdapter.getSelectors<RootState>(
  (state) => state.shipments,
);

export const selectAllShipments = adapterSelectors.selectAll;
export const selectShipmentById = adapterSelectors.selectById;
export const selectShipmentsLoading = (state: RootState) => state.shipments.loading;
export const selectShipmentsError = (state: RootState) => state.shipments.error;
export const selectShipmentsHydrated = (state: RootState) => state.shipments.hydrated;

export const selectAdminKpis = createSelector(
  [selectAllShipments],
  (shipments): AdminKpis => {
    let unassigned = 0;
    let active = 0;
    let delivered = 0;
    let failed = 0;

    for (const shipment of shipments) {
      switch (shipment.status) {
        case 'Unassigned':
          unassigned += 1;
          break;
        case 'Out for Delivery':
          active += 1;
          break;
        case 'Delivered':
          delivered += 1;
          break;
        case 'Failed':
          failed += 1;
          break;
      }
    }

    return {
      total: shipments.length,
      unassigned,
      active,
      delivered,
      failed,
    };
  },
);

export const selectUnassignedShipments = createSelector(
  [selectAllShipments],
  (shipments): Shipment[] =>
    shipments.filter(
      (shipment) => shipment.status === 'Unassigned' || shipment.assignedDriverId === null,
    ),
);

export const selectActiveDriverQueue = createSelector(
  [selectAllShipments],
  (shipments): Shipment[] =>
    shipments
      .filter(
        (shipment) => shipment.assignedDriverId !== null && shipment.status !== 'Unassigned',
      )
      .sort((a, b) => a.routeOrder - b.routeOrder),
);

export const selectUniqueCities = createSelector(
  [selectAllShipments],
  (shipments): string[] => {
    const citySet = new Set<string>();
    for (const shipment of shipments) {
      if (shipment.city) {
        citySet.add(shipment.city);
      }
    }
    return Array.from(citySet).sort((a, b) => a.localeCompare(b));
  },
);

export const makeSelectFilteredShipments = () =>
  createSelector(
    [selectAllShipments, (_state: RootState, filters: ShipmentFilters) => filters],
    (shipments, filters): Shipment[] => {
      const normalizedSearch = filters.search.trim().toLowerCase();

      return shipments.filter((shipment) => {
        if (filters.status !== 'All' && shipment.status !== filters.status) {
          return false;
        }
        if (filters.priority !== 'All' && shipment.priority !== filters.priority) {
          return false;
        }
        if (filters.city !== 'All' && shipment.city !== filters.city) {
          return false;
        }
        if (normalizedSearch) {
          const matchesTracking = shipment.trackingId
            .toLowerCase()
            .includes(normalizedSearch);
          const matchesRecipient = shipment.recipient
            .toLowerCase()
            .includes(normalizedSearch);
          if (!matchesTracking && !matchesRecipient) {
            return false;
          }
        }
        return true;
      });
    },
  );

export interface StatusChartDatum {
  name: ShipmentStatus;
  count: number;
  color: string;
}

export const selectStatusChartData = createSelector(
  [selectAdminKpis],
  (kpis): StatusChartDatum[] => [
    { name: 'Unassigned', count: kpis.unassigned, color: PALETTE.textSecondary },
    { name: 'Out for Delivery', count: kpis.active, color: PALETTE.primaryTeal },
    { name: 'Delivered', count: kpis.delivered, color: PALETTE.success },
    { name: 'Failed', count: kpis.failed, color: PALETTE.danger },
  ],
);

export interface PriorityChartDatum {
  priority: ShipmentPriority;
  count: number;
  color: string;
}

export const selectPriorityChartData = createSelector(
  [selectAllShipments],
  (shipments): PriorityChartDatum[] => {
    const counts: Record<ShipmentPriority, number> = {
      Standard: 0,
      Express: 0,
      Fragile: 0,
    };

    for (const shipment of shipments) {
      counts[shipment.priority] += 1;
    }

    return [
      { priority: 'Standard', count: counts.Standard, color: PALETTE.primaryNavy },
      { priority: 'Express', count: counts.Express, color: PALETTE.primaryTeal },
      { priority: 'Fragile', count: counts.Fragile, color: PALETTE.warning },
    ];
  },
);

export interface PerformanceChartDatum {
  stage: string;
  shipments: number;
  codTotal: number;
}

export const selectDeliveryPerformanceData = createSelector(
  [selectAllShipments],
  (shipments): PerformanceChartDatum[] => {
    const buckets: Record<ShipmentStatus, { shipments: number; codTotal: number }> = {
      Unassigned: { shipments: 0, codTotal: 0 },
      'Out for Delivery': { shipments: 0, codTotal: 0 },
      Delivered: { shipments: 0, codTotal: 0 },
      Failed: { shipments: 0, codTotal: 0 },
    };

    for (const shipment of shipments) {
      buckets[shipment.status].shipments += 1;
      buckets[shipment.status].codTotal += shipment.codAmount;
    }

    return (
      ['Unassigned', 'Out for Delivery', 'Delivered', 'Failed'] as ShipmentStatus[]
    ).map((status) => ({
      stage: status === 'Out for Delivery' ? 'In Transit' : status,
      shipments: buckets[status].shipments,
      codTotal: Number(buckets[status].codTotal.toFixed(2)),
    }));
  },
);

export const makeSelectDriverShipments = () =>
  createSelector(
    [selectAllShipments, (_state: RootState, driverUid: string | null) => driverUid],
    (shipments, driverUid): Shipment[] => {
      if (!driverUid) {
        return [];
      }
      return shipments
        .filter(
          (shipment) =>
            shipment.status !== 'Unassigned' &&
            (shipment.assignedDriverId === driverUid ||
              shipment.assignedDriverId === DEMO_ACCOUNTS.driverFallbackId),
        )
        .sort((a, b) => a.routeOrder - b.routeOrder);
    },
  );

export const makeSelectDriverKpis = () =>
  createSelector(
    [selectAllShipments, (_state: RootState, driverUid: string | null) => driverUid],
    (shipments, driverUid): DriverKpis => {
      if (!driverUid) {
        return { assignedCount: 0, completedCount: 0, remainingCod: 0 };
      }

      let assignedCount = 0;
      let completedCount = 0;
      let remainingCod = 0;

      for (const shipment of shipments) {
        const isAssignedToDriver =
          shipment.status !== 'Unassigned' &&
          (shipment.assignedDriverId === driverUid ||
            shipment.assignedDriverId === DEMO_ACCOUNTS.driverFallbackId);

        if (!isAssignedToDriver) {
          continue;
        }

        assignedCount += 1;
        if (shipment.status === 'Delivered') {
          completedCount += 1;
        }
        // COD Rule: Only pending assigned deliveries ('Out for Delivery') contribute to remaining COD
        if (shipment.status === 'Out for Delivery') {
          remainingCod += shipment.codAmount;
        }
      }

      return {
        assignedCount,
        completedCount,
        remainingCod: Number(remainingCod.toFixed(2)),
      };
    },
  );
