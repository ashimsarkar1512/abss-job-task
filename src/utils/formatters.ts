import type { ManifestItem, Shipment } from '../types/shipment';

export function formatCurrency(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeValue);
}

export function formatFullAddress(shipment: Pick<Shipment, 'streetAddress' | 'city' | 'state' | 'postalCode'>): string {
  const parts = [
    shipment.streetAddress,
    shipment.city,
    [shipment.state, shipment.postalCode].filter(Boolean).join(' '),
  ].filter(Boolean);
  return parts.join(', ') || 'Address unavailable';
}

export function formatCityPostal(shipment: Pick<Shipment, 'city' | 'state' | 'postalCode'>): string {
  const region = [shipment.state, shipment.postalCode].filter(Boolean).join(' ');
  return [shipment.city, region].filter(Boolean).join(', ') || 'N/A';
}

export function summarizeManifest(items: ManifestItem[]): string {
  if (!items || items.length === 0) {
    return '0 items';
  }
  const titles = items.map((item) => item.title).filter(Boolean);
  const label = items.length === 1 ? '1 item' : `${items.length} items`;
  if (titles.length === 0) {
    return label;
  }
  return `${label}: ${titles.join(', ')}`;
}

export function formatDisplayDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
