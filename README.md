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

| Layer | Technology |
| --- | --- |
| Framework & Build | React 19, TypeScript (strict), Vite 8 |
| UI Library | `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled` |
| State Management | `@reduxjs/toolkit`, `react-redux` + `localStorage` persistence middleware |
| Routing | `react-router-dom` (3 primary routes: `/login`, `/workspace`, `/admin`) |
| Authentication | `firebase` (Firebase Auth Email/Password) |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| Seed Data API | DummyJSON (`users?limit=25` and `carts?limit=20`) |

---

## Application Routes & Role Mapping

| Route | Allowed Role | Behavior |
| --- | --- | --- |
| `/login` | Public | Redirects authenticated users to their role dashboard |
| `/workspace` | `'user'` (Delivery Driver) | Admins are redirected to `/admin`; unauthenticated users to `/login` |
| `/admin` | `'admin'` (Dispatch Manager) | Drivers are redirected to `/workspace`; unauthenticated users to `/login` |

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
- A Firebase project with **Authentication → Email/Password** enabled

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Firebase Authentication
1. Open the [Firebase Console](https://console.firebase.google.com/) and create or select a project.
2. Navigate to **Build → Authentication → Sign-in method** and enable **Email/Password**.
3. Navigate to **Authentication → Users** and create the two demo accounts:
   - `admin@dispatch.demo`
   - `driver@dispatch.demo`
4. Open **Project Settings → General → Your apps → Web app (`</>`)** to copy your config values.

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase Web App credentials (`.env` is gitignored):

```bash
cp .env.example .env
```

#### `.env.example` Template
```env
# Firebase Authentication Configuration
# Copy this file to `.env` and replace placeholder values with your Firebase Web App config.
# Firebase Console -> Project Settings -> General -> Your apps -> Web app

VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Start the Development Server
```bash
npm run dev
```

---

## Demo Credentials

> Use the passwords you configured for these accounts in **Firebase Console → Authentication → Users**. Replace the placeholders below with your actual demo passwords if sharing this repository privately with reviewers.

| Role | Email | Password | Landing Route |
| --- | --- | --- | --- |
| **Admin: Dispatch Manager** | `admin@dispatch.demo` | `<set-in-firebase-console>` | `/admin` |
| **Normal User: Delivery Driver** | `driver@dispatch.demo` | `<set-in-firebase-console>` | `/workspace` |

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

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Run strict TypeScript check (`tsc -b`) and production build (`vite build`) |
| `npm run typecheck` | Type-check project without emitting build artifacts |
| `npm run lint` | Run ESLint across all TypeScript/TSX files |
| `npm run preview` | Preview the production `dist/` bundle locally |

---

## Deployment

This project includes SPA rewrite configs for client-side routing (`/login`, `/workspace`, `/admin`). After deploying, add your production domain to **Firebase Console → Authentication → Settings → Authorized domains**.

### Option 1: Vercel
`vercel.json` is pre-configured to rewrite all routes to `/index.html`.
1. Import the repository in [Vercel](https://vercel.com/).
2. Set Framework Preset to **Vite**, Build Command to `npm run build`, and Output Directory to `dist`.
3. Add all 6 `VITE_FIREBASE_*` environment variables in **Project Settings → Environment Variables**.
4. Deploy.

### Option 2: Netlify
`public/_redirects` is pre-configured (`/* /index.html 200`).
1. Connect the repository in [Netlify](https://www.netlify.com/).
2. Set Build Command to `npm run build` and Publish Directory to `dist`.
3. Add all 6 `VITE_FIREBASE_*` environment variables under **Site configuration → Environment variables**.
4. Deploy.

### Option 3: Firebase Hosting
1. Install CLI and sign in: `npm install -g firebase-tools && firebase login`
2. Run `firebase init hosting` and choose:
   - Public directory: `dist`
   - Configure as a single-page app (rewrite all urls to `/index.html`): **Yes**
   - Overwrite `dist/index.html`: **No**
3. Build and deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```
