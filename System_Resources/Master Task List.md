# MarketMaster MMIS — Master Task List
> **Active BE Branch**: `MME-185-prefills-with-api-for-market-sho`
> **Active FE Branch**: `FE-For-MME-185-Branch-From-MME-183`
> **Both working trees**: Clean ✅ (no uncommitted changes)
> **Goal**: SSoT branches → Smoke Test → Procurement Feature Implementation

---

## PHASE 1 — Branch Consolidation (Single Source of Truth)

### 1A · Backend (MarketMasterApi)

> ⚠️ Order is critical — migration fixes MUST come before any rebase.

- [ ] **1A-1** `git fetch --all` on BE repo to refresh all remote refs
- [ ] **1A-2** Create safety backup tag: `git tag backup/MME-185-before-merge HEAD`
- [ ] **1A-3** Cherry-pick upstream migration hotfixes **in order**:
  - [ ] `git cherry-pick 4885dc9` (migration error fix — oldest)
  - [ ] `git cherry-pick 90fe5f3` (migration error fix — middle)
  - [ ] `git cherry-pick 128778a` (migration error fix — latest)
  - [ ] Resolve any conflicts in `prisma/migrations/` if they arise
- [ ] **1A-4** Pull remaining upstream `oits-dhaka-mmis-api/dev` changes:
  - [ ] `git merge oits-dhaka-mmis-api/dev --no-ff -m "merge: sync upstream dev into MME-185 SSoT"`
  - [ ] Resolve conflict: `prisma/schema.prisma` (3-way merge — keep local additions, accept upstream market-level CRUD additions)
  - [ ] Resolve conflict: `src/routes/index.js` (merge both sets of route registrations)
  - [ ] Resolve conflict: `src/controllers/payment.controller.js` (accept upstream idempotency + reverify; keep local unified payment service)
  - [ ] Resolve conflict: `src/services/billing.service.js` (keep local +47 additions, add upstream invoice-pdf changes)
  - [ ] Resolve conflict: `package.json` / `package-lock.json` (accept latest upstream lock, run `npm install`)
- [ ] **1A-5** Fix critical bug: add missing `prisma` import to `delivery.service.js`
  ```js
  // Add at top of src/services/delivery.service.js:
  const prisma = require('../lib/prisma'); // or match singleton pattern in project
  ```
- [ ] **1A-6** Fix middleware import inconsistency in `delivery.routes.js`:
  - Align `{ verifyToken, requireRole }` destructure to match the actual export from `auth.middleware.js`
- [ ] **1A-7** Add `authMiddleware` to `compliance.routes.js` (currently unprotected — security gap)
- [ ] **1A-8** Validate Prisma migration chain is intact:
  - [ ] `npx prisma migrate status` — confirm no pending/failed migrations
  - [ ] `npx prisma generate` — regenerate client
- [ ] **1A-9** Run `npm install` to sync dependencies after merge
- [ ] **1A-10** Commit merge result: `git commit -m "merge: SSoT — upstream dev + migration fixes + bug patches"`
- [ ] **1A-11** Push to a new SSoT branch: `git push oits-dhaka-mmis-api mmisapi-ssot-be`

---

### 1B · Frontend (MarketMasterERP)

- [ ] **1B-1** `git fetch --all` on FE repo
- [ ] **1B-2** Create safety backup tag: `git tag backup/FE-185-before-merge HEAD`
- [ ] **1B-3** **Delete** `temp_vendor_pay.tsx` immediately (73KB binary, must NOT be in codebase):
  ```bash
  git rm temp_vendor_pay.tsx
  git commit -m "chore: remove temp_vendor_pay.tsx binary artifact"
  ```
- [ ] **1B-4** Pull 3 missing commits from `oits-dhaka-mmis-erp/dev`:
  - [ ] `git cherry-pick 7fe1e4e` (Merge PR #36 — MME-183 Payment GUI base)
  - [ ] `git cherry-pick f6e51dc` (Merge PR #37 — MME-183 Payment GUI update)
  - [ ] `git cherry-pick 5990576` (fix: removed stale navItems)
  - [ ] Resolve conflict: `components/DashboardLayout.tsx` (keep local nav additions, accept stale item removal)
- [ ] **1B-5** Cherry-pick **required UI components** from `oits-dhaka-mmis-erp/feat/market-level-crud` (needed for Procurement UI):
  - [ ] `git cherry-pick c93b32e` (add: checkbox field)
  - [ ] `git cherry-pick e2db1c2` (add: checkbox component)
  - [ ] `git cherry-pick a9d3691` (add: tabs component)
  - [ ] `git cherry-pick 543a609` (add: date field)
  - [ ] `git cherry-pick 9312b34` (wip: market levels UI)
  - [ ] `git cherry-pick 4e9c51f` (add: shop create/edit modal)
  - [ ] `git cherry-pick 6e76fd6` (add: shop edit/delete flow)
  - [ ] Resolve any conflicts with existing `components/` files
- [ ] **1B-6** Fix duplicate `LoginResponse` interface in `api.ts` (lines 87–111 have duplicate block — remove the stale copy at lines 107–111)
- [ ] **1B-7** Run `npm install` to sync dependencies
- [ ] **1B-8** Run `npm run build` — ensure TypeScript compiles with zero errors
- [ ] **1B-9** Commit: `git commit -m "merge: SSoT — upstream dev sync + market-level components + cleanup"`
- [ ] **1B-10** Push to SSoT branch: `git push oits-dhaka-mmis-erp mmiserp-ssot-fe`

---

## PHASE 2 — Smoke Test (Existing Functionality)

> Start BE dev server: `npm run dev` in MarketMasterApi
> Start FE dev server: `npm run dev` in MarketMasterERP
> Use Postman collection + Browser for each test

### 2A · Auth Module
- [ ] **2A-1** `POST /api/auth/login` — valid credentials → returns `accessToken` + `needsOnboarding` flag
- [ ] **2A-2** `POST /api/auth/login` — invalid credentials → returns `401` with error message
- [ ] **2A-3** `GET /api/auth/markets` — returns list of markets
- [ ] **2A-4** `POST /api/auth/forgot-password` → returns success without crashing
- [ ] **2A-5** FE: Login page renders, submits, stores token in localStorage, redirects to dashboard

### 2B · Vendor Onboarding
- [ ] **2B-1** `POST /api/vendors/setup-shop` (multipart/form-data with `tinDocument`) → `201` + vendor + shop created
- [ ] **2B-2** Verify `UserProfile.taxIdNumber`, `Vendor.taxIdNumber`, `Supplier.taxIdNumber` all sync atomically
- [ ] **2B-3** FE: `VendorShopSetup` wizard — renders market dropdown, level selector, file upload
- [ ] **2B-4** FE: FormData submission succeeds — no `JSON` payload fallback leaking through
- [ ] **2B-5** `POST /api/suppliers/setup-profile` (multipart) → `201` with supplier profile created

### 2C · Market Registry
- [ ] **2C-1** `GET /api/markets` → list of markets (non-empty for seeded data)
- [ ] **2C-2** `GET /api/markets/:id` → full detail with `levels`, `sections`, `rates`
- [ ] **2C-3** `GET /api/markets/:id/levels` → array of levels for dropdown
- [ ] **2C-4** `GET /api/shops` → list of shops with `occupationStatus`
- [ ] **2C-5** `POST /api/shops` → creates shop, assigns to level
- [ ] **2C-6** FE: Market level dropdown prefills correctly in onboarding form

### 2D · Gate Terminal
- [ ] **2D-1** `POST /api/gate/entry` → returns `shortCode` + `qrPayload`
- [ ] **2D-2** `POST /api/gate/scan-exit` with `tokenCode` → returns token + overstay data
- [ ] **2D-3** `POST /api/gate/scan-exit` with `shortCode` → same as above
- [ ] **2D-4** `GET /api/gate/logs` → returns gate entry logs
- [ ] **2D-5** `GET /api/deliveries` → returns delivery list (even if empty)
- [ ] **2D-6** `POST /api/deliveries` → creates delivery record, generates `deliveryCode`

### 2E · Payments
- [ ] **2E-1** `GET /api/vendors/:id/payments/summary` → returns payment summary
- [ ] **2E-2** `GET /api/vendors/:id/invoices` → returns rent invoices list
- [ ] **2E-3** `POST /api/payments/rent/record` → records rent payment, updates invoice status
- [ ] **2E-4** `GET /api/admin/payments/collections` → returns collections summary
- [ ] **2E-5** `GET /api/admin/payments/outstanding` → returns outstanding payment list
- [ ] **2E-6** `POST /api/admin/payments/send-reminder` → returns `200` (even if stubbed)
- [ ] **2E-7** `POST /api/vendors/:id/payment-claims` (multipart with proof doc) → creates claim
- [ ] **2E-8** `POST /api/admin/payment-claims/:id/approve` → approves claim, marks invoice paid
- [ ] **2E-9** FE: Vendor payment dashboard renders invoice list and pay-rent button
- [ ] **2E-10** FE: Admin payment dashboard shows collections + outstanding tables

### 2F · KYC & Documents
- [ ] **2F-1** `POST /api/kyc/submit` → creates KYC submission record
- [ ] **2F-2** `GET /api/kyc/status` → returns KYC status for current user
- [ ] **2F-3** `POST /api/documents` (multipart) → uploads document, returns URL

### 2G · Staff Management
- [ ] **2G-1** `GET /api/market/staff/gate-counters` → returns gate counter list
- [ ] **2G-2** `POST /api/market/staff/gate-counters` → creates gate counter staff
- [ ] **2G-3** `GET /api/market/staff/stock-counters` → returns stock counter list
- [ ] **2G-4** `POST /api/market/staff/stock-counters` → creates stock counter staff

### 2H · Compliance (Security Check)
- [ ] **2H-1** `GET /api/compliance/audit` **without token** → must return `401` (not `200`)
  - ⚠️ If this returns `200`, the `authMiddleware` fix in 1A-7 was not applied
- [ ] **2H-2** All `/api/admin/*` routes without token → must return `401`

### 2I · Smoke Test Sign-off
- [ ] **2I-1** Zero unhandled promise rejections in BE console during all tests
- [ ] **2I-2** Zero TypeScript errors in FE console (`npm run build` passes)
- [ ] **2I-3** All tested endpoints return the standard `{ success: true, data: {...} }` envelope
- [ ] **2I-4** Document any failing smoke tests as GitHub Issues before proceeding to Phase 3

---

## PHASE 3 — New Feature Implementation: Procurement & PO Delivery Flow

> ✅ Start Phase 3 ONLY after Phase 1 and Phase 2 are fully complete.

### Sprint 1 · Bug Fixes & Schema Prep (0.5 day)
- [ ] **3-1** Apply all 6 schema field additions to existing models:
  - [ ] `Delivery`: add `purchaseOrderId String? @unique`, `vendorId String?`, `parkingBayRef String?`
  - [ ] `GateEntry`: add `deliveryId String?`
  - [ ] `SupplierInvoice`: add `purchaseOrderId String?`
  - [ ] `StockMovement`: add `purchaseOrderId String?`
- [ ] **3-2** Add 6 new Prisma models to `schema.prisma`:
  - [ ] `Requisition`
  - [ ] `RequisitionItem`
  - [ ] `SupplierBid`
  - [ ] `SupplierBidItem`
  - [ ] `PurchaseOrder`
  - [ ] `POPayment`
- [ ] **3-3** Run `npx prisma migrate dev --name "procurement_po_delivery_flow"`
- [ ] **3-4** Run `npx prisma generate`
- [ ] **3-5** Verify `npx prisma migrate status` shows all migrations applied

### Sprint 2 · BE — Requisition & Bidding APIs (2 days)
- [ ] **3-6** Create `src/repositories/procurement.repository.js`
  - [ ] `createRequisition(data)`
  - [ ] `listRequisitions(filters)` — role-scoped (Vendor sees own, Admin sees all)
  - [ ] `getRequisitionById(id)` — include items + bids
  - [ ] `publishRequisition(id)` → status: `OPEN`
  - [ ] `cancelRequisition(id)` → status: `CANCELLED`
  - [ ] `submitBid(requisitionId, supplierId, bidData)` — include bid items
  - [ ] `listBids(requisitionId)` — include supplier info
  - [ ] `awardBid(bidId)` — atomic: accept winner, reject others, create PO, update Requisition
  - [ ] `rejectBid(bidId)`
- [ ] **3-7** Create `src/services/procurement.service.js`
  - [ ] Wrap all repo calls, add QR generation on `awardBid`
  - [ ] Add AuditLog entries for `awardBid`
  - [ ] Add Notification dispatch (Supplier notified on PO awarded)
- [ ] **3-8** Create `src/controllers/procurement.controller.js`
  - [ ] `createRequisition` handler
  - [ ] `listRequisitions` handler
  - [ ] `getRequisition` handler
  - [ ] `publishRequisition` handler
  - [ ] `cancelRequisition` handler
  - [ ] `submitBid` handler
  - [ ] `listBids` handler
  - [ ] `awardBid` handler (returns PO + QR payload)
  - [ ] `rejectBid` handler
- [ ] **3-9** Create `src/routes/procurement.routes.js` with role guards
  - [ ] `POST /procurement/requisitions` — Vendor only
  - [ ] `GET /procurement/requisitions` — Vendor + Admin
  - [ ] `GET /procurement/requisitions/:id` — Vendor + Admin + Supplier
  - [ ] `PUT /procurement/requisitions/:id/publish` — Vendor only
  - [ ] `DELETE /procurement/requisitions/:id` — Vendor only
  - [ ] `POST /procurement/requisitions/:id/bids` — Supplier only
  - [ ] `GET /procurement/requisitions/:id/bids` — Vendor + Admin
  - [ ] `PUT /procurement/bids/:bidId/award` — Vendor only
  - [ ] `PUT /procurement/bids/:bidId/reject` — Vendor only
- [ ] **3-10** Register procurement routes in `src/routes/index.js`:
  - `app.use('/api/procurement', procurementRoutes)`

### Sprint 3 · BE — PO Lifecycle APIs (2 days)
- [ ] **3-11** Add PO routes to `procurement.routes.js`:
  - [ ] `GET /procurement/purchase-orders` — role-scoped list
  - [ ] `GET /procurement/purchase-orders/:id` — full PO detail
  - [ ] `PUT /procurement/purchase-orders/:id/dispatch` — Supplier only
  - [ ] `POST /procurement/purchase-orders/:id/arrive` — GateOfficer only
  - [ ] `POST /procurement/purchase-orders/:id/verify` — StockCounter only
  - [ ] `POST /procurement/purchase-orders/:id/payments` — Vendor + Admin
  - [ ] `GET /procurement/purchase-orders/:id/payments` — Vendor + Admin + Supplier
- [ ] **3-12** Implement `markDispatched` — generates vehicle QR + driver QR in `qrPayload`
- [ ] **3-13** Implement `recordArrival` — atomic:
  - [ ] Verify QR payload signature
  - [ ] Update `PurchaseOrder.status` → `ARRIVED`
  - [ ] Create `GateEntry` with `deliveryId` linked
  - [ ] Assign `parkingBayRef`
  - [ ] Notify StockCounter via `Notification`
- [ ] **3-14** Implement `verifyStock` — full atomic transaction (D pattern):
  - [ ] `PurchaseOrder.status` → `RECEIVED`
  - [ ] `Delivery.status` → `COMPLETED`
  - [ ] `Product.currentStock += receivedQty` for each item
  - [ ] Create `InventoryRecord` (type: `DELIVERY_RECEIPT`)
  - [ ] Create `StockMovement` with `purchaseOrderId`
  - [ ] Auto-generate `SupplierInvoice` with `purchaseOrderId` linked
  - [ ] `PurchaseOrder.status` → `INVOICE_PENDING`
  - [ ] AuditLog entry
  - [ ] Notify Vendor (stock received) + Supplier (awaiting payment)
- [ ] **3-15** Implement `recordPOPayment` — multi-method (MoMo/Bank/Cash):
  - [ ] Accept `multipart/form-data` for bank transfer evidence upload
  - [ ] For MoMo: initiate via Flutterwave, store `providerRef`
  - [ ] Check `supplier.isVatRegistered` → if true, trigger EFRIS fiscalization
  - [ ] Create `POPayment` record
  - [ ] If fully paid: `PurchaseOrder.status` → `PAID`, `SupplierInvoice.paymentStatus` → `PAID`
  - [ ] AuditLog entry

### Sprint 4 · FE — API Service + Requisition Pages (2 days)
- [ ] **3-16** Add `ApiService.procurement` namespace to `services/api.ts`:
  - [ ] All requisition methods (`createRequisition`, `listRequisitions`, `getRequisition`, `publishRequisition`, `cancelRequisition`)
  - [ ] All bid methods (`submitBid`, `listBids`, `awardBid`, `rejectBid`)
  - [ ] All PO methods (`listPOs`, `getPO`, `markDispatched`, `recordArrival`, `verifyStock`, `recordPOPayment`, `listPOPayments`)
- [ ] **3-17** Add TypeScript types to `types.ts`:
  - [ ] `Requisition`, `RequisitionItem`
  - [ ] `SupplierBid`, `SupplierBidItem`
  - [ ] `PurchaseOrder`, `POPayment`
  - [ ] `CreateRequisitionPayload`, `SubmitBidPayload`, `StockVerificationPayload`, `POPaymentPayload`
- [ ] **3-18** Build `pages/procurement/RequisitionListPage.tsx`
  - [ ] MMISTable with columns: Code, Title, Status, Items, Deadline, Actions
  - [ ] Filter bar: status, date range
  - [ ] "New Requisition" button → navigates to create page
  - [ ] Role guard: Vendor only
- [ ] **3-19** Build `pages/procurement/RequisitionCreatePage.tsx`
  - [ ] Form: title, description, bid deadline
  - [ ] Dynamic item rows: productName, quantity, unit, estimatedPrice (+ Add/Remove row)
  - [ ] Submit as DRAFT, then "Publish for Bidding" button
- [ ] **3-20** Build `pages/procurement/RequisitionDetailPage.tsx` (Vendor view)
  - [ ] Requisition summary card + item table
  - [ ] `BidComparisonTable` component (side-by-side: Supplier, Amount, Delivery days, Notes)
  - [ ] "Award" and "Reject" action buttons per bid
  - [ ] `POStatusStepper` shown after award

### Sprint 5 · FE — Bidding & Supplier Inbox (2 days)
- [ ] **3-21** Build `pages/procurement/SupplierBidInboxPage.tsx`
  - [ ] List all OPEN requisitions in the market the Supplier serves
  - [ ] Card view: title, item count, deadline, "Submit Bid" CTA
  - [ ] Role guard: Supplier only
- [ ] **3-22** Build `pages/procurement/SubmitBidPage.tsx`
  - [ ] Per-item bid entry: quantity, unit price, auto-total
  - [ ] Grand total summary, delivery days estimate, notes
  - [ ] Submit button → `ApiService.procurement.submitBid()`
- [ ] **3-23** Build `pages/procurement/POListPage.tsx`
  - [ ] Role-scoped: Vendor sees own POs, Supplier sees awarded POs, Admin sees all
  - [ ] `POStatusStepper` inline chip per row
  - [ ] Click → PO Detail page
- [ ] **3-24** Build `pages/procurement/PODetailPage.tsx`
  - [ ] Tabbed layout using `Tabs` component (from cherry-picked feat/market-level-crud):
    - Tab 1: Overview (PO summary, supplier info, items table)
    - Tab 2: Delivery & Gate (QR codes display, parking bay, gate entry log)
    - Tab 3: Stock Verification (verification form or confirmed quantities)
    - Tab 4: Payments (payment history + pay button)
  - [ ] `POStatusStepper` at top showing lifecycle state

### Sprint 6 · FE — Gate, Stock & Payment UI (2 days)
- [ ] **3-25** Build `pages/gate/DeliveryArrivalPage.tsx` (GateOfficer)
  - [ ] QR Scanner panel (camera + manual code input fallback)
  - [ ] On scan: fetch PO details, show vehicle + supplier info
  - [ ] Parking bay selector (simple: Bay A, B, C, D or custom text input)
  - [ ] "Confirm Arrival" button → `ApiService.procurement.recordArrival()`
- [ ] **3-26** Build `pages/stock/StockVerifyPage.tsx` (StockCounter)
  - [ ] List POs with status `ARRIVED` assigned to this counter's market
  - [ ] Per-PO: open verification form with ordered items
  - [ ] Each item: expected qty (read-only) + received qty input + quality note
  - [ ] Submit → `ApiService.procurement.verifyStock()`
  - [ ] Success state: shows auto-generated SupplierInvoice reference
- [ ] **3-27** Build `components/procurement/POPaymentForm.tsx` (embedded in PO Detail Tab 4)
  - [ ] Payment type selector: DEPOSIT / COD / BALANCE / FULL
  - [ ] Method selector: Mobile Money / Bank Transfer / Cash
  - [ ] MoMo: phone number + network
  - [ ] Bank: bank name + account number + evidence file upload (FormData)
  - [ ] Cash: amount + collected-by note
  - [ ] EFRIS badge: shows "Fiscal Receipt Required" if Supplier is VAT-registered
  - [ ] Submit → `ApiService.procurement.recordPOPayment()`
- [ ] **3-28** Build `components/procurement/POPaymentHistory.tsx`
  - [ ] Table: Date, Type, Method, Amount, Status, Receipt link

### Sprint 7 · FE — Routing & Navigation (0.5 day)
- [ ] **3-29** Add all procurement routes to `App.tsx`:
  ```tsx
  /procurement/requisitions       → RequisitionListPage
  /procurement/requisitions/new   → RequisitionCreatePage
  /procurement/requisitions/:id   → RequisitionDetailPage
  /procurement/bids               → SupplierBidInboxPage
  /procurement/bids/:id/submit    → SubmitBidPage
  /procurement/purchase-orders    → POListPage
  /procurement/purchase-orders/:id → PODetailPage
  /gate/delivery-arrival          → DeliveryArrivalPage
  /stock/verify                   → StockVerifyPage
  ```
- [ ] **3-30** Add nav items to `DashboardLayout.tsx` per role:
  - [ ] Vendor: "My Requisitions", "Purchase Orders"
  - [ ] Supplier: "Bid Inbox", "My POs"
  - [ ] GateOfficer: "Delivery Arrivals"
  - [ ] StockCounter: "Verify Stock"
  - [ ] Admin: "All POs", "Procurement Overview"

### Sprint 8 · Audit Log Wiring (0.5 day)
- [ ] **3-31** Hook `AuditLog` into `verifyStock` transaction
- [ ] **3-32** Hook `AuditLog` into `awardBid` transaction
- [ ] **3-33** Hook `AuditLog` into `recordPOPayment`
- [ ] **3-34** Hook `AuditLog` into all existing financial controllers that are missing it:
  - [ ] `recordRentPayment`
  - [ ] `approvePaymentClaim`

### Sprint 9 · Integration Testing & Sign-off (1 day)
- [ ] **3-35** End-to-end test: Vendor creates requisition → publishes → Supplier bids → Vendor awards
- [ ] **3-36** End-to-end test: Supplier marks dispatched → QR generated → Gate Officer scans → Parking assigned
- [ ] **3-37** End-to-end test: StockCounter verifies → `Product.currentStock` updated → SupplierInvoice created
- [ ] **3-38** End-to-end test: Vendor pays Supplier via MoMo → POPayment record created → PO marked PAID
- [ ] **3-39** End-to-end test: Supplier is VAT-registered → EFRIS fiscalization triggered on payment
- [ ] **3-40** Regression test: Run all Phase 2 smoke tests again — confirm no regressions
- [ ] **3-41** Remove any remaining `console.log` debug statements from production code paths
- [ ] **3-42** Final `npm run build` (FE) and `npm run dev` (BE) — zero errors

---

## Summary Counters

| Phase | Total Tasks | Status |
|---|---|---|
| Phase 1 · Branch Consolidation | 21 tasks | `[/]` In progress |
| Phase 2 · Smoke Testing | 28 tasks | `[ ]` Not started |
| Phase 3 · Procurement Feature | 42 tasks | `[ ]` Not started |
| Phase 4 · Infrastructure SSoT | 7 tasks | `[x]` Completed ✅ |
| **Total** | **98 tasks** | |

---

---

## PHASE 4 — Market Infrastructure Consolidation (SSoT)

- [x] **4-1** Resolve Prisma Schema conflicts (duplicate models & relations)
- [x] **4-2** Harden Backend API endpoints for Market Levels & Sections
- [x] **4-3** Update Frontend API client with structural management methods
- [x] **4-4** Port MarketLevel CRUD components to consolidated FE
- [x] **4-5** Implement MarketSection CRUD components
- [x] **4-6** Integrate Structure management into Registry Dashboard
- [x] **4-7** Verify with End-to-End Smoke Test (Authenticated) ✅ (Applied and verified locally)

> **Conventions**:
> - `[ ]` = Not started
> - `[/]` = In progress
> - `[x]` = Completed
> - 🔴 = Blocking / Critical path
> - ⚠️ = Warning / Needs careful attention
