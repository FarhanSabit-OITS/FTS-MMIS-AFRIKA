# Fiscal Receipting: URA EFRIS S2S Aggregator Integration

This implementation plan outlines the architecture for finalizing the Uganda Revenue Authority (URA) EFRIS System-to-System (S2S) Aggregator integration. This ensures that any rent or tax payments processed by the MMIS platform automatically generate a fiscal receipt via a resilient, asynchronous background queue, maintaining system compliance without blocking the vendor's user experience.

## User Review Required

> [!IMPORTANT]
> **EFRIS Certificate and Connectivity Requirements**
> We will scaffold the `efris.service.js` to act as an S2S aggregator using HTTP requests and standard XML/JSON payloads as mandated by URA. You will need to provide the actual URA `.pfx` certificate and API credentials in your environment variables for live testing.

## Open Questions

> [!WARNING]
> 1. **Payment Methods for Taxes**: Do we only accept manual/cash logs for taxes currently, or should we route them through Flutterwave Mobile Money as well? (The current frontend stub in `api.ts` indicates a manual/admin-recorded flow).
> 2. **Redis Infrastructure**: We plan to introduce `bullmq` and `ioredis` for the EFRIS background queue. Do you have a local Redis server running to support this?

## Proposed Changes

---

### Database Layer

We need to add EFRIS tracking fields to the `Transaction` model so that receipts can be verified and synced asynchronously.

#### [MODIFY] schema.prisma (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/prisma/schema.prisma)
Update the `Transaction` model:
- `[NEW]` `efrisReceiptId` (String?)
- `[NEW]` `efrisVerificationCode` (String?)
- `[NEW]` `efrisStatus` (String? default="PENDING" // PENDING, SUCCESS, FAILED)

*Note: After this modification, we will run `npx prisma migrate dev --name add_efris_fields`.*

---

### Backend Services & Infrastructure

#### [NEW] Dependencies
Install `bullmq` and `ioredis` via `npm install bullmq ioredis` to manage the asynchronous EFRIS job queue.

#### [NEW] src/services/efris.service.js
Create the core aggregator service responsible for:
- Initializing the `efris-sync-queue` using BullMQ.
- Defining the worker that processes queued transactions, formats them into URA-compliant XML/JSON payloads, and submits them to the EFRIS S2S API.
- Updating the `Transaction` record with `efrisReceiptId` and `efrisVerificationCode` upon success, or scheduling a retry upon failure.

#### [MODIFY] src/services/payment.service.js (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/services/payment.service.js)
Update existing payment logic:
- `[MODIFY]` `createOrUpdateRentPaymentEntry`: After successfully recording a payment and creating a `Transaction`, enqueue the transaction ID to `EfrisAggregatorService.queueTransactionSync(tx.id)`.

---

### Controllers & Routing

#### [MODIFY] src/controllers/payment.controller.js (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/payment.controller.js)
- `[NEW]` `recordTaxPayment`: Implement the backend logic to handle tax payment submissions (mirroring rent payments) to unblock the frontend stub.
- `[NEW]` `getEfrisSyncStatus`: Admin endpoint to view pending/failed EFRIS sync jobs.
- `[NEW]` `retryEfrisSyncs`: Admin endpoint to manually re-trigger failed EFRIS sync jobs.

#### [MODIFY] src/routes/payment.routes.js (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/routes/payment.routes.js)
- `[NEW]` `POST /payments/tax/record` -> `paymentController.recordTaxPayment`
- `[NEW]` `GET /admin/payments/efris/status` -> `paymentController.getEfrisSyncStatus`
- `[NEW]` `POST /admin/payments/efris/retry` -> `paymentController.retryEfrisSyncs`

---

### Frontend API Integration

#### [MODIFY] MarketMasterERP/services/api.ts (file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/MarketMasterERP/services/api.ts)
- `[MODIFY]` `processTaxPayment`: Remove the console warning and `Promise.reject` stub. Wire this method to issue a real `POST /payments/tax/record` request to the backend, enabling the full tax payment flow.

## Verification Plan

### Automated Tests
1. **Schema Check**: `npx prisma validate` and verify the migration applies cleanly.
2. **Queue Init**: Start the backend (`npm run dev`) and ensure BullMQ connects to Redis without crashing.

### Manual Verification
1. **Simulate Rent Payment**: Trigger a manual rent payment via the API. Verify that a `Transaction` is created and an EFRIS job is queued.
2. **Tax Flow**: Use the frontend ERP `processTaxPayment` to pay a simulated tax and ensure it correctly persists in the backend and queues for EFRIS.
3. **Admin Controls**: Verify the admin endpoints can successfully retrieve and retry failed EFRIS sync jobs.
