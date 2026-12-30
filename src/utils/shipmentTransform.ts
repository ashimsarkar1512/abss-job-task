import type {
  DummyJsonCart,
  DummyJsonUser,
  ManifestItem,
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../types/shipment';

const PRIORITY_CYCLE: ShipmentPriority[] = ['Express', 'Standard', 'Fragile', 'Standard', 'Express'];

function toSafeNumber(value: unknown, fallback = 0): number {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

function buildManifestItems(cart: DummyJsonCart): ManifestItem[] {
  if (!Array.isArray(cart.products)) {
    return [];
  }
  return cart.products.map((product, idx) => {
    const quantity = Math.max(1, Math.round(toSafeNumber(product.quantity, 1)));
    const price = Number(toSafeNumber(product.price, 0).toFixed(2));
    const subtotal = Number((price * quantity).toFixed(2));
    return {
      id: typeof product.id === 'number' ? product.id : idx + 1,
      title: product.title?.trim() || `Parcel Item #${idx + 1}`,
      quantity,
      price,
      subtotal,
    };
  });
}

function determineInitialPriority(index: number, codAmount: number): ShipmentPriority {
  if (codAmount >= 1000) {
    return 'Fragile';
  }
  return PRIORITY_CYCLE[index % PRIORITY_CYCLE.length] ?? 'Standard';
}

export function mergeUsersAndCartsToShipments(
  users: DummyJsonUser[],
  carts: DummyJsonCart[],
  defaultDriverId: string,
  initialAssignedCount = 3,
): Shipment[] {
  if (!Array.isArray(carts) || carts.length === 0 || !Array.isArray(users) || users.length === 0) {
    return [];
  }

  const userById = new Map<number, DummyJsonUser>();
  for (const user of users) {
    if (user && typeof user.id === 'number') {
      userById.set(user.id, user);
    }
  }

  const usedUserIds = new Set<number>();
  const remainingUsersQueue = [...users];

  const claimUnusedUser = (preferredUserId: number): DummyJsonUser => {
    const directMatch = userById.get(preferredUserId);
    if (directMatch && !usedUserIds.has(directMatch.id)) {
      usedUserIds.add(directMatch.id);
      return directMatch;
    }

    const nextUnused = remainingUsersQueue.find((candidate) => !usedUserIds.has(candidate.id));
    if (nextUnused) {
      usedUserIds.add(nextUnused.id);
      return nextUnused;
    }

    return users[preferredUserId % users.length];
  };

  const seenCartIds = new Set<number>();
  const shipments: Shipment[] = [];

  carts.forEach((cart) => {
    if (!cart || typeof cart.id !== 'number' || seenCartIds.has(cart.id)) {
      return;
    }
    seenCartIds.add(cart.id);

    const index = shipments.length;
    const matchedUser = claimUnusedUser(cart.userId);
    const manifestItems = buildManifestItems(cart);
    const codAmount = Number(toSafeNumber(cart.discountedTotal, 0).toFixed(2));
    const isInitialAssigned = index < initialAssignedCount;

    const status: ShipmentStatus = isInitialAssigned ? 'Out for Delivery' : 'Unassigned';
    const assignedDriverId = isInitialAssigned ? defaultDriverId : null;
    const routeOrder = isInitialAssigned ? index : -1;

    const fullName = [matchedUser.firstName, matchedUser.lastName]
      .filter(Boolean)
      .join(' ')
      .trim();

    shipments.push({
      id: `shipment-${cart.id}`,
      trackingId: `TRK-${1001 + index}`,
      userId: matchedUser.id,
      cartId: cart.id,
      recipient: fullName || `Recipient #${matchedUser.id}`,
      company: matchedUser.company?.name?.trim() || 'Independent Consignee',
      phone: matchedUser.phone?.trim() || 'N/A',
      streetAddress: matchedUser.address?.address?.trim() || 'Address Pending',
      city: matchedUser.address?.city?.trim() || 'Unknown City',
      state: matchedUser.address?.state?.trim() || '',
      postalCode: matchedUser.address?.postalCode?.trim() || '',
      manifestItems,
      codAmount,
      assignedDriverId,
      routeOrder,
      status,
      priority: determineInitialPriority(index, codAmount),
      driverNote: '',
    });
  });

  return shipments;
}
