# QRUCHI Admin — Phase 02 Frontend

Independent restaurant administration frontend for the **QRUCHI** digital QR menu and ordering platform.

> **Frontend Demonstration Only**: This application uses local mock datasets and browser `localStorage` persistence via Zustand. It does **not** include a backend server, database, authentication service, or live payment gateway.

## Tech Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** + official QRUCHI CSS custom properties (`light` & `dark` themes)
- **Motion for React** (`motion`) + QRUCHI Gooey Blob SVG button system
- **Zustand** (`persist` middleware for local demonstration state)
- **Recharts** (responsive Revenue & Category charts)
- **Lucide React**

## Primary Modules & Routes

- `/` → Redirects to `/dashboard`
- `/dashboard` — Sales Dashboard (date range filters, animated KPIs, paid revenue area chart, category horizontal bar chart, order/payment lifecycle breakdown, bestselling dishes, recent transactions)
- `/orders` — Live Order Management (filter tabs with counts, search by token/table, card & table views, order confirmation, rejection with reason modal, order detail drawer, PNG/print slip export)
- `/orders/[orderId]` — Full-page branded Order Slip & Timeline view
- `/menu` — Menu Manager (overview KPIs, search & dietary/category/availability filters, instant ON/OFF `isAvailable` switch, archive/restore, Customer Menu Preview modal)
- `/menu/new` — Add New Dish editor (local image preview, minor-unit pricing, customisation groups builder)
- `/menu/[itemId]/edit` — Edit Existing Dish (prepopulated, unsaved-changes guard)
- `/menu/categories` — Category Management (create, edit, reorder, archive with safe dish reassignment)

## Shared Data Contract for Backend Integration

All types in `src/types/index.ts` preserve compatibility with the QRUCHI customer application:

1. **Menu (`MenuItem`, `MenuCategory`)**:
   - Prices use integer minor units (`priceMinor`, `originalPriceMinor`, `priceDeltaMinor` in paise).
   - Availability uses `isAvailable: boolean` (dishes remain listed when `false`).
   - Soft deletion uses `isArchived?: boolean` so historical `MockOrder` snapshots remain intact.
2. **Orders (`MockOrder`, `OrderStatus`, `PaymentStatus`)**:
   - `orderStatus`: `"pending_confirmation" | "confirmed" | "rejected" | "cancelled"`
   - `paymentStatus`: `"not_initiated" | "awaiting_payment" | "payment_processing" | "payment_failed" | "payment_expired" | "paid" | null`
   - Confirmed orders transition to `awaiting_payment`; rejected/cancelled orders cannot enter payment stages.
3. **Demo Simulation Controls (`src/components/demo/DemoSimulationPanel.tsx`)**:
   - Gated behind `ENABLE_DEMO_CONTROLS` (`src/config/demo-controls.ts`) and separated from normal operational controls.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

Verification scripts:

```bash
npm run typecheck
npm run lint
npm run build
```
