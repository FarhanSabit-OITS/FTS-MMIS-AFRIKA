# MarketMasterApi — Comprehensive System Analysis

> **Sources analyzed:** `prisma/schema.prisma` (3,024 lines) · `Market Master Api.postman_collection (1).json` (2,420 lines) · `Data/Postman AI Conversation.txt` (185 lines)
> **Analysis date:** 2026-04-24

---

## 1. Schema Overview (schema.prisma)

### 1.1 Generator & Datasource
| Setting | Value |
|---|---|
| Generator | `prisma-client-js` |
| Provider | `postgresql` |
| URL | `env("DATABASE_URL")` |
| Preview Features | None (commented out) |

> [!NOTE]
> The schema is clean — no unnecessary `previewFeatures`. Postgres extensions (`citext`, `pg_trgm`) are commented out and available if needed.

---

### 1.2 Enum Inventory

| Enum | Values |
|---|---|
| `UserStatus` | ACTIVE, INACTIVE, SUSPENDED, PENDING, DELETED |
| `KycStatus` | NOT_SUBMITTED, PENDING, UNDER_REVIEW, VERIFIED, REJECTED, EXPIRED |
| `AdminLevel` | SUPER_ADMIN, NATIONAL_ADMIN, DISTRICT_ADMIN, CITY_ADMIN, MARKET_MASTER, PSEUDO_MARKET_ADMIN |
| `PseudoMarketRole` | REVENUE_COLLECTOR, HEALTH_INSPECTOR, SECURITY_ADMIN, GATE_COUNTER, STOCK_COUNTER, VAT_PAYMENT_COUNTER, WAREHOUSE_MANAGER, QUALITY_CONTROLLER |
| `StakeholderType` | MARKET_AUTHORITY, MEMBER, VENDOR, SUPPLIER, CUSTOMER, GUEST |
| `MfaType` | EMAIL, SMS, TOTP, NONE |
| `VerificationTokenType` | EMAIL_VERIFICATION, PHONE_VERIFICATION, PASSWORD_RESET, ACCOUNT_RECOVERY, ADMIN_INVITATION, KYC_VERIFICATION |
| `InvitationStatus` | PENDING, ACCEPTED, EXPIRED, REVOKED, USED |
| `InvitationType` | ADMIN_ONBOARDING, VENDOR_REGISTRATION, SUPPLIER_REGISTRATION, USER_REGISTRATION, KYC_VERIFICATION, PASSWORD_RESET |
| `PermissionResource` | SYSTEM, USER, MARKET, CITY, DISTRICT, SHOP, STALL, PRODUCT, INVENTORY, GATE, PAYMENT, TAX, REPORT, SETTINGS, KYC, INVITATION, ROLE, PERMISSION, DOCUMENT, AUDIT, NOTIFICATION |
| `PermissionAction` | CREATE, READ, UPDATE, DELETE, MANAGE, APPROVE, VERIFY, EXPORT, IMPORT, ASSIGN, REVOKE |
| `DocumentType` | ID_PROOF, ADDRESS_PROOF, BUSINESS_LICENSE, TAX_REGISTRATION, BANK_STATEMENT, UTILITY_BILL, PASSPORT, DRIVING_LICENSE, VENDOR_CERTIFICATE, SUPPLIER_CERTIFICATE, QUALITY_CERTIFICATE, INSURANCE_POLICY, OTHER |
| `MarketType` | PERMANENT, TEMPORARY, POP_UP, WEEKLY_BAZAAR, SEASONAL |
| `ShopType` | RETAIL, WHOLESALE, SERVICE, FOOD, ELECTRONICS, CLOTHING, FURNITURE, JEWELRY, PHARMACY, STATIONERY, OTHER |
| `StallType` | PERMANENT, TEMPORARY, SEASONAL, POP_UP, KIOSK |
| `MarketTokenType` | GATE_ENTRY, GATE_EXIT, STOCK_RECEIPT, STOCK_DISPATCH, PAYMENT_CONFIRMATION, TAX_PAYMENT, RENT_PAYMENT, INSPECTION_APPROVAL, DELIVERY_CONFIRMATION, VEHICLE_PASS, VISITOR_PASS, TEMPORARY_ACCESS |
| `TokenStatus` | PENDING, ACTIVE, USED, EXPIRED, REVOKED, INVALIDATED |
| `QrCodeType` | USER_IDENTIFICATION, STAFF_IDENTIFICATION, VEHICLE_PASS, PRODUCT_TRACKING, PAYMENT_RECEIPT, GATE_PASS, DELIVERY_CONFIRMATION, INSPECTION_TAG |
| `Gender` | MALE, FEMALE, OTHER |
| `MaritalStatus` | SINGLE, MARRIED, DIVORCED, WIDOWED |

---

### 1.3 Model Inventory (All 60+ Models)

#### 🔐 Core User & Auth Layer

| Model | Table | Key Fields | Notes |
|---|---|---|---|
| `User` | `users` | id, email, passwordHash, phone, mfaEnabled, status | Central auth entity. Cascades to all relations. |
| `UserProfile` | `user_profiles` | firstName, lastName, nationalId, taxIdNumber, bankAccountDetails | Rich identity model. Stores biographic + contact + banking data. |
| `VerificationToken` | `verification_tokens` | token, tokenType, maxAttempts, isUsed, expiresAt | Covers all verification flows. |
| `UserSession` | `user_sessions` | sessionToken, refreshToken, deviceId, mfaVerified, lastActivity | Full session tracking with device fingerprinting. |

#### 🗺️ Geographic Hierarchy

| Model | Table | Key Relationship |
|---|---|---|
| `Geolocation` | `geolocations` | Top-level region → Districts |
| `District` | `districts` | Geolocation → Cities |
| `City` | `cities` | District → Markets |

#### 🏪 Market & Physical Infrastructure

| Model | Table | Key Fields |
|---|---|---|
| `Market` | `markets` | cityId, uniqueCode, marketType, totalLevels, openingTime, closingTime |
| `MarketLevel` | `market_levels` | levelNumber, hasElevator, hasEscalator, wheelchairAccess |
| `MarketSection` | `market_sections` | sectionType, supervisorId, occupiedShops, occupiedStalls |
| `MarketAisle` | `market_aisles` | aisleNumber, aisleType, fireExitAccess |
| `MarketGate` | `market_gates` | gateType, hasScanner, hasCamera, assignedStaffId |

#### 👥 Stakeholder Hierarchy

| Model | Table | Type |
|---|---|---|
| `Stakeholder` | `stakeholders` | Base polymorphic type for all market participants |
| `MarketAuthority` | `market_authorities` | Government/regulatory body |
| `Member` | `members` | Shop owner / landlord |
| `Vendor` | `vendors` | Stall operator / tenant |
| `Supplier` | `suppliers` | Goods delivery / wholesaler |
| `Customer` | `customers` | Retail buyer |
| `Guest` | `guests` | Temporary visitor |

#### 🏢 Physical Assignments

| Model | Table | Assigned To |
|---|---|---|
| `Shop` | `shops` | Member (landlord) |
| `Stall` | `stalls` | Vendor |

#### 👮 Admin Hierarchy

| Model | Table | Level |
|---|---|---|
| `Admin` | `admins` | Base admin entity |
| `SuperAdmin` | `super_admins` | SUPER_ADMIN — global system access |
| `NationalAdmin` | `national_admins` | NATIONAL_ADMIN — ministry-scoped |
| `DistrictAdmin` | `district_admins` | DISTRICT_ADMIN — district-scoped |
| `CityAdmin` | `city_admins` | CITY_ADMIN — city-scoped |
| `MarketMaster` | `market_masters` | MARKET_MASTER — market-scoped |
| `PseudoMarketAdmin` | `pseudo_market_admins` | Operational roles (gate, stock, tax) |

#### 🔑 RBAC

| Model | Table | Purpose |
|---|---|---|
| `Role` | `roles` | Named role with optional AdminLevel binding |
| `UserRole` | `user_roles` | M2M assignment with expiry and audit |
| `RolePermission` | `role_permissions` | resource × action matrix per role |

#### 🎟️ Tokens & QR

| Model | Table | Purpose |
|---|---|---|
| `MarketToken` | `market_tokens` | Physical/digital gate tokens (12 types) |
| `TokenUsageLog` | `token_usage_logs` | Full token scan audit trail |
| `QrCode` | `qr_codes` | QR generation with encryption support |
| `QrScanLog` | `qr_scan_logs` | QR scan audit with device info |
| `GateOperation` | `gate_operations` | Comprehensive gate event log |
| `TokenGenerationConfig` | `token_generation_configs` | Market-level token issuance rules |
| `QrGenerationConfig` | `qr_generation_configs` | Market-level QR issuance rules |
| `ScannerDevice` | `scanner_devices` | Hardware device registry |

#### 💰 Financial & Billing

| Model | Table | Purpose |
|---|---|---|
| `DailyCollection` | `daily_collections` | Daily revenue tracking per market |
| `RentContract` | `rent_contracts` | Shop lease agreement (landlord/tenant) |
| `RentPayment` | `rent_payments` | Payment against a contract |
| `RentInvoice` | `rent_invoices` | Automated monthly invoice (full billing cycle) |
| `RentInvoiceLine` | `rent_invoice_lines` | Line-item breakdown per invoice |
| `InvoiceGenerationRun` | `invoice_generation_runs` | Batch invoice generation audit |
| `InvoiceGenerationRunItem` | `invoice_generation_run_items` | Per-contract result of a generation run |
| `PaymentClaim` | `payment_claims` | Vendor-submitted proof of payment |
| `InvoicePayment` | `invoice_payments` | Admin-confirmed payment record |
| `PaymentAllocation` | `payment_allocations` | Multi-invoice payment distribution |
| `VendorCredit` | `vendor_credits` | Overpayment/credit balance per vendor |
| `VendorBillingStatus` | `vendor_billing_statuses` | Billing access state (ACTIVE/RESTRICTED) |
| `TaxPayment` | `tax_payments` | Tax collection per vendor |
| `MarketTax` | `market_taxes` | Tax rules per market |
| `Transaction` | `transactions` | General ledger transaction record |

#### 📦 Inventory & Operations

| Model | Table | Purpose |
|---|---|---|
| `Product` | `products` | Product catalog per stall |
| `Sale` | `sales` | Point-of-sale transaction |
| `SaleItem` | `sale_items` | Line item per sale |
| `InventoryRecord` | `inventory_records` | Stock movement audit |
| `StockMovement` | `stock_movements` | Gate-level stock tracking (inbound/outbound) |
| `Delivery` | `deliveries` | Supplier delivery to stall |
| `DeliveryItem` | `delivery_items` | Products per delivery |
| `SupplierInvoice` | `supplier_invoices` | Invoice from supplier to stall |
| `InvoiceItem` | `invoice_items` | Line items per supplier invoice |

#### 🏥 Compliance & Licensing

| Model | Table | Purpose |
|---|---|---|
| `KycSubmission` | `kyc_submissions` | KYC document submission workflow |
| `Document` | `documents` | Verified document storage |
| `DigitalAsset` | `digital_assets` | Media/file storage |
| `HealthInspection` | `health_inspections` | Stall health scoring |
| `MarketRegulation` | `market_regulations` | Authority-issued rules |
| `BusinessLicense` | `business_licenses` | License issuance by authority |

#### 📣 Communication & Engagement

| Model | Table | Purpose |
|---|---|---|
| `AuditLog` | `audit_logs` | Full system action log |
| `Notification` | `notifications` | User notification system |
| `Invitation` | `invitations` | Scoped invite system (district/city/market) |
| `ProductReview` | `product_reviews` | Customer product ratings |
| `Complaint` | `complaints` | Customer complaints |
| `LoyaltyTransaction` | `loyalty_transactions` | Points earn/redeem history |
| `GuestEntry` | `guest_entries` | Guest market visit record |
| `GateEntry` | `gate_entries` | Vendor vehicle gate record |
| `ShopAsset` | `shop_assets` | Shop media (photos, docs) |
| `StallAsset` | `stall_assets` | Stall media |

---

### 1.4 Schema Issues & Observations

#### 🔴 Critical / High Priority

| # | Issue | Location | Impact |
|---|---|---|---|
| 1 | **`District.geolocationId` defaults to `""`** instead of being nullable | `District` model, line 522 | Referential integrity risk — empty string as FK is invalid behavior |
| 2 | **`QrGenerationConfig` has `market` relation commented out** | line 2135 | `marketId` field exists but the relation is broken — queries on `market.qrConfigs` will fail |
| 3 | **`Stall` relation to `StockMovement` is commented out** | line 1989 | `stallId` exists in `StockMovement` but the Prisma relation is commented — no type-safe navigation |
| 4 | **`MarketRegulation.marketId` has no FK relation defined** | `MarketRegulation` model | `marketId` is stored but no `Market @relation(...)` exists — dangling FK |
| 5 | **`BusinessLicense.licenseeId` has no FK relation** | `BusinessLicense` model | `licenseeId` is just a String with no reference — cannot enforce FK integrity |

#### 🟡 Medium Priority

| # | Issue | Location |
|---|---|---|
| 6 | **`Market.status` is a plain String** instead of an enum | `Market` model — inconsistent with all other status fields |
| 7 | **`age` stored in `UserProfile`** — will drift from `dateOfBirth` | Should be a computed view or removed |
| 8 | **`totalShops`, `totalStalls`, `occupiedShops`, `occupiedStalls` are mutable Int fields** in `Market`, `MarketLevel`, `MarketSection` | These denormalized counters must be kept in sync manually — no triggers or views |
| 9 | **`InvoicePayment.paymentClaimId` is not enforced with a FK relation** | `InvoicePayment` model — field exists but no `PaymentClaim @relation` |
| 10 | **`Delivery` has no `Market` relation** but `GateEntry` needs market context | Deliveries are only supplier→stall, missing market-level scope for gate-to-stall deliveries |

#### 🟢 Strengths

- Excellent use of `@@map()` — all tables are snake_case in the DB regardless of Prisma model names
- Thorough `@@index()` coverage on all foreign keys and commonly-queried fields
- `onDelete: Cascade` properly applied on child models
- Soft-delete pattern via `deletedAt`, `UserStatus.DELETED`
- `passwordHistory String[]` and `totpBackupCodes String[]` properly length-enforced at application layer
- RBAC is well-structured: `Role` → `RolePermission` (resource × action matrix) → `UserRole` (scoped assignment with expiry)
- Invitation system supports scoping to district / city / market level

---

## 2. Postman Collection Analysis

### 2.1 Collection Metadata

| Property | Value |
|---|---|
| Collection ID | `aef16135-f00e-4532-b2f6-2e578e096e87` |
| Schema Version | `v2.1.0` |
| Base URL Variable | `{{baseURL}}` |
| Auth Token Variable | `{{bearer_token}}` |

---

### 2.2 Endpoint Inventory

#### Auth (`/api/auth/...`)

| Method | Endpoint | Status | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | ✅ Configured | Basic body: name, email, password |
| POST | `/api/auth/login` | ✅ Configured | **Has test script** — saves `accessToken` → `bearer_token` env var |
| GET | `/api/auth/verify-email?token=...` | ✅ Configured | Token param query string |
| GET | `/api/auth/me` | ✅ Added (v1 collection update) | Added per Postman AI session — see Section 3 |

#### Markets (`/api/markets/...`)

| Method | Endpoint | Status |
|---|---|---|
| POST | `/api/markets` | ✅ Full example response |
| PUT | `/api/markets/:id` | ✅ Configured |
| GET | `/api/markets` | ✅ Full paginated example response |
| GET | `/api/markets/market-name-list` | ✅ Configured |
| GET | `/api/markets/:id` | ✅ Full example response |
| DELETE | `/api/markets/:id` | ✅ Full example response |

#### Market Levels (`/api/marketLevels/...`)

| Method | Endpoint | Status |
|---|---|---|
| POST | `/api/marketLevels` | ✅ Full example response (201 Created) |
| GET | `/api/marketLevels/:id` | ✅ Full example response |
| GET | `/api/marketLevels` | ✅ Full paginated example response |
| PUT | `/api/marketLevels/:id` | ✅ Full example response |
| DELETE | `/api/marketLevels/:id` | ⚠️ Saved response only — request body is wrong (`PUT` body instead of empty) |

#### SuperAdmin > Vendors (`/api/superadmin/vendors`)

| Method | Endpoint | Status | Notes |
|---|---|---|---|
| GET | `/api/superadmin/vendors` | ✅ Configured | |
| GET | `/api/superadmin/vendors?page=1&limit=20` | ✅ Configured | |
| GET | `/api/superadmin/vendors?search=...` | ✅ Configured | |
| POST | `/api/superadmin/vendors` | ✅ Configured | Vendor create body present |
| POST | `/api/superadmin/vendors` (Soft Delete) | 🔴 **BUG** | Uses POST with same URL as Create — should be `DELETE /api/superadmin/vendors/:id` |

#### Vendor Products (`/api/vendors/:vendorId/products`)

| Method | Endpoint | Status | Notes |
|---|---|---|---|
| GET | | ✅ Configured | vendorId: `vendor-azwad-1` (hardcoded) |
| POST (Bulk) | `/api/vendors/:vendorId/products/bulk-upload` | ✅ Configured | Multipart file upload (CSV) |
| GET (filters) | | ⚠️ Empty URL | Not configured |
| GET (single) | | ⚠️ Empty URL | Not configured |
| PUT (update) | | ⚠️ Empty URL | Not configured |
| GET (delete) | | 🔴 **BUG** | Uses GET method — should be DELETE |

---

### 2.3 Collection Health Issues

| Severity | Issue |
|---|---|
| 🔴 | **"Soft Delete Vendor via Superadmin"** uses `POST` to the same Create URL — body is also a Create body |
| 🔴 | **"Soft Delete Product"** uses `GET` method — should be `DELETE /api/vendors/:vendorId/products/:productId` |
| 🔴 | **"Delete market level"** request has empty URL — only saved response exists |
| 🟡 | 5 Vendor Product requests (`Create`, `Get with filters`, `Get Single`, `Update`, `Soft Delete`) have empty URLs |
| 🟡 | **Hardcoded JWT tokens** in several requests (`Create Market`, `Get Market Level`, etc.) — these expire and are not using `{{bearer_token}}` |
| 🟡 | **Login request uses `jwt` auth type** instead of `none` — login doesn't need to send its own JWT |
| 🟡 | **`"New Request"` stubs** (2) in Auth folder — blank, unreferenced |
| 🟢 | `login` test script correctly captures `response.data.accessToken` → `bearer_token` |

---

### 2.4 Missing Endpoints (Documented in Schema, Absent from Collection)

The following schema models have no API coverage in this collection:

| Domain | Missing Endpoints |
|---|---|
| Market Sections | CRUD `/api/marketSections` |
| Market Aisles | CRUD `/api/marketAisles` |
| Market Gates | CRUD `/api/marketGates` |
| Market Tokens | Issue / Validate / Revoke |
| QR Codes | Generate / Scan |
| Gate Operations | CRUD, scan validation |
| Shops | CRUD `/api/shops` |
| Stalls | CRUD `/api/stalls` |
| KYC | Submit / Review / Verify |
| Documents | Upload / Verify |
| Invitations | Send / Accept / Revoke |
| Rent Contracts | CRUD |
| Rent Invoices | List / Generate / Regenerate |
| Payment Claims | Submit / Review |
| Invoice Payments | Record / Allocate |
| Vendor Credits | List / Apply |
| Daily Collections | Record / Verify |
| Tax Payments | Record / List |
| Health Inspections | Submit / List |
| Notifications | List / Mark Read |
| Audit Logs | List / Filter |
| Roles & Permissions | Assign / Revoke |
| Suppliers | CRUD |
| Customers | CRUD |
| Deliveries | CRUD |

> [!WARNING]
> The collection covers **~15%** of the system's documented API surface. All financial, gate, compliance, and content management endpoints are absent.

---

## 3. Postman AI Conversation Analysis

### 3.1 What the AI Session Found

The Postman AI session (documented in `Postman AI Conversation.txt`) was a structured investigation of the RBAC context available in the existing collection. Key findings:

1. **JWT claims confirm RBAC**: The `gate-token` sample JWT payload contains `userId`, `email`, `roleName`, `roleLevel`, `marketId` — proof that RBAC scoping is baked into every token.

2. **`GET /auth/me` was missing** from this collection (it existed in `MarketMaster ERP API v1` and `v2.1 — Hardened`). The AI correctly identified the collection as **outdated or incomplete**.

3. **The AI added `GET /auth/me`** to the Auth folder, configured correctly:
   - URL: `{{baseURL}}/api/auth/me`
   - Header: `Authorization: Bearer {{bearer_token}}`
   - Header: `Accept: application/json`

### 3.2 Live `/api/auth/me` Response (Captured)

```json
{
    "success": true,
    "data": {
        "id": "c383e5c6-433b-4d00-96d6-19be0041f390",
        "email": "superadmin@super.com",
        "phone": "+256700000101",
        "name": "Legacy Admin",
        "role": "SuperAdmin",
        "requiresAccountClaim": false,
        "kycStatus": "NOT_SUBMITTED",
        "businessId": null,
        "vendorId": null,
        "marketId": null,
        "marketName": null,
        "secondaryLabel": "User",
        "shopNumber": null,
        "stalls": []
    }
}
```

### 3.3 `/auth/me` Response — Gap Analysis vs Recommended Shape

The Postman AI recommended this shape for full RBAC prefill support:

```json
{
    "data": {
        "id": "...",
        "role": { "name": "SuperAdmin", "level": 1 },
        "scope": { "marketId": "...", "shopId": null, "vendorId": null, "gateId": null },
        "permissions": ["market.read", "market.write", "vendor.read"]
    }
}
```

**Comparison:**

| Field | Current Response | Recommended Shape | Gap |
|---|---|---|---|
| `role` | `"SuperAdmin"` (string) | `{ name, level }` (object) | ⚠️ Missing `level` integer — UI can't do role comparison without parsing `AdminLevel` enum |
| `scope.marketId` | `marketId: null` (flat) | Nested `scope` object | 🟡 Works but flat structure makes multi-scope harder |
| `scope.shopId` | ❌ Missing | `shopId: null` | 🔴 Required for Shop-form prefills |
| `scope.gateId` | ❌ Missing | `gateId: null` | 🔴 Required for Gate Counter prefills |
| `permissions` | ❌ Missing | `["market.read", ...]` | 🔴 UI cannot restrict field visibility without this |
| `stalls` | `[]` (present) | Included in scope | ✅ Good — needed for Vendor stall prefills |
| `marketName` | `null` (present) | Derivable from scope | ✅ Convenience field — eliminates a second fetch |
| `requiresAccountClaim` | `false` (present) | Not in recommended | ✅ Extra useful flag for onboarding UX |
| `kycStatus` | `NOT_SUBMITTED` (present) | Not in recommended | ✅ Good for KYC flow gating |

---

## 4. RBAC Prefill Mapping (Per Role)

Based on the schema and live `/auth/me` response:

### SuperAdmin
- **Prefill:** None (global scope — all selectors open)
- **Lock:** Nothing
- **Forms:** All market/shop/vendor selectors are free dropdowns

### Market Master
- **Prefill:** `marketId`, `marketName`
- **Lock:** `marketId` field (read-only)
- **Forms:** Shop creation, Stall assignment, Gate operations — all scoped to their market

### Vendor
- **Prefill:** `vendorId`, `businessName` (from Stakeholder.Vendor), `primaryMarketId`, `stalls[]`
- **Lock:** `vendorId`, primary market
- **Forms:** Product creation, Gate entry form, Tax payment form

### Gate Counter Staff (`GATE_COUNTER`)
- **Prefill:** `marketId`, `assignedGateId` (from `PseudoMarketAdmin.assignedSection`)
- **Lock:** `gateId`, `marketId`
- **Forms:** Gate entry form, Token validation, Vehicle pass

### Stock Counter Staff (`STOCK_COUNTER`)
- **Prefill:** `marketId`, `assignedSection`
- **Lock:** `marketId`
- **Forms:** Stock movement form, Delivery intake

> [!IMPORTANT]
> The current `/auth/me` response is **missing `shopNumber`, `gateId`, and a structured `permissions` array**. These are required for the Gate Counter and Stock Counter prefill scenarios to work without a second API call.

---

## 5. Prioritized Recommendations

### Immediate (Schema Fixes)

```diff
- geolocationId String @default("")
+ geolocationId String
```

```diff
- // market Market @relation(fields: [marketId], references: [id], onDelete: Cascade)
+ market Market @relation(fields: [marketId], references: [id], onDelete: Cascade)
```
*(Fix QrGenerationConfig missing market relation)*

```diff
- // stall Stall? @relation(fields: [stallId], references: [id])
+ stall Stall? @relation(fields: [stallId], references: [id])
```
*(Fix StockMovement missing stall relation)*

Add explicit relations in `MarketRegulation` and `BusinessLicense` for `marketId` and `licenseeId`.

### Short-Term (API Surface)

1. **Expand `/auth/me`** to return structured `role { name, level }`, `scope { marketId, shopId, stallId, gateId }`, and `permissions[]`
2. **Fix "Soft Delete Vendor"** in Postman — change to `DELETE /api/superadmin/vendors/:id`
3. **Fix "Soft Delete Product"** — change to `DELETE /api/vendors/:vendorId/products/:productId`
4. **Remove hardcoded JWT tokens** from collection requests — replace all with `{{bearer_token}}`
5. **Fill empty URL placeholders** in Vendor Products CRUD requests

### Medium-Term (Missing Coverage)

Priority order for new endpoint documentation:
1. Shop & Stall CRUD (core physical model)
2. Market Gate & Gate Operations (operational)
3. Rent Contracts & Invoices (financial)
4. KYC & Documents (compliance)
5. Invitations (onboarding)

---

## 6. Summary Statistics

| Metric | Value |
|---|---|
| Total Prisma models | **62** |
| Total enums | **20** |
| Total DB tables | **62** |
| Schema lines | **3,024** |
| Postman collection items | **~35 requests** |
| Requests with saved example responses | **~12** |
| Requests with empty/broken URLs | **~7** |
| Endpoint domains with zero coverage | **~25+** |
| `/auth/me` response fields missing for full RBAC prefill | **3** (shopId, gateId, permissions[]) |
