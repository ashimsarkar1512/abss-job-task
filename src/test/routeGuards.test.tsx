import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '../app/store';
import { setAuthUser } from '../features/auth/authSlice';
import { hydrateShipments } from '../features/shipments/shipmentsSlice';
import { AppRouter } from '../routes/AppRouter';
import { appTheme } from '../theme/theme';
import type { AuthUser } from '../types/auth';

function renderAtRoute(initialRoute: string, user: AuthUser | null, initialized = true) {
  const store = createAppStore();
  if (initialized) {
    store.dispatch(setAuthUser(user));
  }
  store.dispatch(hydrateShipments([]));

  return render(
    <Provider store={store}>
      <ThemeProvider theme={appTheme}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <AppRouter />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  );
}

describe('RBAC Route Guards', () => {
  it('redirects unauthenticated visitors from /admin and /workspace to /login', async () => {
    renderAtRoute('/admin', null, true);
    expect(await screen.findByText(/Sign in to FleetFlow/i)).toBeInTheDocument();

    renderAtRoute('/workspace', null, true);
    expect((await screen.findAllByText(/Sign in to FleetFlow/i)).length).toBeGreaterThan(0);
  });

  it('redirects Normal User (Driver) away from /admin to /workspace', async () => {
    renderAtRoute(
      '/admin',
      {
        uid: 'driver-uid',
        email: 'driver@dispatch.demo',
        displayName: 'Delivery Driver',
        role: 'user',
      },
      true,
    );
    expect(await screen.findByText(/FleetFlow Driver Workspace/i)).toBeInTheDocument();
  });

  it('redirects Admin away from /workspace to /admin', async () => {
    renderAtRoute(
      '/workspace',
      {
        uid: 'admin-uid',
        email: 'admin@dispatch.demo',
        displayName: 'Dispatch Manager',
        role: 'admin',
      },
      true,
    );
    expect(await screen.findByText(/FleetFlow Dispatch Console/i)).toBeInTheDocument();
  });

  it('shows Firebase auth loading indicator while auth is uninitialized', () => {
    renderAtRoute('/admin', null, false);
    expect(screen.getByText(/Verifying Firebase session/i)).toBeInTheDocument();
  });
});
