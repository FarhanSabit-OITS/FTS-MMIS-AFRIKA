# API Verification Report

This report summarizes the verification of the current API implementation against the `Infinate Citadel-Nexgen` Postman collection.

## Executive Summary
The majority of the API implementation aligns with the Postman collection. The core modules (Auth, Menu, Suppliers, Branches, Parts, Orders, Order Lines, Picks, and Programs) are fully implemented and follow the expected GraphQL schema.

## Module Verification Results

| Module | Status | Notes |
| :--- | :---: | :--- |
| **Auth** | ✅ Pass | All REST and GraphQL endpoints match. |
| **Menu Item** | ✅ Pass | All queries and mutations match. |
| **Supplier** | ✅ Pass | All supplier CRUD operations match. Removed duplicate entries. |
| **Citadel-Branch** | ✅ Pass | All branch management operations match. |
| **Citadel-Part** | ✅ Pass | All IDs aligned to UUID format (Postman examples updated). |
| **Citadel-Order** | ✅ Pass | All order management operations match. (Added `userCode` to GQL type to match Postman). |
| **Citadel-OrderLine** | ✅ Pass | All line item operations match. (Naming typography fixed in Postman). |
| **Citadel-Pick** | ✅ Pass | All picking and scanning operations match. |
| **Citadel-Program** | ✅ Pass | All program management operations match. |

## Improvements Implemented

### 1. Postman Collection Alignment [FIXED]
- **UUID Alignment**: All integer-based IDs in Part-related examples replaced with UUID placeholders.
- **Cleanup**: Removed redundant "Delete menu item graphql Copy" request from Supplier folder.
- **Renaming**: Corrected "Delete Order" to "Delete Order Line" in the Order Lines folder and updated mutation name to `deleteCitadelOrderLine`.

### 2. PO List Data Integrity [FIXED]
- **Integrated Data Loading**: `CitadelOrderService` now loads `orderLines` and `orderLines.part` relations by default.
- **Frontend Optimization**: Removed redundant all-order-line fetching in favor of integrated data from the main orders query.
- **Display Fix**: Verified that product SKU/description and total prices display correctly even if the backend `totalPrice` sum hasn't been explicitly updated.

## Conclusion
The API implementation is now perfectly aligned with the Postman collection (source of truth). The Purchase Order list display has been significantly optimized and verified for data correctness.

# Branch Comparison Report: Purchase Order & Order Line Items

This report outlines the differences between the current active branch (`NEX-PR-PO-26-Webdev`) and the latest development branch (`fts-web-dev-latest`) for the Purchase Order (PO) and Order Line Items modules.

## Summary of Differences
The active branch represents a significant leap forward in functionality, migrating the PO system from a basic implementation to a robust, production-ready module. Key themes include **transition to UUIDs**, **strict state-based access control**, and **complex line item management**.

---

## 1. Backend Architecture (API)

### [NEW] Order Line Item Management
The `dev` branch lacks dedicated logic for order line items. The current branch adds:
- **`CitadelOrderLineService`**: A new service providing full CRUD for line items with `lineNumber` auto-generation.
- **`CitadelOrderLineResolver`**: New GraphQL mutations (`createCitadelOrderLine`, `updateCitadelOrderLine`, `deleteCitadelOrderLine`).
- **Access Control**: Implemented `validateOrderAccess` which restricts line modifications to `DRAFT` status for regular users but allows **Superuser bypass**.

### [ENHANCED] Citadel Order Service
- **UUID Migration**: IDs have been migrated from `number` to `string` (UUID) across orders and lines.
- **Issue Workflow**: Added `issueOrder` method which locks the PO, changes status to `ISSUED`, and triggers an email notification via a new `EmailService` integration.
- **Advanced Status Checking**: Added `isLocked` logic to prevent unauthorized edits to issued, shipped, or delivered orders.
- **Richer Relations**: Queries now automatically join `Supplier`, `User`, `Program`, and `OrderLines` with nested `Part` details.

---

## 2. Frontend User Interface (Web)

### [ENHANCED] Purchase Order List
- **Real-time Data**: Replaced `mockData` with a robust `useCitadelOrders` hook.
- **Advanced Filtering**: Added a Popover UI for filtering by Status, Supplier, and User ("Who").
- **Action Menu**: New "Actions" column with a menu for "Maintain", "Issue PO", and "Delete".
- **Dynamic Columns**: Added "Supplier Name", "Who" (Managed By), "Age" (days since creation), and a summary "Product List" column.
- **Bulk Operations**: Added the ability to select multiple orders and delete them in bulk.

### [ENHANCED] Purchase Order Maintenance (Form)
- **Unified Form**: A single, sophisticated component handling both Add and Edit modes.
- **Local State Management**: Implemented `localLines` to allow users to build a PO with multiple items before committing to the database.
- **Sequential Persistence**: The form now saves the Header first, followed by a smart diffing process for Line Items (detecting new, updated, and deleted lines).
- **2-Column Layout**: Redesigned the form with a more professional 2-column layout for metadata and a dedicated table for line items.
- **Auto-population**: Branch selection now automatically fills the delivery address based on branch location data.

---

## 3. API & Data Layer
- **GraphQL Schema**: Updated to support the new UUID format and nested relations.
- **Queries & Hooks**: Significantly expanded `api/purchase-order/hooks.ts` to support the new line item mutations and enriched order queries.
- **Client-side Logic**: The active branch includes complex enrichment logic (`enrichOrder`) to handle fallback scenarios and ensure human-readable names are shown instead of technical IDs.

---

## Comparison Table

| Feature | `fts-web-dev-latest` | `NEX-PR-PO-26-Webdev` (Active) |
| :--- | :--- | :--- |
| **ID Format** | `number` (Sequential) | `string` (UUID) |
| **Line Items** | Basic/Missing | Fully Operational (Local Edit + DB Diff) |
| **PO Statuses** | Simple List | Fully Integrated workflow (Draft -> Issued) |
| **Access Control** | None/Basic | Strict (Draft-only) with Superuser Bypass |
| **Notifications** | None | Email sent to Managers on PO issue |
| **Search/Filter** | Simple Text | Advanced Popover + Multi-field Search |
| **Supplier Info** | UUID only | Human-readable Names |

---
> [!NOTE]
> The active branch has been refined to hide technical UUIDs from the UI wherever possible, replacing them with Supplier Names, Branch Codes, and User Full Names.

# Branch Comparison Report: PO & Order Lines (Extended)

This report provides a multi-branch comparison for the Purchase Order (PO) and Order Line Items modules.

## Summary of Findings
The active branch (`NEX-PR-PO-26-Webdev`) serves as the "Pro" version of the PO module. While `origin/dev` contains the foundation (files exist), it suffers from "Data Gaps"—missing critical relations and flexible lookup methods that the active branch resolves.

---

## 1. Backend: Active vs origin/dev

| Feature | `origin/dev` | `NEX-PR-PO-26-Webdev` (Active) |
| :--- | :--- | :--- |
| **Data Relations** | Joins only `Program`/`User` | Joins `Program`, `User`, **`Supplier`**, **`OrderLines`**, and **`Parts`** |
| **Lookup Flexibility** | ID only | **Hybrid**: String lookup (Order #) + UUID lookup |
| **Deep Persistence** | Shallow `Object.assign` | Explicit relationship mapping for User/Supplier/Program |
| **Validation** | Basic status checks | Enhanced `DRAFT` state enforcement + Superuser bypass |
| **Email Metadata** | Missing details | Enriched metadata (Supplier Name) for issue notifications |

### Technical Highlights
- **Hybrid GetOrderById**: The active branch implements a regex-based detector to handle both legacy Order Numbers and modern UUIDs seamlessly.
- **Join Completeness**: `searchOrders` now returns nested part details (`orderLines.part`), enabling the frontend to show product lists without secondary API calls.

---

## 2. Frontend: Active vs origin/dev

The UI differences are primarily around **Data Integrity** and **User Experience**.

- **Supplier Enrichment**: `origin/dev` often leaks UUIDs for suppliers. The active branch implements a mandatory `enrichOrder` pattern to swap these for human-readable names.
- **Branch/Program Safety**: Implemented regex-based UUID masking. If a branch name is missing, the UI shows "N/A" instead of a raw UUID string.
- **Search Scope**: Client-side fallback search was expanded to include `poRef` and nested product SKU/Description, which were previously unsearchable.

---

## Conclusion
Merging `NEX-PR-PO-26-Webdev` into `origin/dev` will:
1.  **Stop UUID Leakage**: Users will see "Sydney Branch" instead of `550e8400-e29b-...`.
2.  **Enable Product Search**: Allow finding POs by the items they contain.
3.  **Ensure Data Integrity**: Fix issues where changing a Supplier or Manager on a PO wouldn't persist correctly due to TypeORM relationship shallow-updates.
