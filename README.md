# FleetFlow — Logistics & Delivery Route Dispatch Console

An enterprise-grade, single-page **Logistics & Delivery Route Dispatch Console** built with **React**, **TypeScript**, **Material UI (MUI)**, **Redux Toolkit**, **Firebase Authentication**, **@dnd-kit**, **Recharts**, and **DummyJSON**.

Built for the **ABSS Frontend / ReactJS Developer Take-Home Assessment**, FleetFlow connects two operational roles across a strict 3-route architecture (`/login`, `/admin`, `/workspace`) using Redux Toolkit + `localStorage` as the live client-side database.

---

## 1. Key Features

### Authentication & Role-Based Route Guards (`/login`)
- **Real Firebase Email/Password Authentication** with `browserLocalPersistence`.
- **Role-Based Access Control (RBAC)**:
  - `admin@dispatch.demo` &rarr; `admin` role &rarr; routes to `/admin`.
  - `driver@dispatch.demo` &rarr; `user` role &rarr; routes to `/workspace`.
- **Strict Router-Level Guards**:
  - Unauthenticated users visiting `/admin` or `/workspace` are redirected to `/login`.
  - Normal users (`driver`) navigating manually to `/admin` are immediately redirected to `/workspace`.
  - Admin users navigating manually to `/workspace` are redirected to `/admin`.
  - Auth initialization waits for `onAuthStateChanged` before evaluating protected routes.
- **One-Click Demo Credential Helper** on `/login` for both Admin and Driver roles, plus inline MUI Alert validation and Firebase setup instructions.
- **Shared AppBar Logout** for instant role switching during verification.

### Dispatch Manager Console (`/admin`)
- **5 Live Redux KPI Cards**: Total Shipments, Unassigned, Active Deliveries (`Out for Delivery`), Delivered, and Failed.
- **Recharts Fleet Analytics**:
  - Shipment Status Distribution (Donut chart)
  - Delivery Performance & COD Value by Stage (Bar chart)
  - Priority Distribution (`Standard`, `Express`, `Fragile`)
- **Split-Screen Drag-and-Drop Dispatch Board (`@dnd-kit`)**:
  - **Container A — Unassigned Shipments Pool**
  - **Container B — Active Driver Queue**
  - Dragging from Pool &rarr; Driver Queue assigns the shipment to the driver (`status: 'Out for Delivery'`), sets `routeOrder`, and syncs immediately to `/workspace`.
  - Supports reordering inside the Driver Queue, returning shipments to the Pool, duplicate assignment prevention, and accessible quick-assign/unassign buttons.
- **High-Density Master Shipment Table (9 Columns)**:
  - Sticky left `Tracking ID` column and sticky right `Actions` column inside a horizontally scrollable `TableContainer`.
  - Fixed column widths and `noWrap` truncation with MUI `Tooltip` popovers so long addresses and manifests never distort row heights.
  - Instant search (by Tracking ID or Recipient) + combined filters (`Status`, `Priority`, `City`).
  - Inline editing for `Priority` and `Status` updating Redux immediately.
  - Expandable nested row (`Collapse`) showing full recipient contact info, driver failure notes, and itemized parcel manifest.

### Delivery Driver Workspace (`/workspace`)
- **Driver Header**: Greeting, formatted current date, driver email identity, and Logout button.
- **3 Live Route KPIs**:
  - Assigned Stops Count
  - Completed Deliveries (`completed / assigned` + completion %)
  - **Remaining COD Cash to Collect** (counts only pending `Out for Delivery` stops; `Delivered` and `Failed` stops are excluded)
- **Sortable Route Sequencing (`@dnd-kit/sortable`)**:
  - Vertical drag-and-drop stop reordering with sequence badges (`1`, `2`, `3`...) updating `routeOrder` in Redux and persisting to `localStorage`.
- **Expandable Parcel Manifests**:
  - MUI `Collapse` drawer per stop listing Product Title, Quantity, Unit Price, Subtotal, and COD Total.
- **Delivery Execution Actions**:
  - **Deliver** chip marks the shipment `Delivered` and deducts its COD from pending cash.
  - **Fail** chip opens an MUI `Dialog` validated with React Hook Form + Zod requiring a failure reason saved to `driverNote`.

---

## 2. Screenshots

> Run the app locally or deploy to Vercel and add screenshots of `/login`, `/admin`, and `/workspace` here before final submission:
>
> - `docs/screenshots/login.png` — Firebase Login & Demo Helper
> - `docs/screenshots/admin-console.png` — Dispatch Board, Analytics & Sticky Table
> - `docs/screenshots/driver-workspace.png` — Sortable Route Cards & Manifest Collapse

---

## 3. Technology Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 + TypeScript + Vite |
| UI Library | Material UI (`@mui/material`, `@mui/icons-material`) |
| State Management | Redux Toolkit (`createEntityAdapter`, `createListenerMiddleware`, memoized `createSelector`) + React Redux |
| Routing | React Router DOM v7 (3 primary routes: `/login`, `/admin`, `/workspace`) |
| Authentication | Firebase Authentication (`firebase/auth`) |
| Seed Data API | DummyJSON (`https://dummyjson.com/users?limit=25` & `/carts?limit=20`) |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| Charts | Recharts |
| Forms & Validation | React Hook Form + Zod + `@hookform/resolvers` |
| Persistence | Browser `localStorage` (`fleetflow_shipments_v1`) |
| Testing | Vitest + React Testing Library + jsdom |
| Deployment | Vercel (`vercel.json` SPA rewrites) |

---

## 4. Project Architecture

```text
src/
├── app/
│   ├── hooks.ts                 # Typed useAppDispatch & useAppSelector hooks
│   └── store.ts                 # Redux store + LocalStorage listener middleware
├── assets/
│   └── fleetflow-logo.svg       # Brand SVG mark
├── components/
│   ├── common/                  # StatusChip, PriorityChip, TruncatedText, EmptyState, LoadingSkeleton
│   ├── layout/                  # AppShell, Navbar, Sidebar
│   └── notifications/           # Global AppSnackbar
├── features/
│   ├── admin/                   # AdminKpiGrid, AnalyticsSection, DispatchBoard, MasterShipmentTable, ShipmentTableRow
│   ├── auth/                    # authSlice, authSelectors, LoginForm
│   ├── driver/                  # DriverKpiGrid, SortableRouteList, RouteStopCard, ParcelManifestCollapse, FailureReasonDialog
│   ├── shipments/               # shipmentsSlice, shipmentsThunks, shipmentsSelectors
│   └── ui/                      # uiSlice (snackbar notifications)
├── hooks/
│   └── useAuthInit.ts           # Firebase auth listener, shipment hydration, cross-tab storage sync
├── pages/
│   ├── AdminDashboardPage.tsx   # /admin
│   ├── DriverWorkspacePage.tsx  # /workspace
│   └── LoginPage.tsx            # /login
├── routes/
│   ├── AppRouter.tsx            # Strict 3-route router configuration
│   └── ProtectedRoute.tsx       # Auth & role-based route guard
├── services/
│   ├── dummyJsonApi.ts          # DummyJSON REST API client
│   ├── firebase.ts              # Firebase App & Auth integration + role mapping
│   └── storage.ts               # Zod-validated LocalStorage persistence
├── test/                        # Vitest unit & integration test suites
├── theme/
│   └── theme.ts                 # Custom Enterprise Navy & Teal MUI theme
├── types/
│   ├── auth.ts
│   ├── mui-icons.d.ts
│   ├── shipment.ts
│   └── ui.ts
└── utils/
    ├── formatters.ts            # Currency, address, manifest, date formatters
    └── shipmentTransform.ts     # DummyJSON users + carts 1-to-1 merger
```

---

## 5. Installation & Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env
```

Fill `.env` with your Firebase Web App credentials (see **Firebase Configuration** below).

---

## 6. Environment Variables (`.env.example`)

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

# Optional Demo Account Email Overrides (defaults shown below)
VITE_ADMIN_EMAIL=admin@dispatch.demo
VITE_DRIVER_EMAIL=driver@dispatch.demo
# Optional: Set the Firebase UID of your driver@dispatch.demo user if known
# VITE_DRIVER_UID=
```

> **Security Note:** Never commit `.env` files containing live API secrets or credentials.

---

## 7. Firebase Configuration & Demo Account Setup

1. Create a Firebase project at [https://console.firebase.google.com](https://console.firebase.google.com).
2. Register a **Web App** in Project Settings and copy the `firebaseConfig` values into `.env`.
3. Go to **Authentication &rarr; Sign-in method** and enable **Email/Password**.
4. Go to **Authentication &rarr; Users** and create the two demo accounts:

### Demo Account Credentials (Configured for Review)

| Role | Email | Password | Target Route |
| :--- | :--- | :--- | :--- |
| **Admin (Dispatch Manager)** | `admin@dispatch.demo` | `123456` | `/admin` |
| **Normal User (Delivery Driver)** | `driver@dispatch.demo` | `123456` | `/workspace` |

> You can also use the one-click **Fill Admin Demo** / **Fill Driver Demo** buttons directly on `/login` to populate these credentials automatically.

5. For production deployment, add your Vercel domain under **Authentication &rarr; Settings &rarr; Authorized domains**.

---

## 8. DummyJSON Integration & Data Seeding

On initial launch (when `localStorage` key `fleetflow_shipments_v1` has no valid persisted data), `initializeShipments` concurrently fetches:
- `GET https://dummyjson.com/users?limit=25`
- `GET https://dummyjson.com/carts?limit=20`

`mergeUsersAndCartsToShipments` maps each cart 1-to-1 to a DummyJSON user record, extracts recipient name, phone, company, full street address, line items (`title`, `quantity`, `price`, `subtotal`), and `cart.discountedTotal` as `codAmount`, then enriches each record with `trackingId` (`TRK-1001`..`TRK-1020`), `assignedDriverId`, `routeOrder`, `status`, `priority`, and `driverNote`.

Persisted shipment data in `localStorage` is never overwritten on page refresh. You can intentionally reset and re-seed from DummyJSON anytime via **Re-seed DummyJSON** in the Admin sidebar.

---

## 9. Development, Test & Build Commands

```bash
# Start local development server
npm run dev

# Run TypeScript type check
npm run typecheck

# Run ESLint
npm run lint

# Run Vitest unit & UI integration tests
npm test

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 10. Vercel Deployment Instructions

`vercel.json` is pre-configured with SPA rewrites so direct navigation to `/login`, `/admin`, and `/workspace` resolves cleanly to `index.html`.

1. Push the repository to GitHub (ensure `.env` is ignored via `.gitignore`).
2. Import the repository in **Vercel** (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. Add all `VITE_FIREBASE_*` environment variables (and optional `VITE_ADMIN_EMAIL` / `VITE_DRIVER_EMAIL`) in **Vercel &rarr; Project Settings &rarr; Environment Variables**.
4. Deploy and copy your live `*.vercel.app` domain.
5. Add that Vercel domain to **Firebase Console &rarr; Authentication &rarr; Settings &rarr; Authorized domains**.

---

## 11. Known Limitations

- **Client-Side Mock Database**: Per assessment rules, shipments live in Redux + `localStorage` on the client browser rather than a remote Firestore/SQL backend; Admin-to-Driver synchronization occurs immediately within the same browser profile (across role switches or tabs via `storage` events).
- **Single Demo Driver Queue**: The Dispatch Board targets the configured demo driver account (`driver@dispatch.demo`) as specified in the assessment brief.
