# Setup Supplier Bug Fixes & Market Level Strategy

This implementation plan addresses the schema mismatch bugs in supplier onboarding, outlines standardized market levels, details the reverse-parsing strategy for existing seeded vendors, and includes Postman collection synchronization.

## User Review Required

> [!IMPORTANT]
> **Market Level Mapping for Seeded Vendors (Kabale Market)**
> I analyzed the `Kabale Central Market FTS.xlsx` file. The `fc_no` (Facility Number) column contains prefixes like: `B`, `A`, `AX`, `NO`, `ST`, `CH`, `PT`, `DF`, `LOCK`. These represent physical Blocks/Types rather than traditional floors (e.g., Block B, Annex, Chicken House, Lockups). 
> 
> Currently, the seeding script (`prisma/seeds/06_kabale_shops.ts`) entirely ignores `fc_no` and hardcodes `shopNumber` as `SHOP-{id}`. 
> 
> **Proposed Fix**: We will update the seeding script to use `fc_no` as the `shopNumber`. We will dynamically create Market Levels based on these prefixes (e.g., Level `Block B` for prefix `B`). During seeding, we will parse the `fc_no` (e.g., `B1.078`), extract the prefix (`B`), and assign the shop to the corresponding Level ID. 
> Do you approve this dynamic mapping strategy for existing vendors?

> [!NOTE]
> **Supplier Status Options**
> You asked what the other statuses for the Supplier `status` field are. The standard MMIS lifecycle statuses for Suppliers (and similar entities) are:
> - `PENDING`: Newly registered, awaiting verification.
> - `ACTIVE`: Approved and actively trading/supplying.
> - `SUSPENDED`: Temporarily restricted (e.g., due to non-compliance).
> - `INACTIVE`: Permanently closed or retired.
> - `REJECTED`: Application denied during onboarding.

---

## Proposed Changes

### Phase 1: Fix Critical Supplier Onboarding Bugs

Based on your instructions, we will align the backend by updating both the Prisma Schema and the minimal necessary lines in the controller.

#### [MODIFY] prisma/schema.prisma
1. **Enum Addition**: Add `ORGANIZATION` to the `StakeholderType` enum to support the controller's logic.
2. **Status Field**: Add `status String @default("ACTIVE") @db.VarChar(50)` to the `Supplier` model.

*Note: Following these changes, we will run `npx prisma migrate dev --name add_organization_and_supplier_status`.*

#### [MODIFY] src/controllers/vendor.onboarding.controller.js
1. **Property Normalization**: In the `setupSupplier` function, change the mapping inside `tx.supplier.upsert` from `companyName: businessName` to `businessName: businessName`. This is the most minimal and direct fix to align with the existing schema definition.

---

### Phase 2: Documentation, Collection Sync & Schema Cross-Matching

Ensure all frontend specifications exactly match the hardened backend schema. We will perform comprehensive testing and consistency checks across all three layers.

#### [MODIFY] Data/API_ENHANCEMENT_GUIDE.md
Update the guide to explicitly document:
1. The resolution of the `taxIdNumber` vs `taxId` naming (frontend sends `taxIdNumber`, backend accepts it).
2. The `shopID` string construction rule for new vendors (`[Market Level Prefix]-[Shop No]`).

#### [MODIFY] Data/Market Master Api.postman_collection.json
1. Update the `Setup Supplier Profile` request to enforce `multipart/form-data`.
2. Add a query param example or body attribute for `levelId` in the `setupShop` request.

#### [TEST] API Documentation vs Schema Cross-Matching
We will execute a consistency check:
- Compare every endpoint in the Postman Collection against the `schema.prisma` models to ensure no fields are missing or incorrectly typed (e.g., string vs number).
- Validate the API Guide for the frontend against the actual backend controllers.

---

### Phase 3: Market Level Compliance & ShopID Parsing Strategy

#### For New Vendor Onboarding
When the frontend calls `setupShop`, the `shopID` needs to combine the Market Level and the Shop Number.
1. **Standard List**: We will introduce standard Ugandan market levels (Basement `B`, Ground Floor `GF`, First Floor `F1`).
2. **Controller Logic**: In `setupShop`, if `levelId` is missing, we default to `GF`. We intercept the raw `shopNumber` (e.g., `101`) and prepend the level code (resulting in `GF-101`). 

#### For Existing Seeded Vendors
The process is reversed since they already have an existing Facility Number (`fc_no`) in the spreadsheet.
1. **Seeding Script Update (`06_kabale_shops.ts`)**: We will map `row.fc_no` to the `shopNumber` property in the database.
2. **Reverse Parsing**: We will extract the alphanumeric prefix from `fc_no` (e.g., `B` from `B1.078`) and dynamically assign the vendor to the corresponding Market Level (e.g., "Block B"). If the prefix is missing or unrecognized, it falls back to a generic `MAIN` level.

---

### Future Updates (Phase 4)
*Fiscal EFRIS Integration & S2S Aggregator wiring (Deferred).*

---

## Verification Plan

### Automated Tests
- Run `npx prisma validate` and `npx prisma migrate dev` to ensure the enum and status field apply cleanly.

### Manual Verification
- Execute the `setupSupplier` request via Postman using `multipart/form-data` to confirm it successfully creates the Stakeholder (`ORGANIZATION`) and Supplier (`ACTIVE`, with `businessName`) without crashing.
- Execute `setupShop` with a raw number like `205` and verify the database persists it as `GF-205` (assuming Ground Floor).
- Cross-match the Postman JSON against the schema.
