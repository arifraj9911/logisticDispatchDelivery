# Logistics & Delivery Route Dispatch Console

A role-based Logistics & Delivery Route Dispatch web application built with **React**, **TypeScript**, **Material UI (MUI)**, **Redux Toolkit**, **Firebase Authentication**, and **@dnd-kit**.

Dispatch Managers can assign parcels, prioritize deliveries, inspect full cart manifests, and monitor status/failure notes across a high-density Master Shipment Table. Delivery Drivers receive their ordered route queue, track live KPIs and remaining Cash-on-Delivery (COD), reorder stops via drag-and-drop, inspect expandable parcel manifests, and record deliveries or failures with notes.

---

## Features

### Authentication & Role-Based Access (`/login`)

- Firebase Email/Password authentication with strict route guards (`ProtectedRoute`).
- Waits for `onAuthStateChanged` initialization to prevent premature redirects on reload.
- Role-aware shared `AppBar` with role badge, user email, and logout action.
- Client-side validation, loading indicator, password visibility toggle, and user-friendly Firebase error messages.
- One-click **Fill Admin Demo** and **Fill Driver Demo** helper buttons (fills demo email and focuses the password field).

### Delivery Driver Workspace (`/workspace`)

- **Top KPI Cards:** Assigned Stops count, Completed Deliveries (`X / Y` with progress bar), and Remaining COD Cash to Collect.
- **Draggable Route Sequence:** Vertical drag-and-drop route ordering (`@dnd-kit/sortable`) with pointer, touch, and keyboard support; persists `routeOrder` in Redux and `localStorage`.
- **Expandable Parcel Manifest:** Toggle `Manifest (N)` on any stop card to inspect the full product list (title, quantity, unit price, subtotal, discounted COD total).
- **Delivery Execution Actions:**
  - **Deliver** marks a stop `Delivered` with a green **COD Collected** badge and updates KPIs immediately.
  - **Fail** opens a dialog with quick-select presets and a validated `driverNote` input, marking the stop `Failed` and displaying the saved reason.

### Dispatch Manager Console (`/admin`)

- **Split-Screen Drag-and-Drop Dispatch Board:** Side-by-side **Unassigned Shipments Pool** and **Active Driver Queue (`driver@dispatch.demo`)** with count badges, `<DragOverlay>` (no scroll clipping), and quick-move arrow buttons.
- **Master Shipment Table (10 Columns, Overflow-Safe):**
  - Instant search (`Tracking ID` or `Recipient Name`) + filters for **Status**, **Priority**, and **City**.
  - Sticky left `Tracking ID` column and sticky right `Actions` column with solid backgrounds and crisp borders inside `overflowX: 'auto'`.
  - Truncated street addresses and parcel manifest summaries with full MUI `Tooltip` previews.
  - Inline MUI `Select` dropdowns for **Priority** (`Standard` / `Express` / `Fragile`) and **Status** (`Unassigned` / `Out for Delivery` / `Delivered` / `Failed`) with driver note tooltip indicators.
  - Setting an `Unassigned` row to `Out for Delivery` automatically assigns it to `driver@dispatch.demo` so the driver queue stays synchronized.
  - **View Cart** opens a right-side `Drawer` displaying live shipment metadata, driver notes, and full cart product details.

---

## Tech Stack

| Layer             | Technology                                                                  |
| ----------------- | --------------------------------------------------------------------------- |
| Framework & Build | React 19, TypeScript (strict), Vite 8                                       |
| UI Library        | `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled` |
| State Management  | `@reduxjs/toolkit`, `react-redux` + `localStorage` persistence middleware   |
| Routing           | `react-router-dom` (3 primary routes: `/login`, `/workspace`, `/admin`)     |
| Authentication    | `firebase` (Firebase Auth Email/Password)                                   |
| Drag & Drop       | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`                  |
| Seed Data API     | DummyJSON (`users?limit=25` and `carts?limit=20`)                           |

---

## Application Routes & Role Mapping

| Route        | Allowed Role                 | Behavior                                                                  |
| ------------ | ---------------------------- | ------------------------------------------------------------------------- |
| `/login`     | Public                       | Redirects authenticated users to their role dashboard                     |
| `/workspace` | `'user'` (Delivery Driver)   | Admins are redirected to `/admin`; unauthenticated users to `/login`      |
| `/admin`     | `'admin'` (Dispatch Manager) | Drivers are redirected to `/workspace`; unauthenticated users to `/login` |

- `admin@dispatch.demo` → role: `'admin'` → `/admin`
- `driver@dispatch.demo` → role: `'user'` → `/workspace`

---

## Project Structure

```text
src/
├── components/
│   ├── admin/          # DispatchBoard, DispatchBoardColumn, DispatchCard, MasterShipmentTable, ShipmentManifestDrawer
│   ├── workspace/      # DriverKpiCards, DriverRouteList, RouteStopCard, FailureReasonDialog
│   ├── AppLayout.tsx
│   ├── ErrorBoundary.tsx
│   ├── FullScreenLoader.tsx
│   ├── Navbar.tsx
│   └── ProtectedRoute.tsx
├── config/
│   └── firebase.ts     # HMR-safe singleton Firebase initialization & env validation
├── constants/
│   ├── auth.ts         # Routes, role labels, demo emails, role resolvers
│   ├── dispatch.ts     # Storage keys, DummyJSON endpoints, seed constants
│   └── shipmentStyles.ts
├── pages/
│   ├── AdminPage.tsx
│   ├── LoginPage.tsx
│   └── WorkspacePage.tsx
├── services/
│   ├── authService.ts
│   ├── dummyJsonApi.ts
│   └── storageService.ts
├── store/
│   ├── authSlice.ts
│   ├── hooks.ts
│   ├── selectors.ts    # Memoized createSelector KPIs, queues, pool & cities
│   ├── shipmentsSlice.ts
│   └── store.ts        # Listener middleware persisting shipments to localStorage
├── theme/
│   └── theme.ts        # Custom MUI theme (Navy Admin / Teal Driver)
├── types/
│   ├── auth.ts
│   └── shipment.ts
└── utils/
    └── formatters.ts   # Currency rounding & USD formatting
```

---

## Local Setup Instructions

### Prerequisites

- Node.js (v22.18+ or v24 LTS recommended; note latest `firebase` declares `node >= 24.12.0` engine warnings)
- npm 10+

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

The ready-to-use Firebase Web App credentials for this demo project are included in `.env.example`. Copy `.env.example` directly into a new `.env` file in the project root (`.env` is gitignored):

**macOS / Linux / Git Bash:**
```bash
cp .env.example .env
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

After copying `.env.example` to `.env`, the application will automatically load the required `VITE_FIREBASE_*` keys on startup:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

> **Optional — Using your own Firebase project:**
> 1. Open the [Firebase Console](https://console.firebase.google.com/) and create or select a project.
> 2. Enable **Build → Authentication → Sign-in method → Email/Password**.
> 3. Under **Authentication → Users**, create `admin@dispatch.demo` and `driver@dispatch.demo`.
> 4. Copy your Web App config from **Project Settings → General → Your apps** and replace the values inside `.env`.

### 3. Start the Development Server

```bash
npm run dev
```

---

## Demo Credentials

| Role                             | Email                  | Password          | Landing Route |
| -------------------------------- | ---------------------- | ----------------- | ------------- |
| **Admin: Dispatch Manager**      | `admin@dispatch.demo`  | `admin@dispatch`  | `/admin`      |
| **Normal User: Delivery Driver** | `driver@dispatch.demo` | `driver@dispatch` | `/workspace`  |

---

## Data Seeding & Persistence

- On first load (when both Redux state and `localStorage` are empty), `fetchInitialShipments` calls DummyJSON in parallel:
  - `GET https://dummyjson.com/users?limit=25`
  - `GET https://dummyjson.com/carts?limit=20`
- The 20 carts are mapped 1-to-1 with user records into `TRK-1001` through `TRK-1020`, with the first 4 seeded as `Out for Delivery` for `driver@dispatch.demo` and the remaining 16 as `Unassigned`.
- All shipment changes (assign, unassign, route reorder, priority edits, delivery status, and failure notes) persist automatically to `localStorage` under `dispatch_console_shipments_v1`, surviving reloads and cross-role switches.
- **To reset seed data:** Open DevTools → Application → Local Storage → delete `dispatch_console_shipments_v1` and refresh the page.

---

## Available Scripts

| Command             | Description                                                                |
| ------------------- | -------------------------------------------------------------------------- |
| `npm run dev`       | Start Vite development server with HMR                                     |
| `npm run build`     | Run strict TypeScript check (`tsc -b`) and production build (`vite build`) |
| `npm run typecheck` | Type-check project without emitting build artifacts                        |
| `npm run lint`      | Run ESLint across all TypeScript/TSX files                                 |
| `npm run preview`   | Preview the production `dist/` bundle locally                              |

---
