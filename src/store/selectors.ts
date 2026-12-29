import { createSelector } from '@reduxjs/toolkit';
import { DEMO_ACCOUNTS } from '@/constants/auth';
import type { RootState } from '@/store/store';
import type { DriverKpis, Shipment } from '@/types/shipment';
import { roundCurrency } from '@/utils/formatters';

function sortDriverQueue(shipments: Shipment[], driverId: string): Shipment[] {
  return shipments
    .filter((shipment) => shipment.assignedDriverId === driverId)
    .sort((a, b) => a.routeOrder - b.routeOrder || a.id - b.id);
}

function computeDriverKpis(queue: Shipment[]): DriverKpis {
  const assignedStopsCount = queue.length;
  const completedDeliveriesCount = queue.filter((stop) => stop.status === 'Delivered').length;
  const remainingCodCash = roundCurrency(
    queue
      .filter((stop) => stop.status === 'Out for Delivery')
      .reduce((sum, stop) => sum + stop.codTotal, 0),
  );

  return {
    assignedStopsCount,
    completedDeliveriesCount,
    remainingCodCash,
  };
}

export const selectAuthState = (state: RootState) => state.auth;
export const selectCurrentUser = (state: RootState) => state.auth.user;

export const selectShipmentsState = (state: RootState) => state.shipments;
export const selectAllShipments = (state: RootState) => state.shipments.items;
export const selectShipmentsStatus = (state: RootState) => state.shipments.status;
export const selectShipmentsError = (state: RootState) => state.shipments.error;

export const selectUnassignedShipments = createSelector(
  [selectAllShipments],
  (shipments): Shipment[] =>
    shipments
      .filter((shipment) => shipment.assignedDriverId === null)
      .sort((a, b) => a.id - b.id),
);

export const selectDriverQueueById = createSelector(
  [selectAllShipments, (_state: RootState, driverId: string) => driverId],
  (shipments, driverId): Shipment[] => sortDriverQueue(shipments, driverId),
);

export const selectActiveDriverQueue = createSelector(
  [selectAllShipments, selectCurrentUser],
  (shipments, currentUser): Shipment[] => {
    const driverId =
      currentUser?.role === 'user' ? currentUser.email : DEMO_ACCOUNTS.DRIVER_EMAIL;
    return sortDriverQueue(shipments, driverId);
  },
);

export const selectDriverKpisById = createSelector([selectDriverQueueById], computeDriverKpis);

export const selectActiveDriverKpis = createSelector([selectActiveDriverQueue], computeDriverKpis);

export const selectUniqueCities = createSelector([selectAllShipments], (shipments): string[] => {
  const cities = new Set<string>();
  for (const shipment of shipments) {
    const trimmed = shipment.city.trim();
    if (trimmed.length > 0) {
      cities.add(trimmed);
    }
  }
  return Array.from(cities).sort((a, b) => a.localeCompare(b));
});
