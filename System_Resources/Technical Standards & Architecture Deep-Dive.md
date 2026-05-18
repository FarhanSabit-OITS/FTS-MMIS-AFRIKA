# Technical Standards & Architecture Deep-Dive

This document elaborates on the core architectural pillars and industry standards proposed for the MarketMaster MMIS platform.

---

## 1. Declarative Schema Validation (Zod)

### **The Problem: Imperative Validation**
Currently, validation is scattered across controllers using manual `if/else` checks and regex utilities. This leads to:
- **Boilerplate**: Repetitive checks in every route.
- **Inconsistency**: Different error messages for the same field across endpoints.
- **Lack of Type Safety**: Controllers don't know the exact "shape" of `req.body` without manual casting.

### **The Solution: Zod Middleware**
By moving to **Zod**, we define the "Source of Truth" for data shape in one place and use it as Express middleware.

#### **Example: Registration Schema**
```typescript
import { z } from 'zod';

export const RegisterSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    businessName: z.string().min(2, "Business name is too short"),
    role: z.enum(['VENDOR', 'SUPPLIER', 'MEMBER']),
  })
});
```

#### **How it works at the Route level:**
```javascript
// routes/auth.routes.js
router.post('/register', validate(RegisterSchema), authController.register);
```
**Benefits**:
- **Automatic Rejection**: If the email is invalid, the controller is never even reached.
- **Unified Errors**: Frontend receives a standardized JSON object of all errors at once.
- **Type Inference**: We can export `type RegisterDTO = z.infer<typeof RegisterSchema>`.

---

## 2. Payment Idempotency (Flutterwave Webhooks)

### **What is Idempotency?**
An idempotent operation is one that can be performed multiple times without changing the result beyond the initial application. In payments, this prevents **Double Billing**.

### **Current Implementation**
You currently have a safety check in `PaymentService.js`:
```javascript
if (transaction.status === 'SUCCESS' || transaction.status === 'COMPLETED') {
  return { status: 'already_processed' };
}
```

### **Recommended Enhancements**
To reach industry-standard "Zero-Failure" idempotency:

1. **Unique Constraints**: Ensure `gatewayReference` (from Flutterwave) is a unique index in the database.
2. **Atomic Status Machine**: Instead of just checking status, use a state transition query:
   ```javascript
   // Only update if it's currently INITIATED
   const updated = await prisma.transaction.updateMany({
     where: { id: transactionId, status: 'INITIATED' },
     data: { status: 'SUCCESS' }
   });
   if (updated.count === 0) return { status: 'ignoring_duplicate' };
   ```
3. **Transaction Logs**: Log every webhook payload received strictly by its `flw_id` or `tx_ref` before processing.

---

## 3. Frontend Component Decomposition

### **Module-Based Directory Structure**
Large files like `FinancialsModule.tsx` should be moved to a "Feature" folder pattern. This scales better and makes testing easier.

#### **Proposed File Tree for Financials**
```text
src/
└── features/
    └── financials/
        ├── components/
        │   ├── SummaryGrid/
        │   │   ├── SummaryGrid.tsx
        │   │   ├── SummaryCard.tsx
        │   │   └── SummaryGrid.styles.ts
        │   ├── TransactionLedger/
        │   │   ├── TransactionTable.tsx
        │   │   └── TransactionRow.tsx
        │   └── PaymentModals/
        │       ├── RentPaymentModal.tsx
        │       └── ReceiptUploadForm.tsx
        ├── hooks/
        │   ├── useFinancialSummary.ts
        │   └── useTransactions.ts
        ├── services/
        │   └── financials.api.ts
        ├── types/
        │   └── index.ts
        └── FinancialsModule.tsx (Main Entry Point)
```

**Why?**: This allows multiple developers to work on different parts of the same "Module" without merge conflicts and improves lazy loading.

---

## 4. Frontend Service Centralization (Standard List)

Instead of one `api.ts`, split logic into domain-specific services to match the backend controllers.

### **Standard Service Registry**

| Service Name | Scope | Key Responsibilities |
| :--- | :--- | :--- |
| `AuthService` | Identity | Login, Registration, Password Resets, Kabale Claims. |
| `PaymentService` | Finance | Rent/Tax fetching, Flutterwave MoMo initiation, Evidence upload. |
| `MarketService` | Infrastructure | Market listing, Stall maps, Market-specific configurations. |
| `VendorService` | CRM | Vendor profile management, Shop setup, Stakeholder links. |
| `ProductService` | Inventory | Bulk CSV uploads, Inventory tracking, Category management. |
| `StaffService` | Operations | Gate management, Collector assignments, Attendance logs. |
| `SecurityService` | Access | RBAC verification, API Key generation, TOTP flows. |
| `ReportService` | Analytics | Revenue aggregation, Audit trail retrieval, Export to PDF/Excel. |
| `DocumentService` | Assets | Signed URL generation, File status tracking (for receipts). |

### **Implementation Pattern**
```typescript
// services/payment.service.ts
export const PaymentService = {
  getSummary: (vendorId: string) => api.get(`/vendors/${vendorId}/payments/summary`),
  initiateMomo: (data: MomoRequest) => api.post('/checkout/momo', data),
  // ...
};
```
# Master Analysis: System-Wide Data Pre-filling & Verification

This consolidated report identifies all key forms, modals, and fields within the MMIS ecosystem that are targeted for automated pre-filling and real-time verification to ensure a "Single Source of Truth" and a frictionless user experience.

---

## 1. Vendor & Business Onboarding

### [VendorApplicationForm.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/VendorApplicationForm.tsx)
- **Field**: `shopNumber` (e.g., "A-101")
  - **Verification**: Real-time lookup against the `Shop` registry to ensure the stall exists and is currently `VACANT`.
- **Field**: `phone` / `email`
  - **Verification**: Immediate duplicate check to prevent multiple registrations for the same identity.

### [AddVendorModal.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/AddVendorModal.tsx)
- **Field**: `vatNumber` / `Business Reg Code`
  - **Verification**: Real-time validation against the registry.
- **Pre-filling**: If a vendor is found in a "Legacy/Imported" state (e.g., from CSV migrations), auto-populate their historical business data (name, phone, business type) once their primary identifier is entered.

---

## 2. Market & Shop Infrastructure

### [ShopModal.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/shop/ShopModal.tsx)
- **Field**: `stallNumber`
  - **Verification**: Instant collision detection to prevent duplicate shop IDs within the same market block.
- **Pre-filling**: Auto-calculate `Annual Rent` and `VAT` as soon as the `Monthly Rent` is entered.

### [ProductForm.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/ProductForm.tsx)
- **Pre-filling**: Contextual unit suggestions (e.g., "Sacks", "Crates", "KGs") based on the selected product category to standardize inventory reporting.

---

## 3. Gate, Logistics & Supply Chain

### [GateTerminal.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/GateTerminal.tsx)
- **Field**: `plateNumber`
  - **Pre-filling**: Automated lookup of vehicle history. If the vehicle has entered before, pre-fill `vehicleCategory` (e.g., "Truck - 5 Tonnes") and `driverName`.
- **Verification**: Alert gate staff if the vehicle has outstanding "Overstay Fees" from a previous visit.

### [SupplyRequisitions.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/SupplyRequisitions.tsx)
- **Field**: `itemName`
  - **Pre-filling**: Auto-suggest based on the vendor's common stock history or high-demand items.
- **Field**: `deadline`
  - **Pre-filling**: Default to +48 hours (standard lead time).
- **Verification**: Flag supplier `bidAmount` if it deviates significantly from the "Market Reference Price."

### [SuppliersNetwork.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/SuppliersNetwork.tsx)
- **Field**: `deliveryDate`
  - **Verification**: Real-time warning if the proposed date is past the requisition's `deadline`.
- **Pre-filling**: Auto-populate supplier "Lead Time" and "Standard Terms" based on their fulfillment profile.

---

## 4. Financials & Payments

### [AdminPaymentDashboard.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/AdminPaymentDashboard.tsx)
- **Modal**: `Record Payment`
  - **Pre-filling**: Once a vendor is selected, auto-populate:
    - `Outstanding Balance`
    - `Target Shop` (from their active contract)
    - `Last Payment Period`
- **Verification**: Cross-reference manual `Transaction ID` entries for Mobile Money with the Flutterwave API logs to ensure validity before persistence.

---

## 5. Administration & Support

### [UserManagementModule.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/UserManagementModule.tsx)
- **Field**: `marketId`
  - **Pre-filling**: Automatically lock to the Admin's jurisdiction for non-SuperAdmins.
- **Field**: `email`
  - **Verification**: Enforce `@mmis.ug` domain checks for staff accounts.

### [GateStaffManagement.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/GateStaffManagement.tsx)
- **Field**: `email`
  - **Pre-filling**: Auto-generate based on `name` and `marketName` (e.g., `staff.name@market.mmis.ug`).
- **Field**: `phone`
  - **Verification**: Real-time format check against Ugandan standards.

### [AssetManagementModule.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/AssetManagementModule.tsx)
- **Field**: `assetCode` / `id`
  - **Pre-filling**: Sequence-based auto-generation based on `marketId` and `category`.
- **Field**: `location`
  - **Pre-filling**: Suggest common facility zones (Gate A, Block B) based on market maps.

### [TicketSystem.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/TicketSystem.tsx)
- **Field**: `title`
  - **Pre-filling**: Contextual suggestions based on `context` (e.g., if "ASSET," suggest "Camera Offline").
- **Verification**: Prompt to "Link Ticket to Shop/Asset Entity" if a valid identifier is detected in the description.
- **Assignment**: Auto-suggest `assignedTo` staff based on their `role` and current `shift` status.

# Unified Validation Pipeline Rollout

The MarketMaster API has been officially upgraded from custom validation utility scripts to **Declarative Zod Schema Validation**. 

> [!NOTE] 
> This completely shifts the validation burden from the service/repository layer to the very outer edges of the API (the router middleware). This prevents maliciously crafted payloads from ever reaching memory-intensive synchronous logic.

## Changes Made

### 1. Zod Declarative Schemas
Created explicitly typed security constraints inside [auth.validation.js](file:///C:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/validations/auth.validation.js) covering the complete identity workflow:
- `registerSchema` (Trims strings, mathematically asserts Email/UUID formats)
- `loginSchema`
- `resetPasswordSchema` and `changePasswordSchema` (Enforces 8-64 character length bounds instantly)

### 2. Validation Interception Middleware
Added continuous interceptor attachments on [auth.routes.js](file:///C:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/routes/auth.routes.js).

The middleware has been fortified to *auto-assign* sanitized output:
```javascript
// Trims inputs and lowercase emails, passing clean payloads back to memory
req.body = result.body;
```

### 3. Removal of Technical Debt
Completely unlinked and deleted the legacy validation engines:
- Deleted `src/utils/validation.js` entirely.
- Refactored `auth.service.js` to strip `normalizeEmail` and password formatting utilities.
- Refactored `user.service.js` and `bulk.controller.js` to rely exclusively on strict Zod definitions. 

## Validation Results
We ran a payload injection test against the `POST /api/auth/login` endpoint using maliciously formatted spacing around an invalid email string. 

The node server successfully halted execution automatically at the Zod Router interceptor layer and returned a mathematical `400 Bad Request` prior to loading Prisma ORM connections.

Additionally, a startup anomaly regarding trailing commas inside `market.repository.js` and misused asynchronous Promise Executor callbacks in `pdf.service.js` and `token.service.js` have been successfully patched, completing the code audit fixes.
