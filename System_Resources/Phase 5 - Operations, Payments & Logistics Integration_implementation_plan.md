# Implementation Plan: Phase 5 - Operations, Payments & Logistics Integration

## 1. Overview and User Value
This plan outlines the implementation of the remaining critical operational modules of the MMIS platform. By completing these missing features, the system will achieve end-to-end coverage spanning vendor onboarding, supply chain logistics, financial compliance, and daily market operations.

**Key Value Drivers:**
- **Admin Visibility:** Deep shop and staff management empowers market authorities to have granular control.
- **Financial Compliance:** Integrating Flutterwave and URA EFRIS guarantees that every transaction is tracked and legally receipted.
- **Logistical Integrity:** The PO Gate Flow and QR-based Stock Flow ensure that what enters the market exactly matches what was ordered, significantly reducing fraud and stock leakage.

---

## 2. Functional Requirements (EARS Format)

### Deep Admin Shop & Staff CRUD
1. **When** a SuperAdmin or Market Master navigates to the Staff Management dashboard, the **system shall** display a paginated list of Stock Counter Staff fetched from `/api/market/staff/stock-counters`.
2. **Where** an Admin manages shops, the **system shall** provide an interface to update shop metadata, reassign stalls, and change occupation statuses via `PUT /api/shops/:id`.

### Payment Module (Flutterwave & URA EFRIS)
3. **When** a vendor initiates a rent or tax payment, the **system shall** generate a unique payment reference and redirect the user to the Flutterwave payment gateway.
4. **When** a payment is successfully verified via webhook, the **system shall** automatically trigger an S2S call to URA EFRIS to generate an electronic fiscal receipt.
5. **If** the EFRIS call fails, the **system shall** queue the receipt generation for automatic retry within 5 minutes.

### PO Gate Flow
6. **When** a vendor creates a Purchase Order (PO) for a supplier, the **system shall** generate a unique Gate Token (QR Code) linked to that PO.
7. **When** a Gate Counter scans the PO QR Code at the market entrance, the **system shall** validate the token and display the expected delivery manifest.

### Stock Flow & QR Management
8. **When** a Delivery is authorized at the gate, the **system shall** transition the PO status to `AT_GATE` and notify the assigned Stock Counter.
9. **Where** a Stock Counter scans the individual product QR codes during unloading, the **system shall** increment the vendor's digital inventory.

---

## 3. Non-Functional Requirements
- **Performance:** QR Code generation and scanning endpoints must respond within 200ms to prevent bottlenecking at market gates.
- **Security:** Payment webhooks from Flutterwave must have signature validation securely verified to prevent spoofing. S2S communication with EFRIS must utilize encrypted TLS 1.3 channels.
- **Reliability:** The EFRIS integration must implement an exponential backoff retry mechanism to ensure fiscal receipts are eventually generated even during URA downtime.

---

## 4. Acceptance Criteria

**AC1: Stock Counter Management**
- **Given** an authenticated Market Master is on the Staff page,
- **When** they fill out the Stock Counter creation form and submit,
- **Then** the new staff member is saved via the backend API and appears in the data grid without a page reload.

**AC2: Payment & EFRIS Pipeline**
- **Given** a vendor with an outstanding rent invoice of 150,000 UGX,
- **When** they complete the payment via the Flutterwave modal,
- **Then** their invoice status changes to `PAID`, and a URA EFRIS receipt PDF link is attached to their payment record.

**AC3: PO Gate & Stock Verification**
- **Given** a supplier arriving with a valid PO Gate Token,
- **When** the Gate Counter scans the QR code,
- **Then** the terminal displays the exact expected quantities and logs an `ENTRY` event.
- **When** the Stock Counter subsequently scans the items,
- **Then** the vendor's stock levels are accurately incremented in the database.

---

## 5. Error Handling & Edge Cases

| Scenario | System Response | User Feedback |
|---|---|---|
| Flutterwave Webhook failure / timeout | Store payment attempt in `PENDING` state; rely on cron-job verification. | "Payment is processing. Please check back in a few minutes." |
| URA EFRIS API is down | Add payload to Dead Letter Queue (DLQ) for retry; mark invoice as `PAID_UNRECEIPTED`. | "Payment successful. Fiscal receipt will be emailed shortly." |
| Gate Counter scans expired/invalid PO Token | Reject scan and log `UNAUTHORIZED_ACCESS_ATTEMPT`. | "Error: Token invalid or expired. Supplier cannot enter." |
| Stock Counter scans QR not in PO manifest | Alert mismatch; do not increment stock. | "Warning: Item scanned does not match Purchase Order manifest." |

---

## 6. Implementation TODO Checklist

### Phase 1: Missing Admin CRUDs (Frontend Wiring)
- `[ ]` **Stock Counters:** Build `StockCounterManagement.tsx` consuming `ApiService.staff.stockCounters`.
- `[ ]` **Shop Management:** Build `AdminShopDashboard.tsx` to interface with `PUT/DELETE /api/shops/:id`.
- `[ ]` **Deliveries:** Build `DeliveryTracking.tsx` to consume `/api/deliveries`.

### Phase 2: Payment Module & EFRIS Integration
- `[ ]` **Flutterwave Integration:** Create `PaymentService.ts` for initializing payments and verifying transactions.
- `[ ]` **Webhook Handler:** Build robust webhook listener in `MarketMasterApi` for Flutterwave events.
- `[ ]` **EFRIS Aggregator:** Implement `EfrisService.js` to handle S2S payload formatting and fiscal receipt generation.

### Phase 3: PO Gate Flow
- `[ ]` **PO Generation:** Extend `vendor` APIs to support Purchase Order creation.
- `[ ]` **Token Engine:** Link POs to the existing `GateToken` QR generation engine.
- `[ ]` **Gate Terminal UI:** Update the frontend terminal to support "PO Scanning Mode" distinct from standard entry scanning.

### Phase 4: Stock Flow & Inventory Management
- `[ ]` **QR Product Management:** Create endpoints for generating unique QRs for inventory batches.
- `[ ]` **Stock Counter UI:** Build a mobile-responsive scanner view for Stock Counters to process unloaded goods.
- `[ ]` **Inventory API:** Implement `POST /api/stock/increment` to finalize the logistical chain.

---

> [!WARNING]
> **Open Question for User:** For the URA EFRIS integration, do we have the S2S Aggregator API documentation and sandbox credentials ready, or should the backend architecture mock the EFRIS responses for now?

> [!IMPORTANT]
> **Open Question for User:** Should the Stock Counter scanning UI be built as a PWA (Progressive Web App) feature within the existing `MarketMasterERP` React app to leverage mobile device cameras natively?
