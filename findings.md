# Findings & Discoveries: MMIS Deep Comparative Analysis

## System Resources Directory Structure
The `System_Resources` directory contains 35 files:
- 7 PDFs (e.g. System Architecture, Core Modules, JIRA, Delinquency Model)
- 4 Word documents (.doc / .docx)
- 24 Markdown files describing implementation plans, system analysis, and API guides.

## Initial Observations
- The baseline analysis `mmis_system_analysis_and_skills.md` provides an initial overview of the system architecture, database schema, API documentation, and persona-focused recommendations.
- Critical onboarding bugs exist in the current implementation of `vendor.onboarding.controller.js` and need to be documented.

## Key Insights from `MarketMasterApi — Comprehensive System Analysis.md`
- **Schema Details**: The backend is running on Prisma with PostgreSQL, mapping over 60 models and 20 enums (covering user authentication, nested geographic hierarchies, physical market levels, gate tokens, QR logs, financial invoices, sales, inventory, compliance KYC, and audit logs).
- **Critical Schema Bugs Detected**:
  - `District.geolocationId` defaults to empty string instead of nullable (referential integrity risk).
  - Commented out relations: `QrGenerationConfig.market`, `Stall.StockMovement`, dangling FKs in `MarketRegulation` and `BusinessLicense`.
  - counters like `totalShops` and `occupiedShops` are mutable Ints, meaning they can drift.
- **Postman API Gaps**: The API collection only covers ~15% of the database models. Crucial operations (financials, invoices, gate logs, KYC, rent contracts) are entirely missing from the collection.
- **`/auth/me` Response Gaps**: It lacks `shopNumber`, `gateId`, and a structured `permissions` array, making it hard to implement comprehensive role-based client pre-filling without triggering additional requests.

## Supplier Onboarding Mismatch Fixes
- **Prisma Schema Updates**:
  1. Add `ORGANIZATION` to `StakeholderType` enum to support the controller's mapping.
  2. Add a `status` field (`status String @default("ACTIVE") @db.VarChar(50)`) to the `Supplier` model.
- **Controller Adjustments**:
  1. In `src/controllers/vendor.onboarding.controller.js`, map `businessName: businessName` instead of `companyName: businessName` inside the `setupSupplier` function.
  2. Remove `status: 'ACTIVE'` if it is written to the `Supplier` prisma model itself, as the `Supplier` model lacks a `status` field unless added in Prisma.

## Uganda Revenue Authority (URA) EFRIS Integration Specs
- **Background Job Queue**: Uses `bullmq` and `ioredis` for asynchronous processing to avoid blocking user checkout/payment latency.
- **Schema Extensions**: Adds `efrisReceiptId`, `efrisVerificationCode`, and `efrisStatus` to the `Transaction` table to keep track of EFRIS reporting outcomes.
- **EFRIS Sync Service**: Create `src/services/efris.service.js` which interfaces with URA EFRIS API over JSON/XML.
- **Frontend Interception**: Connect `processTaxPayment` in `MarketMasterERP-dev/services/api.ts` to backend `POST /payments/tax/record` endpoint.
