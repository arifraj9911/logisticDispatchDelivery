import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { savePersistedShipments } from '@/services/storageService';
import { authReducer } from '@/store/authSlice';
import {
  assignShipmentToDriver,
  fetchInitialShipments,
  reorderDriverRoute,
  shipmentsReducer,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '@/store/shipmentsSlice';

const shipmentsPersistenceListener = createListenerMiddleware();

shipmentsPersistenceListener.startListening({
  matcher: isAnyOf(
    fetchInitialShipments.fulfilled,
    assignShipmentToDriver,
    unassignShipment,
    reorderDriverRoute,
    updateShipmentStatus,
    updateShipmentPriority,
  ),
  effect: (_, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    savePersistedShipments(state.shipments.items);
  },
});

export function createAppStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      shipments: shipmentsReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(shipmentsPersistenceListener.middleware),
  });
}

export const store = createAppStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
