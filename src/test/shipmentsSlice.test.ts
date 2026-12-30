import { describe, expect, it } from 'vitest';
import { createAppStore } from '../app/store';
import {
  makeSelectDriverKpis,
  makeSelectDriverShipments,
  makeSelectFilteredShipments,
  selectAdminKpis,
} from '../features/shipments/shipmentsSelectors';
import {
  assignShipmentToDriver,
  hydrateShipments,
  markShipmentDelivered,
  markShipmentFailed,
  reconcileDriverUid,
  reorderDriverRoute,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../features/shipments/shipmentsSlice';
import { DEMO_ACCOUNTS } from '../services/firebase';
import { loadPersistedShipments } from '../services/storage';
import type { Shipment } from '../types/shipment';

const sampleShipments: Shipment[] = [
  {
    id: 'shipment-1',
    trackingId: 'TRK-1001',
    userId: 1,
    cartId: 1,
    recipient: 'Alice Carter',
    company: 'Northstar',
    phone: '555-0100',
    streetAddress: '100 Main St',
    city: 'Austin',
    state: 'TX',
    postalCode: '78701',
    manifestItems: [{ id: 1, title: 'Scanner', quantity: 2, price: 50, subtotal: 100 }],
    codAmount: 100,
    assignedDriverId: 'driver-1',
    routeOrder: 0,
    status: 'Out for Delivery',
    priority: 'Express',
    driverNote: '',
  },
  {
    id: 'shipment-2',
    trackingId: 'TRK-1002',
    userId: 2,
    cartId: 2,
    recipient: 'Bob Stone',
    company: 'Apex',
    phone: '555-0200',
    streetAddress: '200 Oak Ave',
    city: 'Dallas',
    state: 'TX',
    postalCode: '75201',
    manifestItems: [{ id: 2, title: 'Printer', quantity: 1, price: 250, subtotal: 250 }],
    codAmount: 250,
    assignedDriverId: 'driver-1',
    routeOrder: 1,
    status: 'Out for Delivery',
    priority: 'Standard',
    driverNote: '',
  },
  {
    id: 'shipment-3',
    trackingId: 'TRK-1003',
    userId: 3,
    cartId: 3,
    recipient: 'Clara Diaz',
    company: 'Summit',
    phone: '555-0300',
    streetAddress: '300 Pine Rd',
    city: 'Austin',
    state: 'TX',
    postalCode: '78702',
    manifestItems: [{ id: 3, title: 'Monitor', quantity: 1, price: 300, subtotal: 300 }],
    codAmount: 300,
    assignedDriverId: null,
    routeOrder: -1,
    status: 'Unassigned',
    priority: 'Fragile',
    driverNote: '',
  },
];

describe('shipments Redux store & selectors', () => {
  it('assigns, unassigns, reorders, updates status/priority, and persists to localStorage', () => {
    const store = createAppStore();
    store.dispatch(hydrateShipments(sampleShipments));

    expect(selectAdminKpis(store.getState())).toEqual({
      total: 3,
      unassigned: 1,
      active: 2,
      delivered: 0,
      failed: 0,
    });

    // Assign shipment-3 to driver-1
    store.dispatch(
      assignShipmentToDriver({ shipmentId: 'shipment-3', driverId: 'driver-1' }),
    );
    const selectDriverShipments = makeSelectDriverShipments();
    let driverList = selectDriverShipments(store.getState(), 'driver-1');
    expect(driverList.map((s) => s.id)).toEqual([
      'shipment-1',
      'shipment-2',
      'shipment-3',
    ]);

    // Reorder route
    store.dispatch(
      reorderDriverRoute({
        orderedIds: ['shipment-3', 'shipment-1', 'shipment-2'],
      }),
    );
    driverList = selectDriverShipments(store.getState(), 'driver-1');
    expect(driverList.map((s) => s.id)).toEqual([
      'shipment-3',
      'shipment-1',
      'shipment-2',
    ]);
    expect(driverList.map((s) => s.routeOrder)).toEqual([0, 1, 2]);

    // Unassign shipment-1 and verify routeOrder re-normalization
    store.dispatch(unassignShipment({ shipmentId: 'shipment-1' }));
    driverList = selectDriverShipments(store.getState(), 'driver-1');
    expect(driverList.map((s) => s.id)).toEqual(['shipment-3', 'shipment-2']);
    expect(driverList.map((s) => s.routeOrder)).toEqual([0, 1]);

    // Priority update
    store.dispatch(
      updateShipmentPriority({ shipmentId: 'shipment-1', priority: 'Fragile' }),
    );
    expect(store.getState().shipments.entities['shipment-1']?.priority).toBe('Fragile');

    // LocalStorage persistence check
    const persisted = loadPersistedShipments();
    expect(persisted).toHaveLength(3);
    expect(persisted?.find((s) => s.id === 'shipment-1')?.status).toBe('Unassigned');
  });

  it('excludes Delivered and Failed shipments from Remaining COD calculation', () => {
    const store = createAppStore();
    store.dispatch(hydrateShipments(sampleShipments));

    const selectDriverKpis = makeSelectDriverKpis();
    expect(selectDriverKpis(store.getState(), 'driver-1')).toEqual({
      assignedCount: 2,
      completedCount: 0,
      remainingCod: 350,
    });

    store.dispatch(markShipmentDelivered({ shipmentId: 'shipment-1' }));
    expect(selectDriverKpis(store.getState(), 'driver-1')).toEqual({
      assignedCount: 2,
      completedCount: 1,
      remainingCod: 250,
    });

    store.dispatch(
      markShipmentFailed({ shipmentId: 'shipment-2', reason: 'Gate locked' }),
    );
    expect(store.getState().shipments.entities['shipment-2']?.driverNote).toBe(
      'Gate locked',
    );
    expect(selectDriverKpis(store.getState(), 'driver-1')).toEqual({
      assignedCount: 2,
      completedCount: 1,
      remainingCod: 0,
    });
  });

  it('supports combined search and multi-filter queries and driver UID reconciliation', () => {
    const store = createAppStore();
    store.dispatch(
      hydrateShipments([
        ...sampleShipments,
        {
          ...sampleShipments[2],
          id: 'shipment-4',
          trackingId: 'TRK-1004',
          assignedDriverId: DEMO_ACCOUNTS.driverFallbackId,
          status: 'Out for Delivery',
          routeOrder: 2,
        },
      ]),
    );

    const selectFiltered = makeSelectFilteredShipments();
    const filtered = selectFiltered(store.getState(), {
      search: 'clara',
      status: 'Unassigned',
      priority: 'Fragile',
      city: 'Austin',
    });
    expect(filtered.map((s) => s.id)).toEqual(['shipment-3']);

    store.dispatch(reconcileDriverUid({ realDriverUid: 'real-firebase-uid' }));
    expect(store.getState().shipments.entities['shipment-4']?.assignedDriverId).toBe(
      'real-firebase-uid',
    );

    store.dispatch(
      updateShipmentStatus({
        shipmentId: 'shipment-3',
        status: 'Delivered',
        fallbackDriverId: 'real-firebase-uid',
      }),
    );
    expect(store.getState().shipments.entities['shipment-3']?.assignedDriverId).toBe(
      'real-firebase-uid',
    );
  });
});
