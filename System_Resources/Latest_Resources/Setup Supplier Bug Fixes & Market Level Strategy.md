# Setup Supplier Bug Fixes & Market Level Strategy

This implementation plan addresses your feedback on the Comprehensive Analysis Report. It outlines the schema updates, controller fixes, and the strategy for handling standard market levels (and `shopID` generation) in compliance with Ugandan market standards.

## User Review Required

> [!IMPORTANT]
> **Market Level Naming Standard**
> I am proposing a standard naming convention for market levels to enforce the `[LevelCode]-[ShopNo]` format (e.g., `GF-101`). If a vendor signs up and no level is specified (or seeded), it will default to `GF`. Do you approve this abbreviation list?
> - `B` - Basement
> - `GF` - Ground Floor
> - `F1` - First Floor
> - `F2` - Second Floor
> - `MZ` - Mezzanine
> - `RF` - Rooftop

---

## Proposed Changes

### Phase 1: Fix Critical Supplier Onboarding Bugs

Based on your instructions, we will align the backend by updating both the Prisma Schema and the minimal necessary lines in the controller.

#### [MODIFY] prisma/schema.prisma (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/prisma/schema.prisma)
1. **Enum Addition**: Add `ORGANIZATION` to the `StakeholderType` enum to support the controller's logic.
2. **Status Field**: Add `status String @default("ACTIVE") @db.VarChar(50)` to the `Supplier` model.

*Note: Following these changes, we will run `npx prisma migrate dev --name add_organization_and_supplier_status`.*

#### [MODIFY] src/controllers/vendor.onboarding.controller.js (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/vendor.onboarding.controller.js)
1. **Property Normalization**: In the `setupSupplier` function, change the mapping inside `tx.supplier.upsert` from `companyName: businessName` to `businessName: businessName`. This is the most minimal and direct fix to align with the existing schema definition.

---

### Phase 2: Postman & Frontend Guide Synchronization

Ensure all frontend specifications exactly match the hardened backend schema.

#### [MODIFY] Data/API_ENHANCEMENT_GUIDE.md (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/Data/API_ENHANCEMENT_GUIDE.md)
Update the guide to explicitly document:
1. The resolution of the `taxIdNumber` vs `taxId` naming (frontend sends `taxIdNumber`, backend accepts it).
2. The `shopID` string construction rule (`[Market Level Prefix]-[Shop No]`).

#### [MODIFY] Data/Market Master Api.postman_collection.json (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/Data/Market Master Api.postman_collection.json)
1. Update the `Setup Supplier Profile` request to enforce `multipart/form-data`.
2. Add a query param example or body attribute for `levelId` in the `setupShop` request.

---

### Phase 3: Market Level Compliance & ShopID Fallback Strategy (Proposal)

When the frontend calls `setupShop`, the `shopID` or `stallNumber` needs to combine the Market Level and the Shop Number (e.g., `GF-101`). 

**If market levels are NOT in the seeding file for a given market:**
1. **Database Fallback**: When fetching `ApiService.markets.getLevels`, if the market returns an empty array, the frontend/backend should automatically assume a single default level: **"Ground Floor" (`GF`)**.
2. **Controller Logic Update**: In `setupShop`, if `levelId` is missing, we will locate or dynamically create the `GF` level for that market.
3. **Stall Formatting**: We will implement a utility function in the backend that intercepts the raw `stallNumber` (e.g., `101`) and prepends the level code based on the resolved level (e.g., resulting in `GF-101`). If the user explicitly passed `GF-101`, the system will detect the existing prefix and avoid duplication (`GF-GF-101`).

---

### Future Updates (Phase 4)
*Fiscal EFRIS Integration & S2S Aggregator wiring (Deferred as per your request).*

---

## Verification Plan

### Automated Tests
- Run `npx prisma validate` and `npx prisma migrate dev` to ensure the enum and status field apply cleanly.

### Manual Verification
- Execute the `setupSupplier` request via Postman using `multipart/form-data` to confirm it successfully creates the Stakeholder (`ORGANIZATION`) and Supplier (`ACTIVE`, with `businessName`) without crashing.
- Execute `setupShop` with a raw number like `205` and verify the database persists it as `GF-205` (assuming Ground Floor).
