import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { fetchInitialShipmentSeed } from '@/services/dummyJsonApi';
import { loadPersistedShipments } from '@/services/storageService';
import type {
  AssignShipmentPayload,
  Shipment,
  UpdateShipmentPriorityPayload,
  UpdateShipmentStatusPayload,
} from '@/types/shipment';

export type ShipmentsLoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface ShipmentsState {
  items: Shipment[];
  status: ShipmentsLoadStatus;
  error: string | null;
  lastSeededAt: string | null;
}

const hydratedItems = loadPersistedShipments();

const initialState: ShipmentsState = {
  items: hydratedItems,
  status: hydratedItems.length > 0 ? 'succeeded' : 'idle',
  error: null,
  lastSeededAt: null,
};

function normalizeDriverRouteOrder(items: Shipment[], driverId: string): void {
  const driverStops = items
    .filter((item) => item.assignedDriverId === driverId)
    .sort((a, b) => a.routeOrder - b.routeOrder || a.id - b.id);

  driverStops.forEach((stop, index) => {
    stop.routeOrder = index;
  });
}

export const fetchInitialShipments = createAsyncThunk<
  Shipment[],
  void,
  { state: { shipments: ShipmentsState }; rejectValue: string }
>(
  'shipments/fetchInitialShipments',
  async (_, { signal, rejectWithValue }) => {
    try {
      const shipments = await fetchInitialShipmentSeed(signal);
      if (shipments.length === 0) {
        return rejectWithValue('No shipment seed records were returned by DummyJSON.');
      }
      return shipments;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to fetch initial shipments.';
      return rejectWithValue(message);
    }
  },
  {
    condition: (_, { getState }) => {
      const { shipments } = getState();
      if (shipments.status === 'loading') return false;
      if (shipments.items.length > 0) return false;
      if (loadPersistedShipments().length > 0) return false;
      return true;
    },
  },
);

const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState,
  reducers: {
    assignShipmentToDriver(state, action: PayloadAction<AssignShipmentPayload>) {
      const { shipmentId, driverId, targetIndex } = action.payload;
      const target = state.items.find((item) => item.id === shipmentId);
      if (!target) return;

      const previousDriverId = target.assignedDriverId;

      const currentQueue = state.items
        .filter((item) => item.assignedDriverId === driverId && item.id !== shipmentId)
        .sort((a, b) => a.routeOrder - b.routeOrder || a.id - b.id);

      const insertAt =
        typeof targetIndex === 'number'
          ? Math.max(0, Math.min(targetIndex, currentQueue.length))
          : currentQueue.length;

      target.assignedDriverId = driverId;
      target.status = 'Out for Delivery';

      currentQueue.splice(insertAt, 0, target);
      currentQueue.forEach((stop, index) => {
        stop.routeOrder = index;
      });

      if (previousDriverId && previousDriverId !== driverId) {
        normalizeDriverRouteOrder(state.items, previousDriverId);
      }
    },

    unassignShipment(state, action: PayloadAction<number>) {
      const shipmentId = action.payload;
      const target = state.items.find((item) => item.id === shipmentId);
      if (!target) return;

      const previousDriverId = target.assignedDriverId;
      target.assignedDriverId = null;
      target.status = 'Unassigned';
      target.routeOrder = 0;

      if (previousDriverId) {
        normalizeDriverRouteOrder(state.items, previousDriverId);
      }
    },

    reorderDriverRoute(state, action: PayloadAction<number[]>) {
      const orderedIds = action.payload;
      const seen = new Set<number>();
      let nextOrder = 0;

      for (const id of orderedIds) {
        if (seen.has(id)) continue;
        seen.add(id);

        const target = state.items.find((item) => item.id === id);
        if (target && target.assignedDriverId !== null) {
          target.routeOrder = nextOrder;
          nextOrder += 1;
        }
      }
    },

    updateShipmentStatus(state, action: PayloadAction<UpdateShipmentStatusPayload>) {
      const { id, status, driverNote } = action.payload;
      const target = state.items.find((item) => item.id === id);
      if (!target) return;

      const previousDriverId = target.assignedDriverId;
      target.status = status;

      if (driverNote !== undefined) {
        target.driverNote = driverNote;
      }

      if (status === 'Unassigned') {
        target.assignedDriverId = null;
        target.routeOrder = 0;
        if (previousDriverId) {
          normalizeDriverRouteOrder(state.items, previousDriverId);
        }
      }
    },

    updateShipmentPriority(state, action: PayloadAction<UpdateShipmentPriorityPayload>) {
      const { id, priority } = action.payload;
      const target = state.items.find((item) => item.id === id);
      if (!target) return;

      target.priority = priority;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInitialShipments.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchInitialShipments.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
        state.error = null;
        state.lastSeededAt = new Date().toISOString();
      })
      .addCase(fetchInitialShipments.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Unable to load shipments.';
      });
  },
});

export const {
  assignShipmentToDriver,
  unassignShipment,
  reorderDriverRoute,
  updateShipmentStatus,
  updateShipmentPriority,
} = shipmentsSlice.actions;

export const shipmentsReducer = shipmentsSlice.reducer;
