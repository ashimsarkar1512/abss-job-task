import { ThemeProvider } from '@mui/material';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createAppStore } from '../app/store';
import { setAuthUser } from '../features/auth/authSlice';
import { hydrateShipments } from '../features/shipments/shipmentsSlice';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { DriverWorkspacePage } from '../pages/DriverWorkspacePage';
import { appTheme } from '../theme/theme';
import type { Shipment } from '../types/shipment';

const seedShipments: Shipment[] = [
  {
    id: 'shipment-1',
    trackingId: 'TRK-1001',
    userId: 1,
    cartId: 1,
    recipient: 'Liam Martinez',
    company: 'Apex Freight',
    phone: '+1 555-0101',
    streetAddress: '742 Evergreen Terrace',
    city: 'Springfield',
    state: 'IL',
    postalCode: '62704',
    manifestItems: [
      { id: 1, title: 'Wireless Keyboard', quantity: 2, price: 60, subtotal: 120 },
    ],
    codAmount: 120,
    assignedDriverId: 'driver-uid',
    routeOrder: 0,
    status: 'Out for Delivery',
    priority: 'Express',
    driverNote: '',
  },
  {
    id: 'shipment-2',
    trackingId: 'TRK-1002',
    userId: 2,
    cartId: 2,
    recipient: 'Emily Johnson',
    company: 'Northstar Co',
    phone: '+1 555-0202',
    streetAddress: '104 Boulevard Drive',
    city: 'Austin',
    state: 'TX',
    postalCode: '78701',
    manifestItems: [
      { id: 2, title: 'USB-C Dock', quantity: 1, price: 85, subtotal: 85 },
    ],
    codAmount: 85,
    assignedDriverId: null,
    routeOrder: -1,
    status: 'Unassigned',
    priority: 'Fragile',
    driverNote: '',
  },
];

describe('Admin & Driver Interactive UI Flows', () => {
  it('filters shipments by search query and expands parcel manifest in Admin table', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(
      setAuthUser({
        uid: 'admin-uid',
        email: 'admin@dispatch.demo',
        displayName: 'Dispatch Manager',
        role: 'admin',
      }),
    );
    store.dispatch(hydrateShipments(seedShipments));

    render(
      <Provider store={store}>
        <ThemeProvider theme={appTheme}>
          <MemoryRouter initialEntries={['/admin']}>
            <AdminDashboardPage />
          </MemoryRouter>
        </ThemeProvider>
      </Provider>,
    );

    const table = screen.getByRole('table', { name: /Master shipment table/i });
    expect(within(table).getByText('TRK-1001')).toBeInTheDocument();
    expect(within(table).getByText('TRK-1002')).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Search shipments by Tracking ID or Recipient/i);
    await user.type(searchInput, 'TRK-1002');

    expect(within(table).queryByText('TRK-1001')).not.toBeInTheDocument();
    expect(within(table).getByText('TRK-1002')).toBeInTheDocument();

    const expandBtn = screen.getByLabelText(/Expand manifest for TRK-1002/i);
    await user.click(expandBtn);
    expect(screen.getByText('USB-C Dock')).toBeInTheDocument();
  });

  it('requires failure reason in Driver dialog and updates COD KPI on delivery actions', async () => {
    const user = userEvent.setup();
    const store = createAppStore();
    store.dispatch(
      setAuthUser({
        uid: 'driver-uid',
        email: 'driver@dispatch.demo',
        displayName: 'Delivery Driver',
        role: 'user',
      }),
    );
    store.dispatch(hydrateShipments(seedShipments));

    render(
      <Provider store={store}>
        <ThemeProvider theme={appTheme}>
          <MemoryRouter initialEntries={['/workspace']}>
            <DriverWorkspacePage />
          </MemoryRouter>
        </ThemeProvider>
      </Provider>,
    );

    // Remaining COD KPI starts at $120.00
    expect(
      screen.getByRole('heading', { level: 4, name: '$120.00' }),
    ).toBeInTheDocument();

    // Open Fail dialog
    await user.click(screen.getByText('Fail'));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Report Failed Delivery/i)).toBeInTheDocument();

    // Submitting empty reason shows validation error
    await user.click(within(dialog).getByRole('button', { name: /Save Failure Note/i }));
    expect(
      await within(dialog).findByText(/at least 3 characters/i),
    ).toBeInTheDocument();

    // Enter valid reason & submit
    const noteInput = within(dialog).getByLabelText(/Failure Reason/i);
    await user.type(noteInput, 'Customer unavailable at gate');
    await user.click(within(dialog).getByRole('button', { name: /Save Failure Note/i }));

    expect(
      await screen.findByText(/Customer unavailable at gate/i),
    ).toBeInTheDocument();
    // Remaining COD KPI drops to $0.00 since failed stop is excluded
    expect(
      await screen.findByRole('heading', { level: 4, name: '$0.00' }),
    ).toBeInTheDocument();
  });
});
