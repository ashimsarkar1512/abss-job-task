import { describe, expect, it } from 'vitest';
import type { DummyJsonCart, DummyJsonUser } from '../types/shipment';
import { mergeUsersAndCartsToShipments } from '../utils/shipmentTransform';

const mockUsers: DummyJsonUser[] = [
  {
    id: 1,
    firstName: 'Emily',
    lastName: 'Johnson',
    phone: '+1 555-0101',
    company: { name: 'Northstar Logistics' },
    address: {
      address: '742 Evergreen Terrace',
      city: 'Springfield',
      state: 'IL',
      postalCode: '62704',
    },
  },
  {
    id: 2,
    firstName: 'Liam',
    lastName: 'Martinez',
    phone: '+1 555-0102',
    company: { name: 'Apex Supply' },
    address: {
      address: '104 Boulevard Drive',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
    },
  },
];

const mockCarts: DummyJsonCart[] = [
  {
    id: 10,
    userId: 1,
    total: 250,
    discountedTotal: 219.99,
    products: [
      { id: 101, title: 'Wireless Keyboard', quantity: 2, price: 60 },
      { id: 102, title: 'USB-C Hub', quantity: 1, price: 99.99 },
    ],
  },
  {
    id: 11,
    userId: 999, // Outside user list -> should still map 1-to-1 to unused user
    total: 1200,
    discountedTotal: 1150,
    products: [{ id: 103, title: '4K Monitor', quantity: 1, price: 1150 }],
  },
];

describe('mergeUsersAndCartsToShipments', () => {
  it('merges users and carts 1-to-1 with TRK tracking IDs and accurate subtotals', () => {
    const shipments = mergeUsersAndCartsToShipments(
      mockUsers,
      mockCarts,
      'driver-uid-1',
      1,
    );

    expect(shipments).toHaveLength(2);

    expect(shipments[0]).toMatchObject({
      id: 'shipment-10',
      trackingId: 'TRK-1001',
      recipient: 'Emily Johnson',
      company: 'Northstar Logistics',
      city: 'Springfield',
      codAmount: 219.99,
      assignedDriverId: 'driver-uid-1',
      routeOrder: 0,
      status: 'Out for Delivery',
    });
    expect(shipments[0].manifestItems[0].subtotal).toBe(120);

    expect(shipments[1]).toMatchObject({
      id: 'shipment-11',
      trackingId: 'TRK-1002',
      recipient: 'Liam Martinez',
      assignedDriverId: null,
      routeOrder: -1,
      status: 'Unassigned',
      priority: 'Fragile',
    });
  });

  it('prevents duplicate cart IDs from creating duplicate shipments', () => {
    const duplicated = [...mockCarts, mockCarts[0]];
    const shipments = mergeUsersAndCartsToShipments(
      mockUsers,
      duplicated,
      'driver-uid-1',
      1,
    );
    expect(shipments).toHaveLength(2);
  });
});
