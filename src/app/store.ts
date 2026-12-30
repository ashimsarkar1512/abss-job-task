import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import shipmentsReducer, {
  assignShipmentToDriver,
  hydrateShipments,
  markShipmentDelivered,
  markShipmentFailed,
  reconcileDriverUid,
  reorderDriverRoute,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../features/shipments/shipmentsSlice';
import uiReducer from '../features/ui/uiSlice';
import { savePersistedShipments } from '../services/storage';

const persistenceMiddleware = createListenerMiddleware();

persistenceMiddleware.startListening({
  matcher: isAnyOf(
    hydrateShipments,
    assignShipmentToDriver,
    unassignShipment,
    reorderDriverRoute,
    updateShipmentPriority,
    updateShipmentStatus,
    markShipmentDelivered,
    markShipmentFailed,
    reconcileDriverUid,
  ),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    const allShipments = state.shipments.ids
      .map((id) => state.shipments.entities[id])
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    if (allShipments.length > 0) {
      savePersistedShipments(allShipments);
    }
  },
});

export function createAppStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      shipments: shipmentsReducer,
      ui: uiReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(persistenceMiddleware.middleware),
  });
}

export const store = createAppStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
