export type ShipmentStatus = 'Unassigned' | 'Out for Delivery' | 'Delivered' | 'Failed';

export type ShipmentPriority = 'Standard' | 'Express' | 'Fragile';

export interface ManifestItem {
  id: number;
  title: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Shipment {
  id: string;
  trackingId: string;
  userId: number;
  cartId: number;
  recipient: string;
  company: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  manifestItems: ManifestItem[];
  codAmount: number;
  assignedDriverId: string | null;
  routeOrder: number;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  driverNote: string;
}

export interface DummyJsonUser {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  company?: {
    name?: string;
  };
  address?: {
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  };
}

export interface DummyJsonCartProduct {
  id: number;
  title: string;
  quantity: number;
  price: number;
  total?: number;
  discountedTotal?: number;
}

export interface DummyJsonCart {
  id: number;
  userId: number;
  products: DummyJsonCartProduct[];
  total: number;
  discountedTotal: number;
}

export interface ShipmentFilters {
  search: string;
  status: ShipmentStatus | 'All';
  priority: ShipmentPriority | 'All';
  city: string;
}

export interface AdminKpis {
  total: number;
  unassigned: number;
  active: number;
  delivered: number;
  failed: number;
}

export interface DriverKpis {
  assignedCount: number;
  completedCount: number;
  remainingCod: number;
}
