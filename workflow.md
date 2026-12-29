# AI Execution Blueprint: Logistics & Delivery Route Dispatch Console

> **Instructions for Antigravity AI:** Follow this document sequentially from **Phase 1 to Phase 7**. Do not skip requirements. Maintain strict TypeScript typing, idiomatic Material UI (MUI) styling, and Redux Toolkit best practices.

---

## 1. Tech Stack & Architecture Rules
- **Framework:** React 18+ with Vite & TypeScript
- **UI Library:** `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`
- **State Management:** `@reduxjs/toolkit`, `react-redux` (persisted to `localStorage` so Admin/Driver state survives reloads and role switches)
- **Routing:** `react-router-dom` (v6+) — **Strictly 3 primary routes:** `/login`, `/workspace`, `/admin`
- **Authentication:** `firebase` (Firebase Auth Email/Password)
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (or `@hello-pangea/dnd`)
- **Seed Data API:** DummyJSON (`https://dummyjson.com/users?limit=25` and `https://dummyjson.com/carts?limit=20`)

---

## 2. Data Models & Redux Schema

### Shipment Type (`src/types/shipment.ts`)
```ts
export type ShipmentStatus = 'Unassigned' | 'Out for Delivery' | 'Delivered' | 'Failed';
export type ShipmentPriority = 'Standard' | 'Express' | 'Fragile';

export interface ParcelProduct {
  id: number;
  title: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Shipment {
  id: number;
  trackingId: string; // e.g., "TRK-1001"
  recipientName: string; // `${firstName} ${lastName}`
  phone: string;
  companyName: string;
  streetAddress: string; // address.address
  city: string; // address.city
  state: string; // address.state
  postalCode: string; // address.postalCode
  products: ParcelProduct[]; // from cart.products
  codTotal: number; // from cart.discountedTotal
  assignedDriverId: string | null; // null = Unassigned, or driver's email/UID
  routeOrder: number; // integer for driver sorting
  status: ShipmentStatus;
  priority: ShipmentPriority;
  driverNote: string; // failure reason or delivery note
}
```

### Auth Role Mapping
- `admin@dispatch.demo` -> role: `'admin'` -> redirects to `/admin`
- `driver@dispatch.demo` -> role: `'user'` -> redirects to `/workspace`

---

## 3. Step-by-Step Implementation Phases

### Phase 1: Project Initialization & Configuration
1. Initialize Vite React + TypeScript project.
2. Install dependencies:
   `npm install @mui/material @emotion/react @emotion/styled @mui/icons-material @reduxjs/toolkit react-redux react-router-dom firebase @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`
3. Create `.env.example` and `src/config/firebase.ts` using `import.meta.env.VITE_FIREBASE_*` variables.
4. Set up a clean MUI custom theme (`src/theme/theme.ts`) with professional logistics colors (Primary Navy/Blue for Admin, Teal/Emerald accents for Driver, clean neutral backgrounds).

### Phase 2: Redux Store & DummyJSON Seeding
1. Create `src/store/store.ts` with `authSlice` and `shipmentsSlice`.
2. Add `localStorage` persistence middleware/helper so `shipments` state persists across page reloads.
3. Create `fetchInitialShipments` async thunk in `src/store/shipmentsSlice.ts`:
   - Only run if Redux store / `localStorage` has no shipments.
   - Fetch `GET https://dummyjson.com/users?limit=25` and `GET https://dummyjson.com/carts?limit=20` in parallel (`Promise.all`).
   - Map each of the 20 carts 1-to-1 with a user record.
   - Enrich each record with `trackingId` (`TRK-${1001 + index}`), `priority` (mix of Standard/Express/Fragile), `status` (seed ~3-4 as `'Out for Delivery'` assigned to the demo driver, rest as `'Unassigned'`), `routeOrder`, and `driverNote: ''`.
4. Implement Redux reducers:
   - `assignShipmentToDriver({ shipmentId, driverId })` -> sets `assignedDriverId`, `status: 'Out for Delivery'`, updates `routeOrder`.
   - `unassignShipment(shipmentId)` -> sets `assignedDriverId: null`, `status: 'Unassigned'`.
   - `reorderDriverRoute(orderedIds: number[])` -> updates `routeOrder` indices accurately.
   - `updateShipmentStatus({ id, status, driverNote? })`
   - `updateShipmentPriority({ id, priority })`
5. Create memoized selectors (`createSelector`) for:
   - Unassigned shipments pool
   - Active driver queue (sorted by `routeOrder`)
   - Driver KPIs: `assignedStopsCount`, `completedDeliveriesCount`, `remainingCodCash`
   - Unique cities list (for Admin table filter)

### Phase 3: Authentication, Layout & Route Guards (`/login`)
1. Build `src/components/Navbar.tsx` (shared MUI `AppBar`):
   - App title, Role badge (`Admin: Dispatch Manager` or `Normal User: Delivery Driver`), user email, and **Logout** button.
2. Build `src/components/ProtectedRoute.tsx`:
   - Wait for Firebase `onAuthStateChanged` initialization before redirecting.
   - Unauthenticated users -> redirect to `/login`.
   - `'user'` accessing `/admin` -> redirect immediately to `/workspace`.
   - `'admin'` accessing `/workspace` -> redirect to `/admin`.
3. Build `src/pages/LoginPage.tsx`:
   - Centered MUI `Card` / `Paper` with Email & Password `TextField` validation.
   - Loading spinner on submit & MUI `Alert` for Firebase auth errors.
   - Two one-click helper buttons: **"Fill Admin Demo"** (`admin@dispatch.demo`) and **"Fill Driver Demo"** (`driver@dispatch.demo`).

### Phase 4: Delivery Driver Workspace (`/workspace`)
1. **Top KPI Section:** 3 MUI `Card` components in a responsive `Grid` displaying:
   - Assigned Stops Count
   - Completed Deliveries (e.g., `1 / 3`)
   - Remaining COD Cash to Collect (formatted currency `$XXX.XX`)
2. **Draggable Route Sequence List:**
   - Vertical Drag-and-Drop list of shipments assigned to the logged-in driver, sorted by `routeOrder`.
   - Dropping an item dispatches `reorderDriverRoute` to update Redux.
3. **Expandable Parcel Manifest:**
   - Each stop card shows: Drag handle, Route index badge, `trackingId`, `recipientName`, `priority` Chip, `codTotal`, truncated street address, and `phone`.
   - Toggle button (`Manifest (N)`) expands an MUI `Collapse` showing a clean sub-table of `products` (Product Title, Qty, Unit Price, Subtotal).
4. **Delivery Execution Actions:**
   - **Deliver** button -> marks status `'Delivered'` (shows green status chip & "COD Collected").
   - **Fail** button -> opens an MUI `Dialog` asking for a failure reason (`driverNote`). Saving updates status to `'Failed'` and stores the note in Redux.

### Phase 5: Dispatch Manager Console (`/admin`)
1. **Split-Screen Drag-and-Drop Dispatch Board:**
   - Two side-by-side containers:
     - Left: **Unassigned Shipments Pool** (with count badge)
     - Right: **Active Driver Queue (`driver@dispatch.demo`)** (with count badge)
   - Dragging a card from Left to Right dispatches `assignShipmentToDriver` (sets status `'Out for Delivery'`).
   - Dragging from Right to Left dispatches `unassignShipment` (sets status `'Unassigned'`).
2. **Master Shipment Table (High-Density & Overflow-Safe):**
   - **Search & Multi-Filter Bar:** Instant search input (Tracking ID or Recipient Name) + MUI `Select` filters for **Status**, **Priority**, and **City**.
   - **Table Columns (Minimum 9):**
     1. `Tracking ID` (**Sticky Left**)
     2. `Recipient & Company`
     3. `Phone`
     4. `Full Street Address` (truncated with `noWrap` + MUI `Tooltip`)
     5. `City / Postal Code`
     6. `Parcel Manifest Summary` (e.g., "3 items: Wireless Keyboard..." with `noWrap` + MUI `Tooltip`)
     7. `COD Total`
     8. `Priority` (**Inline MUI `Select`** to edit Standard/Express/Fragile directly)
     9. `Status` (**Inline MUI `Select`** or Chip with failure note tooltip)
     10. `Actions` (**Sticky Right** — "View Cart" button opening an MUI `Dialog`/`Drawer` with full manifest details)
   - **Overflow Discipline:** Wrap in `TableContainer` with `overflowX: 'auto'`. Apply `position: 'sticky'`, `left: 0` (first col) and `right: 0` (last col) with solid background and `zIndex` so scrolling never breaks row heights or overlaps text.

### Phase 6: Verification & Polish
- Test cross-role sync: Assign a shipment in `/admin` -> Logout -> Login as Driver -> Verify it appears in `/workspace` -> Mark as Failed with a note -> Logout -> Login as Admin -> Verify status & note updated in Master Table.
- Test route guards by manually typing `/admin` while logged in as Driver.
- Ensure zero TypeScript errors (`npm run build`).

### Phase 7: Documentation & Deployment
- Write a complete `README.md` containing:
  - Project overview & tech stack
  - Local setup instructions
  - `.env.example` template
  - Exact demo credentials for Admin and Driver
- Deploy to Vercel / Netlify / Firebase Hosting.