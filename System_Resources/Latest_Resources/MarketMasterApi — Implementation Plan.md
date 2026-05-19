# MarketMasterApi — Implementation Plan
> **Based on:** Analysis review comments (2026-04-24)
> **Scope:** Schema fixes · `/auth/me` expansion · RBAC prefill map · Postman fixes · New endpoints

---

## Phase 1 — Schema Fixes (`prisma/schema.prisma`)

### 1.1 Critical Relation Repairs

#### [MODIFY] `District` — Fix invalid FK default
```diff
- geolocationId String @default("")
+ geolocationId String
```

#### [MODIFY] `QrGenerationConfig` — Restore market + add shop relation
```diff
- // market Market @relation(fields: [marketId], references: [id], onDelete: Cascade)
+ market Market @relation(fields: [marketId], references: [id], onDelete: Cascade)
+ shopId  String?
+ shop    Shop?   @relation(fields: [shopId], references: [id])
```
> User comment: _"Also required shop relation"_

#### [MODIFY] `StockMovement` — Restore stall relation
```diff
- // stall Stall? @relation(fields: [stallId], references: [id])
+ stall Stall? @relation(fields: [stallId], references: [id])
```

#### [MODIFY] `MarketRegulation` — Add explicit market FK relation
```diff
+ market Market @relation(fields: [marketId], references: [id])
```
Add `marketRegulations MarketRegulation[]` back-relation on `Market`.

#### [MODIFY] `BusinessLicense` — Resolve licenseeId FK
`licenseeId` should reference `Stakeholder`. Add:
```diff
+ licensee Stakeholder @relation(fields: [licenseeId], references: [id])
```
Add `businessLicenses BusinessLicense[]` back-relation on `Stakeholder`.

---

### 1.2 Add `STOCK_COUNTER` Role Scope to Schema

> User comment: _"Market Section is required to be ready in the schema & relation as well as the stockCounter user role type (which is currently absent)"_

The `STOCK_COUNTER` value already exists in `PseudoMarketRole` enum. What is **missing** is a dedicated market-section assignment field on `PseudoMarketAdmin`.

#### [MODIFY] `PseudoMarketAdmin` — Add section assignment FK
```diff
+ assignedSectionId String?
+ assignedSection   MarketSection? @relation("StockCounterSection", fields: [assignedSectionId], references: [id])
```
Add back-relation on `MarketSection`:
```diff
+ stockCounters PseudoMarketAdmin[] @relation("StockCounterSection")
```

---

### 1.3 Add `shopName` / `shopId` / `gateId` Scope Fields to Auth Me Response

> User comment: _"Need to add shop name to leverage prefilling in suitable places"_

This is an **application-layer** change (in the auth controller, not the schema), but the schema must expose the right relations to support it. Verify that:
- `MarketMaster` → `Shop[]` relation exists via `managedShops` ✅
- `PseudoMarketAdmin` → `MarketGate[]` via `assignedGatesAsCounter` ✅
- `Vendor` → `Stall[]` via `stalls` ✅

No schema changes needed here — these are auth controller enrichments (Phase 2).

---

### 1.4 Denormalized Counter Fields — Document Sync Strategy

`Market`, `MarketLevel`, `MarketSection` all carry:
- `totalShops`, `totalStalls`, `occupiedShops`, `occupiedStalls`

These must be incremented/decremented in the respective create/delete controllers. Add a note to each affected controller that these counters are the responsibility of the service layer.

---

## Phase 2 — `/auth/me` Response Expansion

### 2.1 Current vs Target Shape

| Field | Current | Target | User Directive |
|---|---|---|---|
| `id` | ✅ | ✅ keep | — |
| `email` | ✅ | ✅ keep | — |
| `phone` | ✅ | ✅ keep | — |
| `name` | ✅ | ✅ keep | — |
| `role` | `"SuperAdmin"` (string) | `{ name, level }` object | Expand |
| `requiresAccountClaim` | ✅ | ✅ keep | _"keep"_ |
| `kycStatus` | ✅ | ✅ keep | _"needed for onboarding where TIN doc upload is required"_ |
| `businessId` | ✅ | ✅ keep | — |
| `vendorId` | ✅ | ✅ keep | — |
| `marketId` | ✅ | ✅ keep | — |
| `marketName` | ✅ | ✅ keep | _"keep"_ |
| `secondaryLabel` | ✅ | ✅ keep | — |
| `shopId` | ❌ missing | **ADD** | Needed for Vendor/Member prefill |
| `shopName` | ❌ missing | **ADD** | _"Add shop name to leverage prefilling"_ |
| `shopNumber` | ✅ (null) | ✅ keep | — |
| `stallId` | ❌ missing | **ADD** | Needed for Vendor prefill |
| `gateId` | ❌ missing | **ADD** | _"required for Gate Counter prefills"_ |
| `stalls` | `[]` | ✅ keep | _"keep stalls"_ |
| `sectionId` | ❌ missing | **ADD** | Required for Stock Counter scope |
| `sectionName` | ❌ missing | **ADD** | Required for Stock Counter prefill |
| `permissions` | ❌ missing | **ADD** `["resource.action"]` | _"UI cannot restrict field visibility without this"_ |

### 2.2 Target `/auth/me` Response Shape

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "phone": "+256...",
    "name": "Display Name",
    "role": {
      "name": "MarketMaster",
      "level": "MARKET_MASTER"
    },
    "requiresAccountClaim": false,
    "kycStatus": "VERIFIED",
    "businessId": "uuid-or-null",
    "vendorId": "uuid-or-null",
    "marketId": "uuid-or-null",
    "marketName": "Kabale Central Market",
    "shopId": "uuid-or-null",
    "shopName": "Shop 12A – Textiles",
    "shopNumber": "12A",
    "stallId": "uuid-or-null",
    "stalls": [],
    "gateId": "uuid-or-null",
    "sectionId": "uuid-or-null",
    "sectionName": "Section B – Food",
    "secondaryLabel": "Market Master",
    "permissions": [
      "market.read",
      "shop.read",
      "shop.write",
      "vendor.read"
    ]
  }
}
```

---

## Phase 3 — RBAC Prefill Map (Updated)

### 3.1 SuperAdmin
- **Prefill:** None
- **Lock:** Nothing
- **`/auth/me` fields used:** `role.level === "SUPER_ADMIN"` → all selectors are free

### 3.2 National / District / City Admin
- **Prefill:** Their jurisdiction entity name
- **Lock:** The jurisdiction field
- **`/auth/me` fields used:** `role.level`, `marketId` (will be null for higher admins)

### 3.3 Market Master
- **Prefill:** `marketId`, `marketName`
- **Lock:** `marketId`, `marketName` _(read-only)_
- **`/auth/me` fields used:** `marketId`, `marketName`
- > User comment: _"Market Name as well [must be locked]"_

### 3.4 Vendor
- **Prefill:** `vendorId`, `businessName`, `marketId`, `marketName`, `shopId`, `shopName`, `stallId`, `stalls[]`
- **Lock:** `vendorId`, `marketId`, `shopId`, `stallId`
- > User comment: _"Shop ID, Stall ID too [must be locked]"_
- **`/auth/me` fields used:** `vendorId`, `marketId`, `marketName`, `shopId`, `shopName`, `stallId`, `stalls`

### 3.5 Gate Counter Staff (`GATE_COUNTER`)
- **Prefill:** `marketId`, `marketName`, `gateId` (from `assignedGatesAsCounter[0]`)
- **Lock:** `marketId`, `marketName`, `gateId`
- > User comment: _"Add Market Name [to lock list]"_
- > User comment: _"Add Market Master & Pseudo Market Master [to prefill/lock map]"_
- **`/auth/me` fields used:** `marketId`, `marketName`, `gateId`

### 3.6 Stock Counter Staff (`STOCK_COUNTER`)
- **Prefill:** `marketId`, `marketName`, `sectionId`, `sectionName`
- **Lock:** `marketId`, `marketName`, `sectionId`
- > User comment: _"add market name [to lock list]"_
- > User comment: _"Market Section is required to be ready in the schema & relation"_ → covered in Phase 1.2
- **`/auth/me` fields used:** `marketId`, `marketName`, `sectionId`, `sectionName`

### 3.7 Health Inspector (`HEALTH_INSPECTOR`)
- **Prefill:** `marketId`, `marketName`
- **Lock:** `marketId`, `marketName`
- **`/auth/me` fields used:** `marketId`, `marketName`, `role.name`

### 3.8 Revenue Collector (`REVENUE_COLLECTOR`)
- **Prefill:** `marketId`, `marketName`
- **Lock:** `marketId`, `marketName`

---

## Phase 4 — Postman Collection Fixes

> User directive: _"Fix"_ on all health issues.

### 4.1 Fix: Delete Market Level (wrong request)
- **Current:** Request has empty URL and `PUT` body
- **Fix:** Set method to `DELETE`, URL to `{{baseURL}}/api/marketLevels/:levelId`, remove body

### 4.2 Fix: Soft Delete Vendor via SuperAdmin
- **Current:** `POST {{baseURL}}/api/superadmin/vendors` with Create body
- **Fix:** Change to `DELETE {{baseURL}}/api/superadmin/vendors/:vendorId` with empty body

### 4.3 Fix: Vendor Products — All 5 Empty/Broken Requests
| Request | Fix |
|---|---|
| Create Product | `POST {{baseURL}}/api/vendors/:vendorId/products` |
| Get Product with filters | `GET {{baseURL}}/api/vendors/:vendorId/products?category=...&page=1&limit=20` |
| Get Single Product | `GET {{baseURL}}/api/vendors/:vendorId/products/:productId` |
| Update Product | `PUT {{baseURL}}/api/vendors/:vendorId/products/:productId` |
| Soft Delete Product | `DELETE {{baseURL}}/api/vendors/:vendorId/products/:productId` |

### 4.4 Fix: Remove hardcoded JWTs
Replace all static `eyJ...` token values in request auth with `{{bearer_token}}` variable.

### 4.5 Fix: Login request auth type
Change login request auth from `jwt` type to `none` — login doesn't need to send its own token.

### 4.6 Fix: Remove blank "New Request" stubs
Remove the 2 empty stub requests in the Auth folder.

---

## Phase 5 — New Endpoint Creation

> User directive: _"Create"_ on all missing endpoint groups.

### Priority 1: Shops & Stalls (`/api/shops`, `/api/stalls`)
> _"Required for Shop Launching by Onboarding Vendors"_ (also `levelNumber` is a required field in this flow)

**Shops:**
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/shops` | Create shop (assigns to Member + Market + Level) |
| GET | `/api/shops` | List shops (filterable by marketId, memberId, status) |
| GET | `/api/shops/:shopId` | Get shop detail |
| PUT | `/api/shops/:shopId` | Update shop |
| DELETE | `/api/shops/:shopId` | Soft delete |

**Stalls:**
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/stalls` | Create stall (assigns to Vendor + Shop + Level) |
| GET | `/api/stalls` | List stalls (filterable by shopId, vendorId, marketId) |
| GET | `/api/stalls/:stallId` | Get stall detail |
| PUT | `/api/stalls/:stallId` | Update stall |
| DELETE | `/api/stalls/:stallId` | Soft delete |

> Note: `Shop` ownership clarification — user comment: _"Also, to vendors"_ on the Member landlord note. `Shop` is assigned to a `Member` (landlord) but can also be referenced by `Vendor` via `RentContract` as tenant. The Postman request bodies should reflect both perspectives.

---

### Priority 2: Market Gates, Tokens, QR, Gate Operations

**Market Gates:**
| Method | Endpoint |
|---|---|
| POST | `/api/marketGates` |
| GET | `/api/marketGates?marketId=...` |
| GET | `/api/marketGates/:gateId` |
| PUT | `/api/marketGates/:gateId` |
| DELETE | `/api/marketGates/:gateId` |

**Market Tokens:**
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tokens/issue` | Issue a new gate/payment/entry token |
| POST | `/api/tokens/:tokenCode/validate` | Validate token at gate |
| POST | `/api/tokens/:tokenCode/revoke` | Revoke a token |
| GET | `/api/tokens/:tokenCode` | Get token status |

**QR Codes:**
| Method | Endpoint |
|---|---|
| POST | `/api/qrcodes/generate` |
| POST | `/api/qrcodes/scan` |
| GET | `/api/qrcodes/:qrCode` |

**Gate Operations:**
| Method | Endpoint |
|---|---|
| POST | `/api/gateOperations` |
| GET | `/api/gateOperations?gateId=...` |
| GET | `/api/gateOperations/:operationId` |

---

### Priority 3: Deliveries & Suppliers

**Deliveries:**
| Method | Endpoint |
|---|---|
| POST | `/api/deliveries` |
| GET | `/api/deliveries?stallId=...&supplierId=...` |
| GET | `/api/deliveries/:deliveryId` |
| PUT | `/api/deliveries/:deliveryId` |

**Suppliers:**
| Method | Endpoint |
|---|---|
| POST | `/api/superadmin/suppliers` |
| GET | `/api/superadmin/suppliers` |
| GET | `/api/superadmin/suppliers/:supplierId` |
| PUT | `/api/superadmin/suppliers/:supplierId` |
| DELETE | `/api/superadmin/suppliers/:supplierId` |

---

### Priority 4: Rent Contracts

| Method | Endpoint |
|---|---|
| POST | `/api/rentContracts` |
| GET | `/api/rentContracts?shopId=...&vendorId=...` |
| GET | `/api/rentContracts/:contractId` |
| PUT | `/api/rentContracts/:contractId` |
| DELETE | `/api/rentContracts/:contractId` |

---

### Priority 5: Documents & KYC (TIN Support)

> User comment: _"user can upload TIN doc in img or pdf format also, can Input the TIN No in textual string in a dedicated field while onboarding to the RBAC Panel"_
> Also: _"needed for onboarding where TIN Image or PDF is required to be uploaded as well as, needed to input TIN Number in dedicated field"_

**Documents:**
| Method | Endpoint | Body |
|---|---|---|
| POST | `/api/documents/upload` | Multipart: `file` (img/pdf), `documentType: "TAX_REGISTRATION"`, `stakeholderId` |
| GET | `/api/documents?stakeholderId=...` | List documents |
| GET | `/api/documents/:documentId` | Get document detail |
| PUT | `/api/documents/:documentId/verify` | Admin verification |

**KYC (with TIN field):**
The `UserProfile.taxIdNumber` field already exists in the schema for the textual TIN string. The onboarding form should:
1. Accept `taxIdNumber` as a text input → saves to `UserProfile.taxIdNumber`
2. Accept a file upload → saves to `Document` with `documentType: TAX_REGISTRATION`
3. Both should be submitted together in the KYC onboarding step

KYC endpoints needed:
| Method | Endpoint |
|---|---|
| POST | `/api/kyc/submit` |
| GET | `/api/kyc/:stakeholderId` |
| PUT | `/api/kyc/:submissionId/review` |

---

## Open Questions

> [!IMPORTANT]
> **Q1: Shop-Vendor Relationship** — The schema assigns `Shop` to `Member` (landlord). Vendors access shops via `RentContract`. Should the Vendor onboarding flow automatically create a `RentContract`, or should it be a separate step?

> [!IMPORTANT]
> **Q2: `levelNumber` in Shop Launch flow** — When a Vendor is being onboarded and a Stall is created, which actor selects the `levelId`? Is it the Market Master pre-assigning levels, or the Vendor during registration?

> [!IMPORTANT]
> **Q3: Stock Counter Section Assignment** — Is `assignedSectionId` set at the time of PseudoMarketAdmin creation (by Market Master), or can the Stock Counter select their section at login?

> [!NOTE]
> **Q4: Delivery scope** — The `Delivery` model links Supplier → Stall but has no `marketId`. Should deliveries be scoped to a market gate entry, or remain purely a supplier-to-stall relationship?

---

## Execution Order

```
Phase 1 → Schema fixes (migrate required)
Phase 2 → Auth controller /auth/me expansion
Phase 3 → RBAC prefill map (frontend contract)
Phase 4 → Postman collection fixes
Phase 5 → New endpoint creation (in priority order)
```
