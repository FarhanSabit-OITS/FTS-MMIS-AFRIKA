# Implementation Plan: Supplier Network & Bidding

This plan outlines the technical steps to implement the full lifecycle of the **Supplier Network & Bidding** module, from requisition creation to gate-level delivery verification.

## User Review Required

> [!IMPORTANT]
> **Purchase Order (PO) Contract**: Accepting a bid will now automatically generate a `PurchaseOrder`. This PO will serve as the legal and digital contract between the vendor and supplier. Does the user want a specific PO numbering format (e.g., `PO-XXXXX`)?

> [!WARNING]
> **Taxation (VAT)**: Per the operational requirements, 18% VAT will be applied to supplier invoices. I will implement this as `totalInclVat` calculations during the delivery verification step.

---

## Proposed Changes

### 1. Database Schema Enhancements
We need to formalize the link between Bids, Orders, and Deliveries.

#### [MODIFY] [schema.prisma](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/prisma/schema.prisma)
- **[NEW] model PurchaseOrder**: Links `Requisition`, `SupplierBid`, `Vendor`, and `Supplier`. Stores financial totals and payment status.
- **[NEW] model SupplierRating**: Tracks performance feedback (quality, timeliness) after each delivery.
- **[MODIFY] model Delivery**: Add relationship to `PurchaseOrder` for item verification.

### 2. Backend Operations (Controllers & Routes)
Implementation of the core business logic for the procurement lifecycle.

#### [NEW] [order.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/order.controller.js)
- `createOrderFromBid`: Triggered when a vendor accepts a bid. Generates PO and notifies the supplier.
- `getOrderDetails`: Fetch PO with line items and status.

#### [NEW] [delivery.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/delivery.controller.js)
- `createDeliveryNote`: Supplier announces an impending delivery with vehicle/driver details.
- `verifyDelivery`: Gate/Vendor confirms receipt. Triggers automated VAT invoice generation.

#### [MODIFY] [requisition.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/requisition.controller.js)
- Update `acceptBid` to trigger `PurchaseOrder` creation.

### 3. Gate Flow & Token Integration
Connecting the physical gate entry to the procurement data.

#### [MODIFY] [token.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/token.controller.js)
- **Supplier Inbound Token**: Generate a QR-coded token specifically for `SUPPLIER_DELIVERY`.
- Validation logic: Scanning the token at the gate verifies that the driver/vehicle matches the `Delivery` record linked to an active `PurchaseOrder`.

### 4. Frontend Components
Upgrading the ERP UI to support the bidding network.

#### [NEW] SupplierPanel.tsx
- Dashboard for suppliers to find RFQs, bid, and track their active POs.

#### [MODIFY] RequisitionUI.tsx
- Add "Bids Received" view with **AI Trust Score** visualization and "Accept & Generate PO" action.

---

## Open Questions

- **AI Trust Score heuristic**: Should the score be based on (Total Success Deliveries / Total Orders) + Rating, or is a simpler "Verified Supplier" flag sufficient for now?
- **Payment Terms**: Should the PO support multiple payment terms (e.g., Net 30, COD), or should we default to the supplier's pre-configured terms?

## Verification Plan

### Automated Tests
- `npm test`: Run existing suite.
- Manual verification via Postman/Browser for the Requisition -> Bid -> PO -> Delivery cycle.

### Manual Verification
- Verify that accepting a bid creates a PO in the database.
- Verify that the Gate token verification fails if the vehicle number doesn't match the delivery note.
