import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchSeedDataFromDummyJson } from '../../services/dummyJsonApi';
import { resolveActiveDriverId } from '../../services/firebase';
import {
  clearPersistedShipments,
  loadPersistedShipments,
  savePersistedShipments,
} from '../../services/storage';
import type { Shipment } from '../../types/shipment';
import { mergeUsersAndCartsToShipments } from '../../utils/shipmentTransform';
import { showNotification } from '../ui/uiSlice';
import {
  hydrateShipments,
  seedRequestFailed,
  seedRequestStarted,
  type ShipmentsState,
} from './shipmentsSlice';

interface InitializeOptions {
  forceRefresh?: boolean;
}

export const initializeShipments = createAsyncThunk<
  Shipment[],
  InitializeOptions | void,
  {
    state: { shipments: ShipmentsState };
    rejectValue: string;
  }
>(
  'shipments/initializeShipments',
  async (options, { dispatch, rejectWithValue, signal }) => {
    const forceRefresh = Boolean(options && options.forceRefresh);

    if (!forceRefresh) {
      const persisted = loadPersistedShipments();
      if (persisted && persisted.length > 0) {
        dispatch(hydrateShipments(persisted));
        return persisted;
      }
    } else {
      clearPersistedShipments();
    }

    dispatch(seedRequestStarted());

    try {
      const { users, carts } = await fetchSeedDataFromDummyJson(signal);
      const driverId = resolveActiveDriverId();
      const transformed = mergeUsersAndCartsToShipments(users, carts, driverId, 3);

      if (transformed.length === 0) {
        throw new Error('DummyJSON returned no shipments to seed.');
      }

      savePersistedShipments(transformed);
      dispatch(hydrateShipments(transformed));

      if (forceRefresh) {
        dispatch(
          showNotification({
            message: `Reset complete: ${transformed.length} shipments re-seeded from DummyJSON.`,
            severity: 'success',
          }),
        );
      }

      return transformed;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to fetch initial shipment data.';
      dispatch(seedRequestFailed(message));
      return rejectWithValue(message);
    }
  },
  {
    condition: (options, { getState }) => {
      const { shipments } = getState();
      if (shipments.loading) {
        return false;
      }
      if (!options?.forceRefresh && shipments.hydrated && shipments.ids.length > 0) {
        return false;
      }
      return true;
    },
  },
);
