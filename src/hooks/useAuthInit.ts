import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { selectAuthInitialized } from '../features/auth/authSelectors';
import { setAuthUser } from '../features/auth/authSlice';
import { hydrateShipments, reconcileDriverUid } from '../features/shipments/shipmentsSlice';
import { initializeShipments } from '../features/shipments/shipmentsThunks';
import { subscribeToFirebaseAuth } from '../services/firebase';
import { loadPersistedShipments } from '../services/storage';

export function useAuthInit(): void {
  const dispatch = useAppDispatch();
  const initialized = useAppSelector(selectAuthInitialized);

  useEffect(() => {
    const unsubscribe = subscribeToFirebaseAuth((user) => {
      dispatch(setAuthUser(user));
      if (user && user.role === 'user') {
        dispatch(reconcileDriverUid({ realDriverUid: user.uid }));
      }
    });
    return unsubscribe;
  }, [dispatch]);

  useEffect(() => {
    if (!initialized) {
      return;
    }
    void dispatch(initializeShipments());
  }, [dispatch, initialized]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== 'fleetflow_shipments_v1') {
        return;
      }
      const latest = loadPersistedShipments();
      if (latest) {
        dispatch(hydrateShipments(latest));
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [dispatch]);
}
