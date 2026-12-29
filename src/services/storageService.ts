import { STORAGE_KEYS } from '@/constants/dispatch';
import type { Shipment, ShipmentPriority, ShipmentStatus } from '@/types/shipment';

const VALID_STATUSES: ReadonlySet<ShipmentStatus> = new Set([
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
]);

const VALID_PRIORITIES: ReadonlySet<ShipmentPriority> = new Set([
  'Standard',
  'Express',
  'Fragile',
]);

function canUseLocalStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidProduct(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'number' &&
    typeof value.title === 'string' &&
    typeof value.quantity === 'number' &&
    typeof value.price === 'number' &&
    typeof value.total === 'number'
  );
}

function isValidShipment(value: unknown): value is Shipment {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'number' &&
    typeof value.trackingId === 'string' &&
    typeof value.recipientName === 'string' &&
    typeof value.phone === 'string' &&
    typeof value.companyName === 'string' &&
    typeof value.streetAddress === 'string' &&
    typeof value.city === 'string' &&
    typeof value.state === 'string' &&
    typeof value.postalCode === 'string' &&
    Array.isArray(value.products) &&
    value.products.every(isValidProduct) &&
    typeof value.codTotal === 'number' &&
    (value.assignedDriverId === null || typeof value.assignedDriverId === 'string') &&
    typeof value.routeOrder === 'number' &&
    VALID_STATUSES.has(value.status as ShipmentStatus) &&
    VALID_PRIORITIES.has(value.priority as ShipmentPriority) &&
    typeof value.driverNote === 'string'
  );
}

export function loadPersistedShipments(): Shipment[] {
  if (!canUseLocalStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SHIPMENTS);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidShipment)) {
      console.warn('[Storage] Invalid shipment data found in localStorage; ignoring.');
      return [];
    }

    return parsed;
  } catch (error) {
    console.warn('[Storage] Failed to load shipments from localStorage:', error);
    return [];
  }
}

export function savePersistedShipments(shipments: Shipment[]): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEYS.SHIPMENTS, JSON.stringify(shipments));
  } catch (error) {
    console.warn('[Storage] Failed to persist shipments to localStorage:', error);
  }
}

export function clearPersistedShipments(): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEYS.SHIPMENTS);
  } catch (error) {
    console.warn('[Storage] Failed to clear shipments from localStorage:', error);
  }
}
