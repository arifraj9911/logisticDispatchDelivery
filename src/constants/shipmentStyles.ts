import type { ShipmentPriority, ShipmentStatus } from '@/types/shipment';

export type MuiBadgeColor = 'default' | 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';

export const STATUS_CHIP_COLORS: Record<ShipmentStatus, MuiBadgeColor> = {
  Unassigned: 'default',
  'Out for Delivery': 'info',
  Delivered: 'success',
  Failed: 'error',
};

export const PRIORITY_CHIP_COLORS: Record<ShipmentPriority, MuiBadgeColor> = {
  Standard: 'default',
  Express: 'warning',
  Fragile: 'error',
};

export const FAILURE_REASON_PRESETS: readonly string[] = [
  'Recipient not available',
  'Incorrect address',
  'COD cash unavailable',
  'Customer refused parcel',
];
