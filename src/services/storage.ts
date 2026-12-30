import { z } from 'zod';
import type { Shipment } from '../types/shipment';

const SHIPMENTS_STORAGE_KEY = 'fleetflow_shipments_v1';
const DRIVER_PROFILE_STORAGE_KEY = 'fleetflow_driver_profile_v1';

const manifestItemSchema = z.object({
  id: z.number(),
  title: z.string(),
  quantity: z.number().min(1),
  price: z.number().min(0),
  subtotal: z.number().min(0),
});

const shipmentSchema = z.object({
  id: z.string().min(1),
  trackingId: z.string().min(1),
  userId: z.number(),
  cartId: z.number(),
  recipient: z.string().min(1),
  company: z.string(),
  phone: z.string(),
  streetAddress: z.string(),
  city: z.string(),
  state: z.string(),
  postalCode: z.string(),
  manifestItems: z.array(manifestItemSchema),
  codAmount: z.number().min(0),
  assignedDriverId: z.string().nullable(),
  routeOrder: z.number(),
  status: z.enum(['Unassigned', 'Out for Delivery', 'Delivered', 'Failed']),
  priority: z.enum(['Standard', 'Express', 'Fragile']),
  driverNote: z.string(),
});

const shipmentsArraySchema = z.array(shipmentSchema);

export interface StoredDriverProfile {
  uid: string;
  email: string;
}

export function loadPersistedShipments(): Shipment[] | null {
  try {
    const raw = window.localStorage.getItem(SHIPMENTS_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    const validated = shipmentsArraySchema.safeParse(parsed);
    if (!validated.success || validated.data.length === 0) {
      window.localStorage.removeItem(SHIPMENTS_STORAGE_KEY);
      return null;
    }
    return validated.data;
  } catch {
    try {
      window.localStorage.removeItem(SHIPMENTS_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return null;
  }
}

export function savePersistedShipments(shipments: Shipment[]): void {
  try {
    window.localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(shipments));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearPersistedShipments(): void {
  try {
    window.localStorage.removeItem(SHIPMENTS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadDriverProfile(): StoredDriverProfile | null {
  try {
    const raw = window.localStorage.getItem(DRIVER_PROFILE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredDriverProfile>;
    if (typeof parsed.uid === 'string' && parsed.uid && typeof parsed.email === 'string') {
      return { uid: parsed.uid, email: parsed.email };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDriverProfile(profile: StoredDriverProfile): void {
  try {
    window.localStorage.setItem(DRIVER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}
