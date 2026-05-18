# MarketMaster ERP — Full Codebase Review & Analysis Report
> Reviewed: 2026-04-11 | Scope: MarketMasterApi Backend (Node.js/Express/Prisma)

---

## Executive Summary

The backend is **architecturally sound** — clean layered structure (Routes → Controller → Service → Repository), standardised Prisma ORM usage, JWT + RBAC security, and a working seeding pipeline. However the review surfaced **12 actionable bugs**, **6 seed file issues**, **4 security gaps**, and a significant set of optimisation opportunities that should be addressed before production deployment.

---

## 1. Critical Bugs & Issues

### 🔴 Bug 1 — `sendPaymentReminder` is a Stub (payment.controller.js:151)
**File:** `src/controllers/payment.controller.js`  
**Line:** 151  
**Problem:** The handler always returns a hardcoded stub response — no email is actually sent.
```js
// CURRENT (broken stub)
async sendPaymentReminder(req, res) {
    res.json({ success: true, message: 'Reminder stub kept as-is for now' });
}
```
**Fix:** Wire up to `emailService.sendPaymentReminder()` which already exists in `email.service.js`.

---

### 🔴 Bug 2 — `vendorOnboarding` endpoint is a No-Op Stub (auth.controller.js:279)
**File:** `src/controllers/auth.controller.js`  
**Line:** 279–285  
**Problem:** The vendor first-login onboarding endpoint always returns 200 OK without performing any logic whatsoever.
```js
// CURRENT (No-Op)
exports.vendorOnboarding = catchAsync(async (req, res) => {
  res.status(200).json({ success: true, message: 'Vendor onboarding logic updated.' });
});
```
**Fix:** Implement the actual shop-setup delegation to `vendorOnboardingController.setupShop()` or delegate to `authService`.

---

### 🔴 Bug 3 — `createTicket` uses `creatorId` from request body (support.controller.js:34)
**File:** `src/controllers/support.controller.js`  
**Line:** 34  
**Problem:** The `creatorId` is taken directly from `req.body`, not from the authenticated `req.user`. A malicious user can create tickets attributed to any user ID.
```js
// VULNERABLE
const { subject, description, priority, category, creatorId, marketId } = req.body;
```
**Fix:**
```js
const creatorId = req.user.userId; // Always use authenticated user
```
---

### 🔴 Bug 4 — `compliance.controller.js` creates its own `PrismaClient` instance (line 3)
**File:** `src/controllers/compliance.controller.js`  
**Line:** 3  
**Problem:** `new PrismaClient()` is instantiated directly inside the controller file. This creates a second, unmanaged connection pool. Every request needlessly opens a new connection.
```js
// WRONG — never do this in controllers
const prisma = new PrismaClient();
```
**Fix:** Import the shared singleton:
```js
const prisma = require('../shared/prisma');
```

---

### 🔴 Bug 5 — `deleteStaff` hard-deletes the User record (staff.controller.js:188)
**File:** `src/controllers/staff.controller.js`  
**Line:** 188  
**Problem:** Deleting a staff member cascades to permanently delete the user. This violates data retention requirements and will break audit log foreign keys.
```js
// DANGEROUS
await tx.user.delete({ where: { id: staff.admin.userId } });
```
**Fix:** Use a soft-delete pattern — set `status: 'INACTIVE'` on the user instead:
```js
await tx.user.update({ where: { id: staff.admin.userId }, data: { status: 'INACTIVE' } });
```

---

### 🟠 Bug 6 — `authLimiter` is defined but NEVER applied to `/login` on the app level
**File:** `src/routes/auth.routes.js` / `src/middleware/rateLimit.middleware.js`  
**Problem:** `authLimiter` is exported and applied to `/login`, `/register`, etc. in `auth.routes.js`. However, the global `apiLimiter` (100 req/15min) applied in `src/index.js` takes precedence at app-level and there is no proxy trust configured. On a reverse-proxied server, `req.ip` will always be the internal proxy IP, making the limiter effectively useless for all clients.
**Fix:** Add `app.set('trust proxy', 1)` to `src/index.js` before the rate limiter is attached.

---

### 🟠 Bug 7 — `inventory.service.js` — null safety on `_sum.quantity` (line 30)
**File:** `src/services/inventory.service.js`  
**Line:** 30  
**Problem:** `item._sum.quantity` can be `null` when no records exist for that group in Prisma's `groupBy` + `_sum`. Accessing it will throw `TypeError: Cannot read properties of null`.
```js
acc[item.productName].in += item._sum.quantity; // null crash possible
```
**Fix:**
```js
acc[item.productName].in += item._sum.quantity ?? 0;
acc[item.productName].out += item._sum.quantity ?? 0;
```

---

### 🟠 Bug 8 — `geo.ts` seed cityMap key uses district name, markets.ts uses city name
**File:** `prisma/seeds/geo.ts` line 88 vs `prisma/seeds/markets.ts` line 10
**Problem:** `geo.ts` builds the `cityMap` with keys derived from district names after stripping " District":
```ts
cityMap[d.name.replace(" District", "")] = city.id;
// Keys: "Jinja", "Kabale", "Mbarara", "Gulu"
```
But `markets.ts` looks up by city name key `"Jinja"`, `"Kabale"`, `"Mbarara"` — Gulu is seeded into geo but **no market is created for Gulu**, causing the city ID to exist but go unused. The staff seed only creates Kabale and Jinja Market Masters, leaving **Mbarara Market with no Market Master**.

**Fix:** Add a Mbarara Market Master to `prisma/seeds/admin.ts` and add a Gulu market + Market Master if needed.

---

### 🟠 Bug 9 — `registry.ts` silently swallows all row-level errors (line 213)
**File:** `prisma/seeds/registry.ts`  
**Line:** 213  
**Problem:** The entire catch block is empty. If a row fails (e.g., unique constraint, malformed data), the error is swallowed silently. This makes debugging seeding failures nearly impossible.
```ts
} catch (err) {
  // Log and continue    ← comment but no actual logging
}
```
**Fix:**
```ts
} catch (err: any) {
  console.warn(`  ⚠️ Skipped row "${name}" in ${fileName}: ${err.message}`);
}
```

---

### 🟡 Bug 10 — `payment.controller.js` — `getRevenueHub` has NO auth middleware on its route
**File:** `src/routes/payment.routes.js` line 26, `src/routes/index.js` line 41  
**Problem:** `router.get('/revenue-hub', ...)` is on the payment router. The payment router applies `authMiddleware` at line 7 via `router.use(authMiddleware)`. However, the router is also mounted at `/api` (line 41 of index.js): `app.use('/api', paymentRoutes)`. This means `GET /api/revenue-hub` is a valid route. Verify the middleware chain is applied correctly — it should be since `router.use(authMiddleware)` runs before all handlers on that router instance.  
**Recommendation:** Add an explicit auth check inside the handler as a safety guard.

---

### 🟡 Bug 11 — `updateStaff` has no RBAC check (staff.controller.js:150)
**File:** `src/controllers/staff.controller.js`  
**Line:** 150  
**Problem:** Any authenticated user who knows a staff `id` can update any staff member's role or section without any role check.
**Fix:** Add role check:
```js
if (!['SuperAdmin', 'MarketMaster'].includes(req.user.roleName)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
}
```

---

### 🟡 Bug 12 — `compliance.routes.js` has NO auth middleware
**File:** `src/routes/compliance.routes.js`
**Problem:** Both the `/audit` and `/dashboard` endpoints are completely unprotected — no `authMiddleware` is imported or applied.
```js
// No auth whatsoever
router.post('/audit', complianceController.triggerAudit);
router.get('/dashboard', complianceController.getComplianceDashboard);
```
**Fix:**
```js
const authMiddleware = require('../middleware/auth.middleware');
router.post('/audit', authMiddleware, complianceController.triggerAudit);
router.get('/dashboard', authMiddleware, complianceController.getComplianceDashboard);
```

---

## 2. Seed File Issues

### Seed Issue 1 — Mbarara has no Market Master
`prisma/seeds/admin.ts` creates Market Masters for only Kabale and Jinja. Mbarara market is seeded but orphaned. **Add a Mbarara Market Master.**

### Seed Issue 2 — Gulu is in geo but has no market
`prisma/seeds/geo.ts` seeds Gulu City but `markets.ts` has no `MKT-GULU` entry. Either add the market or remove the geo entry to keep the seed clean. Leaving it causes a dangling `cityMap["Gulu"]` key that will never be used.

### Seed Issue 3 — cleanup.ts is missing newer tables
`prisma/seeds/cleanup.ts` does not delete `SupportTicket`, `StockMovement`, `KycSubmission`, or `Payment` before the cascade. If any of these have FK dependencies (e.g., Payment → Vendor → Stakeholder), cleanup will fail with a foreign key constraint error.

**Add to cleanup.ts (in order):**
```ts
await prisma.supportTicket.deleteMany({});
await prisma.payment.deleteMany({});
await prisma.stockMovement.deleteMany({});
await prisma.kycSubmission.deleteMany({});
await prisma.product.deleteMany({});
await prisma.deliveryItem.deleteMany({});
await prisma.delivery.deleteMany({});
await prisma.bid.deleteMany({});
```

### Seed Issue 4 — `registry.ts` defaults to Mbarara even when no file matches
```ts
let market = marketMap["MKT-MBARARA"]; // Default fallback
```
If the Data/ directory contains files that are neither "kabale" nor "jinja" in their name, all their data goes to Mbarara silently. This is error-prone.  
**Fix:** Skip unmatched files with a warning instead of using a fallback.

### Seed Issue 5 — RentContract is created on every seed run even for existing facilities
`registry.ts` calls `prisma.rentContract.create()` unconditionally after every upsert. On re-seeding (even without cleanup), this creates duplicate rent contracts for the same facility+tenant combination because `rentContract` has no `upsert` (no unique constraint on `facilityId + tenantId`).  
**Fix:** Use `upsert` with a `where` on `contractNumber`, or skip creation if an active contract already exists.

### Seed Issue 6 — `seed.ts` passes `superAdmin.userId` to `processRegistries` but the parameter is named `adminId` internally
```ts
// seed.ts line 45
await processRegistries(prisma, dataDir, marketMap, superAdmin.userId);
// registry.ts — uses adminId for createdById on market objects
```
`superAdmin.userId` is the `User.id` of the super admin. Some Prisma relations for `createdById` reference the `Admin.id` (the admin record), not the `User.id`. Verify all `createdById` fields in the Prisma schema match what is passed here to avoid FK errors.

---

## 3. Security Gaps

| # | Location | Issue | Severity |
|---|---|---|---|
| S1 | `.env` line 22 | `JWT_SECRET=your-super-secret-jwt-key` — default placeholder key is committed | 🔴 Critical |
| S2 | `.env` line 30–32 | SMTP credentials are placeholders — email features silently fail | 🟠 High |
| S3 | `compliance.routes.js` | Both endpoints unprotected (no auth) | 🔴 Critical |
| S4 | `support.controller.js` | `creatorId` taken from body, not from `req.user` | 🔴 Critical |
| S5 | `index.js` | `trust proxy` not set — rate limiter is ineffective behind reverse proxy | 🟠 High |
| S6 | `.env` | `GEMINI_API_KEY` / `AI_API_KEY` for `ai.service.js` is not in `.env` or `.env.example` | 🟠 High |

> [!CAUTION]
> Do NOT deploy with the default `JWT_SECRET`. All tokens signed with it can be forged by anyone who reads the `.env.example` on any public fork.

---

## 4. Architecture & Code Quality Observations

> [!IMPORTANT]
> These are not cosmetic style issues — each one has a direct, measurable production consequence described below.

---

### A1 — Two different `prisma` import paths coexist
**Where:** `require('../prisma')` in e.g. `payment.controller.js` vs `require('../shared/prisma')` in `support.controller.js`, `inventory.repository.js`.

**What will go wrong:**
- If `src/prisma.js` and `src/shared/prisma.js` are **two different files**, you get **two PrismaClient instances** running simultaneously → two separate connection pools. PostgreSQL has a hard per-process connection limit. Under load, both pools fill to their max and requests start timing out with `Connection pool timeout` errors.
- If one file is accidentally deleted or refactored, imports that still point to the old path will throw `MODULE_NOT_FOUND` errors at runtime — not at startup, but only when that controller endpoint is first hit in production.
- Mocking for unit tests is impossible — you can't intercept a `prisma` call if there are two different module instances in the same test run.

**Consequence level:** 🔴 Connection exhaustion under load, silent test failures.

---

### A2 — Direct `prisma` call inside `payment.controller.js` (getRevenueHub)
**Where:** `getRevenueHub()` in `payment.controller.js` calls `prisma.payment.findMany()` directly, bypassing the service/repository layer that every other method on the same controller uses.

**What will go wrong:**
- **Data access logic is duplicated.** If a field name changes in the schema (e.g. `paymentDate` → `recordedAt`), every direct call must be found and updated manually. The service layer would abstract this into one place.
- **No pagination guard.** `findMany()` with no `take` limit fetches ALL payment records. On a Kabale market with 3 years of records this could return 50,000+ rows in one query, causing the Node.js process heap to grow to multiple GBs and potentially crash with `JavaScript heap out of memory`.
- **Untestable.** You cannot mock or stub this without mocking the entire Prisma instance. A service layer function can be mocked independently.

**Consequence level:** 🔴 Memory exhaustion in production, untestable code.

---

### A3 — Inconsistent `utils` import pattern
**Where:** `asyncHandler`, `ApiResponse`, `PaginationResponse` from `'../utils'` (barrel export) in inventory/support controllers vs `catchAsync` from `'../utils/catchAsync'` in auth controller.

**What will go wrong:**
- `asyncHandler` and `catchAsync` likely do the same thing (wrap an async route handler and forward errors to the global error handler). If they are subtly different (e.g. one re-throws, one calls `next(err)`) you get **inconsistent error handling behaviour** — some endpoints return structured JSON errors, others return Express's default HTML error page.
- A developer adding a new controller has to guess which import pattern to follow. Inevitably, a controller will mix both styles in the same file, making stack traces harder to follow.
- If the barrel `utils/index.js` is ever refactored, all controllers using the deep import (`utils/catchAsync`) will break silently (no TypeScript to catch it since files are `.js`).

**Consequence level:** 🟠 Inconsistent error responses to the frontend, subtle runtime divergence.

---

### A4 — No input validation on critical mutation endpoints
**Where:**
- `POST /api/market/staff` — no schema validates `role` enum (`GATE_COUNTER`, `STOCK_COUNTER`, etc.)
- `POST /api/inventory/movements` — no schema validates `movementType` or `quantity`
- `POST /api/support` — no schema validates `priority` or `category` enums

**What will go wrong:**
- **Invalid enum values crash Prisma.** Sending `role: "ADMIN"` or `movementType: "SIDEWAYS"` will cause Prisma to throw a `PrismaClientValidationError` with a verbose stack trace. If the global error handler is in development mode (`NODE_ENV=development`), that full stack trace is returned to the caller — leaking your schema internals and file structure.
- **Negative or zero quantities are accepted.** `POST /api/inventory/movements` with `quantity: -500` or `quantity: 0` will pass through, creating corrupted stock records. Since the summary uses arithmetic aggregation, a negative inbound movement produces a phantom stock deficit that persists forever.
- **Arbitrary strings are stored as categories/priorities.** Without enum validation, a client can set `priority: "SUPER_ULTRA_CRITICAL"`. This breaks any frontend that filters by known enum values and causes subtle bugs in reporting dashboards.

**Consequence level:** 🔴 Data corruption, internal information leakage.

---

### A5 — No `AuditLog` writes from financial & operational controllers
**Where:** `AuditLog` model exists in the Prisma schema and is cleaned up in `cleanup.ts`. No controller ever writes to it except the compliance service's internal checks.

**What will go wrong:**
- **Zero traceability on financial mutations.** When a rent payment is recorded (`POST /api/payments/rent/record`), there is no record of *who* recorded it, from *which IP*, at *what time*, with *what original values*. If a Market Master records an incorrect amount, there is no audit trail to dispute it or roll it back.
- **Tax token records are unlinked.** Gate staff can record tax payments via `POST /gate/tax` with no audit entry. If a vendor disputes a tax charge, there is no actor-level log — only the `GateOperation` record itself, which has no `changedBy`, `oldData`, or `newData` fields.
- **Regulatory non-compliance.** Government financial systems in Uganda are expected to maintain tamper-evident logs per PPDA and URA audit standards. Absence of audit logs for financial mutations is a compliance failure.

**Consequence level:** 🔴 Regulatory non-compliance, unresolvable disputes, fraud vulnerability.

---

## 5. Optimisation Suggestions

### Perf-1 — Database Indexes (Write-Performance-First Strategy)

> [!NOTE]
> Decision (2026-04-11): Write performance takes priority over read performance at this stage. Only indexes that are **strictly necessary for data integrity or FK lookups** are retained now. Read-heavy reporting indexes (full-text, composite filter indexes) are deferred to a later optimisation phase.

**Keep now — these are zero-cost write-path indexes (FK constraints require them):**
- `StockMovement.marketId` — PostgreSQL already needs this to resolve FK to `Market`. Confirm it exists in the migration.
- `RentPayment.vendorId` — FK index. Without it, every vendor query cascade-scans the payments table.
- `SupportTicket.creatorId` — FK index. Read frequency is low but FK resolution on insert requires it.

**Defer until read-load becomes measurable:**
- Composite indexes on `(status, dueDate)` for compliance dashboard
- Index on `Vendor.primaryMarketId` for Revenue Hub queries
- Full-text index on `SupportTicket.description` for search

---

### Perf-2 — Paginate `getRevenueHub` (missing `take` limit)
`getRevenueHub` calls `prisma.payment.findMany()` with no `take` or `skip`. On markets with years of records this fetches everything into memory. Add `take: parseInt(limit) || 50` and a `skip` cursor.

---

### Perf-3 — Replace deep `include` chains with `select` projections
Several controllers load the entire user-profile object graph:
```js
include: { vendor: { include: { stakeholder: { include: { user: { include: { profile: true } } } } } } }
```
Replace with `select` to return only the 2–3 fields actually needed (e.g. `firstName`, `lastName`). This reduces the number of JOINs PostgreSQL must execute per query and cuts JSON serialization cost.

---

### Perf-4 — WebSocket room-based scoping
`socket.service.js` broadcasts to all connected clients. Scope to per-market rooms (`market:${marketId}`) so a Gate Counter in Gulu doesn't receive revenue notifications from Kabale.

---

### Perf-5 — Seed Performance: Exact Batching Opportunities in `registry.ts`

The seed file processes rows one-by-one in nested loops. Here are **the exact locations** where batching applies and **why each one qualifies**:

#### Location 1 — User creation (registry.ts line 119)
```ts
// CURRENT: one INSERT per row → 500 rows = 500 round-trips
const user = await prisma.user.create({ data: { ... } });
```
**Why batch here:** User records have no cross-row FK dependencies within the same sheet. They can all be prepared in-memory and flushed with `createMany()` in a single round-trip.  
**Caveat:** `createMany` does not support nested creates (no `profile: { create: ... }`). Solution: collect user data, call `createMany` for users, then call `createMany` for profiles separately using the returned IDs.

#### Location 2 — `Stakeholder` creation (registry.ts line 140)
```ts
// CURRENT: one INSERT per vendor row
const stHolder = await prisma.stakeholder.create({ ... });
```
**Why batch here:** Stakeholders are leaf records relative to the user. Once all users are created in bulk, stakeholders can be created in one `createMany()` pass using the `userId` array from the user batch.

#### Location 3 — `MarketSection` upsert (registry.ts line 161)
```ts
// CURRENT: upsert per unique category — runs for every row even when section already exists
const section = await prisma.marketSection.upsert({ ... });
```
**Why optimise here:** Sections repeat across hundreds of rows (e.g., every produce vendor hits `"Foodstuff"` section). Pre-build a `Set` of unique categories, resolve/create all sections once before the row loop, then look them up from an in-memory map inside the loop — zero DB calls per row for sections.

#### Location 4 — `RentContract` creation (registry.ts line 198)
```ts
// CURRENT: one INSERT per row — even when contracts already exist
await prisma.rentContract.create({ data: { ... } });
```
**Why batch here:** Rent contracts are end-of-pipeline records with no children. Collect all contract objects during the row loop and flush with a single `createMany()` at the end of each sheet. This is the highest-impact change — for 500 vendors it replaces 500 sequential round-trips with 1.

**Estimated improvement:** A 500-row Excel sheet currently takes ~45–90 seconds (sequential, one DB round-trip per row at 50–150ms each). With the above batching, total seed time drops to **3–8 seconds** per file.

---

## 6. Missing `.env` Variables

The following variables are **used in code** but **absent from `.env` and `.env.example`**:

| Variable | Used In | Required |
|---|---|---|
| `GEMINI_API_KEY` | `src/services/ai.service.js` | Yes — AI summarisation fails without it |
| `UPLOADS_DIR` | `src/index.js` / file upload logic | Optional (defaults to `./uploads`) |
| `MAX_FILE_SIZE` | `express-fileupload` config | Optional |
| `SEED_DATA_DIR` | `prisma/seed.ts` hardcodes `Data/` | Should be configurable |

---

## 7. Startup & Seeding Instructions

### Prerequisites
```
Node.js >= 18  |  PostgreSQL >= 14  |  pnpm (or npm)  |  ts-node
```

### Step-by-Step (Manual)
```powershell
# 1. Install dependencies
pnpm install

# 2. Set up environment
copy .env.example .env
# Edit .env: Set DATABASE_URL, JWT_SECRET (use a real secret!), SMTP credentials, GEMINI_API_KEY

# 3. Generate Prisma Client
npx prisma generate

# 4. Apply all migrations (creates all tables)
npx prisma migrate deploy

# 5. Verify migration status
npx prisma migrate status

# 6. Place Excel registry files (for vendor import)
# Copy *.xlsx vendor registry files into:  ./Data/

# 7. Run the seed
npx prisma db seed

# 8. Start the development server
pnpm dev
# OR
npm run dev
```

> **Seeded Super Admin credentials**
> - Email: `superadmin@mmis.ug`  
> - Password: `Password@123`

> **Seeded Market Masters**
> - Kabale: `master.admin@kabalemarket.ug` / `Password@123`
> - Jinja: `master.admin@jinjamarket.ug` / `Password@123`

---

## 8. Test User Matrix

| Role | Email | Password | Notes |
|---|---|---|---|
| SuperAdmin | `superadmin@mmis.ug` | `Password@123` | Full system access |
| MarketMaster (Kabale) | `master.admin@kabalemarket.ug` | `Password@123` | Scoped to Kabale market |
| MarketMaster (Jinja) | `master.admin@jinjamarket.ug` | `Password@123` | Scoped to Jinja market |
| Market Authority (Kabale) | `authority.mkt-kabale@marketmaster.ug` | `Password@123` | Created by registry seed |
| Gate Counter / Staff | Created via `POST /api/market/staff` | As set | Market-scoped |
| Vendor | Created via vendor seed / Excel import | `Password@123` | Pending status |

---

# MarketMaster ERP — Full Codebase Review & Analysis Report
> Reviewed: 2026-04-11 | Scope: MarketMasterApi Backend (Node.js/Express/Prisma)

---

## Executive Summary

The backend is **architecturally sound** — clean layered structure (Routes → Controller → Service → Repository), standardised Prisma ORM usage, JWT + RBAC security, and a working seeding pipeline. However the review surfaced **12 actionable bugs**, **6 seed file issues**, **4 security gaps**, and a significant set of optimisation opportunities that should be addressed before production deployment.

---

## 1. Critical Bugs & Issues

### 🔴 Bug 1 — `sendPaymentReminder` is a Stub (payment.controller.js:151)
**File:** `src/controllers/payment.controller.js`  
**Line:** 151  
**Problem:** The handler always returns a hardcoded stub response — no email is actually sent.
```js
// CURRENT (broken stub)
async sendPaymentReminder(req, res) {
    res.json({ success: true, message: 'Reminder stub kept as-is for now' });
}
```
**Fix:** Wire up to `emailService.sendPaymentReminder()` which already exists in `email.service.js`.

---

### 🔴 Bug 2 — `vendorOnboarding` endpoint is a No-Op Stub (auth.controller.js:279)
**File:** `src/controllers/auth.controller.js`  
**Line:** 279–285  
**Problem:** The vendor first-login onboarding endpoint always returns 200 OK without performing any logic whatsoever.
```js
// CURRENT (No-Op)
exports.vendorOnboarding = catchAsync(async (req, res) => {
  res.status(200).json({ success: true, message: 'Vendor onboarding logic updated.' });
});
```
**Fix:** Implement the actual shop-setup delegation to `vendorOnboardingController.setupShop()` or delegate to `authService`.

---

### 🔴 Bug 3 — `createTicket` uses `creatorId` from request body (support.controller.js:34)
**File:** `src/controllers/support.controller.js`  
**Line:** 34  
**Problem:** The `creatorId` is taken directly from `req.body`, not from the authenticated `req.user`. A malicious user can create tickets attributed to any user ID.
```js
// VULNERABLE
const { subject, description, priority, category, creatorId, marketId } = req.body;
```
**Fix:**
```js
const creatorId = req.user.userId; // Always use authenticated user
```
---

### 🔴 Bug 4 — `compliance.controller.js` creates its own `PrismaClient` instance (line 3)
**File:** `src/controllers/compliance.controller.js`  
**Line:** 3  
**Problem:** `new PrismaClient()` is instantiated directly inside the controller file. This creates a second, unmanaged connection pool. Every request needlessly opens a new connection.
```js
// WRONG — never do this in controllers
const prisma = new PrismaClient();
```
**Fix:** Import the shared singleton:
```js
const prisma = require('../shared/prisma');
```

---

### 🔴 Bug 5 — `deleteStaff` hard-deletes the User record (staff.controller.js:188)
**File:** `src/controllers/staff.controller.js`  
**Line:** 188  
**Problem:** Deleting a staff member cascades to permanently delete the user. This violates data retention requirements and will break audit log foreign keys.
```js
// DANGEROUS
await tx.user.delete({ where: { id: staff.admin.userId } });
```
**Fix:** Use a soft-delete pattern — set `status: 'INACTIVE'` on the user instead:
```js
await tx.user.update({ where: { id: staff.admin.userId }, data: { status: 'INACTIVE' } });
```

---

### 🟠 Bug 6 — `authLimiter` is defined but NEVER applied to `/login` on the app level
**File:** `src/routes/auth.routes.js` / `src/middleware/rateLimit.middleware.js`  
**Problem:** `authLimiter` is exported and applied to `/login`, `/register`, etc. in `auth.routes.js`. However, the global `apiLimiter` (100 req/15min) applied in `src/index.js` takes precedence at app-level and there is no proxy trust configured. On a reverse-proxied server, `req.ip` will always be the internal proxy IP, making the limiter effectively useless for all clients.
**Fix:** Add `app.set('trust proxy', 1)` to `src/index.js` before the rate limiter is attached.

---

### 🟠 Bug 7 — `inventory.service.js` — null safety on `_sum.quantity` (line 30)
**File:** `src/services/inventory.service.js`  
**Line:** 30  
**Problem:** `item._sum.quantity` can be `null` when no records exist for that group in Prisma's `groupBy` + `_sum`. Accessing it will throw `TypeError: Cannot read properties of null`.
```js
acc[item.productName].in += item._sum.quantity; // null crash possible
```
**Fix:**
```js
acc[item.productName].in += item._sum.quantity ?? 0;
acc[item.productName].out += item._sum.quantity ?? 0;
```

---

### 🟠 Bug 8 — `geo.ts` seed cityMap key uses district name, markets.ts uses city name
**File:** `prisma/seeds/geo.ts` line 88 vs `prisma/seeds/markets.ts` line 10
**Problem:** `geo.ts` builds the `cityMap` with keys derived from district names after stripping " District":
```ts
cityMap[d.name.replace(" District", "")] = city.id;
// Keys: "Jinja", "Kabale", "Mbarara", "Gulu"
```
But `markets.ts` looks up by city name key `"Jinja"`, `"Kabale"`, `"Mbarara"` — Gulu is seeded into geo but **no market is created for Gulu**, causing the city ID to exist but go unused. The staff seed only creates Kabale and Jinja Market Masters, leaving **Mbarara Market with no Market Master**.

**Fix:** Add a Mbarara Market Master to `prisma/seeds/admin.ts` and add a Gulu market + Market Master if needed.

---

### 🟠 Bug 9 — `registry.ts` silently swallows all row-level errors (line 213)
**File:** `prisma/seeds/registry.ts`  
**Line:** 213  
**Problem:** The entire catch block is empty. If a row fails (e.g., unique constraint, malformed data), the error is swallowed silently. This makes debugging seeding failures nearly impossible.
```ts
} catch (err) {
  // Log and continue    ← comment but no actual logging
}
```
**Fix:**
```ts
} catch (err: any) {
  console.warn(`  ⚠️ Skipped row "${name}" in ${fileName}: ${err.message}`);
}
```

---

### 🟡 Bug 10 — `payment.controller.js` — `getRevenueHub` has NO auth middleware on its route
**File:** `src/routes/payment.routes.js` line 26, `src/routes/index.js` line 41  
**Problem:** `router.get('/revenue-hub', ...)` is on the payment router. The payment router applies `authMiddleware` at line 7 via `router.use(authMiddleware)`. However, the router is also mounted at `/api` (line 41 of index.js): `app.use('/api', paymentRoutes)`. This means `GET /api/revenue-hub` is a valid route. Verify the middleware chain is applied correctly — it should be since `router.use(authMiddleware)` runs before all handlers on that router instance.  
**Recommendation:** Add an explicit auth check inside the handler as a safety guard.

---

### 🟡 Bug 11 — `updateStaff` has no RBAC check (staff.controller.js:150)
**File:** `src/controllers/staff.controller.js`  
**Line:** 150  
**Problem:** Any authenticated user who knows a staff `id` can update any staff member's role or section without any role check.
**Fix:** Add role check:
```js
if (!['SuperAdmin', 'MarketMaster'].includes(req.user.roleName)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
}
```

---

### 🟡 Bug 12 — `compliance.routes.js` has NO auth middleware
**File:** `src/routes/compliance.routes.js`
**Problem:** Both the `/audit` and `/dashboard` endpoints are completely unprotected — no `authMiddleware` is imported or applied.
```js
// No auth whatsoever
router.post('/audit', complianceController.triggerAudit);
router.get('/dashboard', complianceController.getComplianceDashboard);
```
**Fix:**
```js
const authMiddleware = require('../middleware/auth.middleware');
router.post('/audit', authMiddleware, complianceController.triggerAudit);
router.get('/dashboard', authMiddleware, complianceController.getComplianceDashboard);
```

---

## 2. Seed File Issues

### Seed Issue 1 — Mbarara has no Market Master
`prisma/seeds/admin.ts` creates Market Masters for only Kabale and Jinja. Mbarara market is seeded but orphaned. **Add a Mbarara Market Master.**

### Seed Issue 2 — Gulu is in geo but has no market
`prisma/seeds/geo.ts` seeds Gulu City but `markets.ts` has no `MKT-GULU` entry. Either add the market or remove the geo entry to keep the seed clean. Leaving it causes a dangling `cityMap["Gulu"]` key that will never be used.

### Seed Issue 3 — cleanup.ts is missing newer tables
`prisma/seeds/cleanup.ts` does not delete `SupportTicket`, `StockMovement`, `KycSubmission`, or `Payment` before the cascade. If any of these have FK dependencies (e.g., Payment → Vendor → Stakeholder), cleanup will fail with a foreign key constraint error.

**Add to cleanup.ts (in order):**
```ts
await prisma.supportTicket.deleteMany({});
await prisma.payment.deleteMany({});
await prisma.stockMovement.deleteMany({});
await prisma.kycSubmission.deleteMany({});
await prisma.product.deleteMany({});
await prisma.deliveryItem.deleteMany({});
await prisma.delivery.deleteMany({});
await prisma.bid.deleteMany({});
```

### Seed Issue 4 — `registry.ts` defaults to Mbarara even when no file matches
```ts
let market = marketMap["MKT-MBARARA"]; // Default fallback
```
If the Data/ directory contains files that are neither "kabale" nor "jinja" in their name, all their data goes to Mbarara silently. This is error-prone.  
**Fix:** Skip unmatched files with a warning instead of using a fallback.

### Seed Issue 5 — RentContract is created on every seed run even for existing facilities
`registry.ts` calls `prisma.rentContract.create()` unconditionally after every upsert. On re-seeding (even without cleanup), this creates duplicate rent contracts for the same facility+tenant combination because `rentContract` has no `upsert` (no unique constraint on `facilityId + tenantId`).  
**Fix:** Use `upsert` with a `where` on `contractNumber`, or skip creation if an active contract already exists.

### Seed Issue 6 — `seed.ts` passes `superAdmin.userId` to `processRegistries` but the parameter is named `adminId` internally
```ts
// seed.ts line 45
await processRegistries(prisma, dataDir, marketMap, superAdmin.userId);
// registry.ts — uses adminId for createdById on market objects
```
`superAdmin.userId` is the `User.id` of the super admin. Some Prisma relations for `createdById` reference the `Admin.id` (the admin record), not the `User.id`. Verify all `createdById` fields in the Prisma schema match what is passed here to avoid FK errors.

---

## 3. Security Gaps

| # | Location | Issue | Severity |
|---|---|---|---|
| S1 | `.env` line 22 | `JWT_SECRET=your-super-secret-jwt-key` — default placeholder key is committed | 🔴 Critical |
| S2 | `.env` line 30–32 | SMTP credentials are placeholders — email features silently fail | 🟠 High |
| S3 | `compliance.routes.js` | Both endpoints unprotected (no auth) | 🔴 Critical |
| S4 | `support.controller.js` | `creatorId` taken from body, not from `req.user` | 🔴 Critical |
| S5 | `index.js` | `trust proxy` not set — rate limiter is ineffective behind reverse proxy | 🟠 High |
| S6 | `.env` | `GEMINI_API_KEY` / `AI_API_KEY` for `ai.service.js` is not in `.env` or `.env.example` | 🟠 High |

> [!CAUTION]
> Do NOT deploy with the default `JWT_SECRET`. All tokens signed with it can be forged by anyone who reads the `.env.example` on any public fork.

---

## 4. Architecture & Code Quality Observations

> [!IMPORTANT]
> These are not cosmetic style issues — each one has a direct, measurable production consequence described below.

---

### A1 — Two different `prisma` import paths coexist
**Where:** `require('../prisma')` in e.g. `payment.controller.js` vs `require('../shared/prisma')` in `support.controller.js`, `inventory.repository.js`.

**What will go wrong:**
- If `src/prisma.js` and `src/shared/prisma.js` are **two different files**, you get **two PrismaClient instances** running simultaneously → two separate connection pools. PostgreSQL has a hard per-process connection limit. Under load, both pools fill to their max and requests start timing out with `Connection pool timeout` errors.
- If one file is accidentally deleted or refactored, imports that still point to the old path will throw `MODULE_NOT_FOUND` errors at runtime — not at startup, but only when that controller endpoint is first hit in production.
- Mocking for unit tests is impossible — you can't intercept a `prisma` call if there are two different module instances in the same test run.

**Consequence level:** 🔴 Connection exhaustion under load, silent test failures.

---

### A2 — Direct `prisma` call inside `payment.controller.js` (getRevenueHub)
**Where:** `getRevenueHub()` in `payment.controller.js` calls `prisma.payment.findMany()` directly, bypassing the service/repository layer that every other method on the same controller uses.

**What will go wrong:**
- **Data access logic is duplicated.** If a field name changes in the schema (e.g. `paymentDate` → `recordedAt`), every direct call must be found and updated manually. The service layer would abstract this into one place.
- **No pagination guard.** `findMany()` with no `take` limit fetches ALL payment records. On a Kabale market with 3 years of records this could return 50,000+ rows in one query, causing the Node.js process heap to grow to multiple GBs and potentially crash with `JavaScript heap out of memory`.
- **Untestable.** You cannot mock or stub this without mocking the entire Prisma instance. A service layer function can be mocked independently.

**Consequence level:** 🔴 Memory exhaustion in production, untestable code.

---

### A3 — Inconsistent `utils` import pattern
**Where:** `asyncHandler`, `ApiResponse`, `PaginationResponse` from `'../utils'` (barrel export) in inventory/support controllers vs `catchAsync` from `'../utils/catchAsync'` in auth controller.

**What will go wrong:**
- `asyncHandler` and `catchAsync` likely do the same thing (wrap an async route handler and forward errors to the global error handler). If they are subtly different (e.g. one re-throws, one calls `next(err)`) you get **inconsistent error handling behaviour** — some endpoints return structured JSON errors, others return Express's default HTML error page.
- A developer adding a new controller has to guess which import pattern to follow. Inevitably, a controller will mix both styles in the same file, making stack traces harder to follow.
- If the barrel `utils/index.js` is ever refactored, all controllers using the deep import (`utils/catchAsync`) will break silently (no TypeScript to catch it since files are `.js`).

**Consequence level:** 🟠 Inconsistent error responses to the frontend, subtle runtime divergence.

---

### A4 — No input validation on critical mutation endpoints
**Where:**
- `POST /api/market/staff` — no schema validates `role` enum (`GATE_COUNTER`, `STOCK_COUNTER`, etc.)
- `POST /api/inventory/movements` — no schema validates `movementType` or `quantity`
- `POST /api/support` — no schema validates `priority` or `category` enums

**What will go wrong:**
- **Invalid enum values crash Prisma.** Sending `role: "ADMIN"` or `movementType: "SIDEWAYS"` will cause Prisma to throw a `PrismaClientValidationError` with a verbose stack trace. If the global error handler is in development mode (`NODE_ENV=development`), that full stack trace is returned to the caller — leaking your schema internals and file structure.
- **Negative or zero quantities are accepted.** `POST /api/inventory/movements` with `quantity: -500` or `quantity: 0` will pass through, creating corrupted stock records. Since the summary uses arithmetic aggregation, a negative inbound movement produces a phantom stock deficit that persists forever.
- **Arbitrary strings are stored as categories/priorities.** Without enum validation, a client can set `priority: "SUPER_ULTRA_CRITICAL"`. This breaks any frontend that filters by known enum values and causes subtle bugs in reporting dashboards.

**Consequence level:** 🔴 Data corruption, internal information leakage.

#### Implementation Plan for Validation
> [!TIP]
> **Proposed Structure**: Introduce `zod` as the central validation layer via middleware.
> 1. **Create** `src/middleware/validate.middleware.js` that accepts a Zod schema.
> 2. **Create** `src/validations/` folder. Add schemas like `inventory.validation.js` and `staff.validation.js`.
> 3. **Implement**:
>    ```js
>    // inventory.validation.js
>    const { z } = require('zod');
>    exports.movementSchema = z.object({
>      body: z.object({
>        movementType: z.enum(['IN', 'OUT']),
>        quantity: z.number().int().positive(), // Automatically blocks negatives/zeroes
>        ...
>      })
>    });
>    ```
> 4. **Apply** in routes: `router.post('/movements', validate(movementSchema), ctrl.createMovement)`.

---

### A5 — No `AuditLog` writes from financial & operational controllers
**Where:** `AuditLog` model exists in the Prisma schema and is cleaned up in `cleanup.ts`. No controller ever writes to it except the compliance service's internal checks.

**What will go wrong:**
- **Zero traceability on financial mutations.** When a rent payment is recorded (`POST /api/payments/rent/record`), there is no record of *who* recorded it, from *which IP*, at *what time*, with *what original values*. If a Market Master records an incorrect amount, there is no audit trail to dispute it or roll it back.
- **Tax token records are unlinked.** Gate staff can record tax payments via `POST /gate/tax` with no audit entry. If a vendor disputes a tax charge, there is no actor-level log — only the `GateOperation` record itself, which has no `changedBy`, `oldData`, or `newData` fields.
- **Regulatory non-compliance.** Government financial systems in Uganda are expected to maintain tamper-evident logs per PPDA and URA audit standards. Absence of audit logs for financial mutations is a compliance failure.

> [!IMPORTANT]
> **Decision (2026-04-11):** This is a **MUST**. The system cannot go to production without complete financial mutation logging. Every controller endpoint that changes a balance, creates a tax record, or updates inventory must hook into the `compliance.service` to emit an Audit Log.

**Consequence level:** 🔴 Regulatory non-compliance, unresolvable disputes, fraud vulnerability.

---

## 5. Optimisation Suggestions

### Perf-1 — Database Indexes (Write-Performance-First Strategy)

> [!NOTE]
> Decision (2026-04-11): Write performance takes priority over read performance at this stage. Only indexes that are **strictly necessary for data integrity or FK lookups** are retained now. Read-heavy reporting indexes (full-text, composite filter indexes) are deferred to a later optimisation phase.

**Keep now — these are zero-cost write-path indexes (FK constraints require them):**
- `StockMovement.marketId` — PostgreSQL already needs this to resolve FK to `Market`. Confirm it exists in the migration.
- `RentPayment.vendorId` — FK index. Without it, every vendor query cascade-scans the payments table.
- `SupportTicket.creatorId` — FK index. Read frequency is low but FK resolution on insert requires it.

**Defer until read-load becomes measurable:**
- Composite indexes on `(status, dueDate)` for compliance dashboard
- Index on `Vendor.primaryMarketId` for Revenue Hub queries
- Full-text index on `SupportTicket.description` for search

---

### Perf-2 — Paginate `getRevenueHub` (missing `take` limit)
`getRevenueHub` calls `prisma.payment.findMany()` with no `take` or `skip`. On markets with years of records this fetches everything into memory. Add `take: parseInt(limit) || 50` and a `skip` cursor.

---

### Perf-3 — Replace deep `include` chains with `select` projections
Several controllers load the entire user-profile object graph:
```js
include: { vendor: { include: { stakeholder: { include: { user: { include: { profile: true } } } } } } }
```
Replace with `select` to return only the 2–3 fields actually needed (e.g. `firstName`, `lastName`).

**Justification:**
1. **Memory Pipeline Blowout:** Deep `include` translates to massive SQL `LEFT JOIN` operations. PostgreSQL has to fetch the Cartesian product of all those joined rows, serialize them, and send them over the wire. Prisma then has to deserialize and map them back into nested objects. Memory usage scales exponentially with chain depth.
2. **Bandwidth Waste:** Returning 40 unnecessary columns (like hashed passwords, created dates of profiles, phone numbers) across 2,000 vendor query results wastes massive amounts of API egress bandwidth and slows client-side rendering.

---

### Perf-4 — WebSocket room-based scoping
`socket.service.js` broadcasts to all connected clients. Scope to per-market rooms (`market:${marketId}`) so a Gate Counter in Gulu doesn't receive revenue notifications from Kabale.

**Justification:**
1. **Network Saturation:** Every broadcast (`io.emit`) sends a payload to *every open TCP socket*. If 1,000 users are online across 5 markets, and 1 payment happens in Kabale, 1,000 WebSocket frames are sent. Only 200 users care about Kabale. Room scoping (`io.to('market:KABALE')`) cuts traffic by 80%.
2. **Security & Privacy:** If revenue notifications or compliance alerts are broadcast globally, a maliciously crafted client connected pretending to be from Jinja market could easily sniff all the incoming traffic passing through the socket about Gulu or Kabale's financial state. Messages MUST be scoped to authorized rooms.

---

### Perf-5 — Seed Performance: Exact Batching Opportunities in `registry.ts`

The seed file processes rows one-by-one in nested loops. Here are **the exact locations** where batching applies and **why each one qualifies**:

#### Location 1 — User creation (registry.ts line 119)
```ts
// CURRENT: one INSERT per row → 500 rows = 500 round-trips
const user = await prisma.user.create({ data: { ... } });
```
**Why batch here:** User records have no cross-row FK dependencies within the same sheet. They can all be prepared in-memory and flushed with `createMany()` in a single round-trip.  
**Caveat:** `createMany` does not support nested creates (no `profile: { create: ... }`). Solution: collect user data, call `createMany` for users, then call `createMany` for profiles separately using the returned IDs.

#### Location 2 — `Stakeholder` creation (registry.ts line 140)
```ts
// CURRENT: one INSERT per vendor row
const stHolder = await prisma.stakeholder.create({ ... });
```
**Why batch here:** Stakeholders are leaf records relative to the user. Once all users are created in bulk, stakeholders can be created in one `createMany()` pass using the `userId` array from the user batch.

#### Location 3 — `MarketSection` upsert (registry.ts line 161)
```ts
// CURRENT: upsert per unique category — runs for every row even when section already exists
const section = await prisma.marketSection.upsert({ ... });
```
**Why optimise here:** Sections repeat across hundreds of rows (e.g., every produce vendor hits `"Foodstuff"` section). Pre-build a `Set` of unique categories, resolve/create all sections once before the row loop, then look them up from an in-memory map inside the loop — zero DB calls per row for sections.

#### Location 4 — `RentContract` creation (registry.ts line 198)
```ts
// CURRENT: one INSERT per row — even when contracts already exist
await prisma.rentContract.create({ data: { ... } });
```
**Why batch here:** Rent contracts are end-of-pipeline records with no children. Collect all contract objects during the row loop and flush with a single `createMany()` at the end of each sheet. This is the highest-impact change — for 500 vendors it replaces 500 sequential round-trips with 1.

**Estimated improvement:** A 500-row Excel sheet currently takes ~45–90 seconds (sequential, one DB round-trip per row at 50–150ms each). With the above batching, total seed time drops to **3–8 seconds** per file.

---

## 6. Missing `.env` Variables

The following variables are **used in code** but **absent from `.env` and `.env.example`**.

| Variable | Used In | Status / Action |
|---|---|---|
| `GEMINI_API_KEY` | `src/services/ai.service.js` | **Placeholder required.** Add `GEMINI_API_KEY=your-api-key-here` to `.env.example`. |
| `UPLOADS_DIR` | `src/index.js` / file upload logic | **Must Add.** Defaulting logic will be replaced by explicit env read. |
| `MAX_FILE_SIZE` | `express-fileupload` config | **Must Add.** Explicitly configure max multipart bounds. |
| `SEED_DATA_DIR` | `prisma/seed.ts` hardcodes `Data/` | **Plan below.** Needs structural change to script. |

### Implementation Plan for `SEED_DATA_DIR`
> [!TIP]
> 1. **Add** `SEED_DATA_DIR=./Data` to `.env` and `.env.example`.
> 2. **Modify** `prisma/seed.ts` to read this path:
>    ```ts
>    const dataDir = path.resolve(process.cwd(), process.env.SEED_DATA_DIR || './Data');
>    ```
> 3. **Update** `scripts/bootstrap.ps1`. If the script creates demo files or checks for files, it should respect the directory configured in `.env`, falling back to `Data/` if not present.

---

## 7. Startup & Seeding Instructions

### Prerequisites
```
Node.js >= 18  |  PostgreSQL >= 14  |  pnpm (or npm)  |  ts-node
```

### Step-by-Step (Manual)
```powershell
# 1. Install dependencies
pnpm install

# 2. Set up environment
copy .env.example .env
# Edit .env: Set DATABASE_URL, JWT_SECRET (use a real secret!), SMTP credentials, GEMINI_API_KEY

# 3. Generate Prisma Client
npx prisma generate

# 4. Apply all migrations (creates all tables)
npx prisma migrate deploy

# 5. Verify migration status
npx prisma migrate status

# 6. Place Excel registry files (for vendor import)
# Copy *.xlsx vendor registry files into:  ./Data/

# 7. Run the seed
npx prisma db seed

# 8. Start the development server
pnpm dev
# OR
npm run dev
```

> **Seeded Super Admin credentials**
> - Email: `superadmin@mmis.ug`  
> - Password: `Password@123`

> **Seeded Market Masters**
> - Kabale: `master.admin@kabalemarket.ug` / `Password@123`
> - Jinja: `master.admin@jinjamarket.ug` / `Password@123`

---

## 8. Test User Matrix

| Role | Email | Password | Notes |
|---|---|---|---|
| SuperAdmin | `superadmin@mmis.ug` | `Password@123` | Full system access |
| MarketMaster (Kabale) | `master.admin@kabalemarket.ug` | `Password@123` | Scoped to Kabale market |
| MarketMaster (Jinja) | `master.admin@jinjamarket.ug` | `Password@123` | Scoped to Jinja market |
| Market Authority (Kabale) | `authority.mkt-kabale@marketmaster.ug` | `Password@123` | Created by registry seed |
| Gate Counter / Staff | Created via `POST /api/market/staff` | As set | Market-scoped |
| Vendor | Created via vendor seed / Excel import | `Password@123` | Pending status |

---

# MarketMaster ERP — Full Codebase Review & Analysis Report
> Reviewed & Resolved Tracker: 2026-04-11 | Scope: MarketMasterApi Backend (Node.js/Express/Prisma)

---

## Executive Summary

The backend is **architecturally sound** — clean layered structure (Routes → Controller → Service → Repository), standardised Prisma ORM usage, JWT + RBAC security, and a working seeding pipeline. However the review surfaced **12 actionable bugs**, **6 seed file issues**, **4 security gaps**, and a significant set of optimisation opportunities. This document tracks the resolution status of all identified items, including newly discovered issues from the Phase 2 review.

---

## 1. Critical Bugs & Issues

### 🔴 Bug 1 — `sendPaymentReminder` is a Stub (payment.controller.js:151)
**File:** `src/controllers/payment.controller.js`  
**Problem:** The handler always returns a hardcoded stub response — no email is actually sent.
> **Status:** 🟡 **Pending**

---

### 🔴 Bug 2 — `vendorOnboarding` endpoint is a No-Op Stub (auth.controller.js:279)
**File:** `src/controllers/auth.controller.js`  
**Problem:** The vendor first-login onboarding endpoint always returns 200 OK without performing any logic whatsoever.
> **Status:** 🟡 **Pending**

---

### 🔴 Bug 3 — `createTicket` uses `creatorId` from request body (support.controller.js:34)
**File:** `src/controllers/support.controller.js`  
**Problem:** The `creatorId` is taken directly from `req.body`, not from the authenticated `req.user`. A malicious user can create tickets attributed to any user ID.
> **Status:** 🟢 **Resolved** (code updated to use `req.user.userId`, but see Newly Found Issue 2).

---

### 🔴 Bug 4 — `compliance.controller.js` creates its own `PrismaClient` instance (line 3)
**File:** `src/controllers/compliance.controller.js`  
**Problem:** `new PrismaClient()` is instantiated directly inside the controller file. This creates a second, unmanaged connection pool. Every request needlessly opens a new connection.
> **Status:** 🟢 **Resolved** (Imports `../shared/prisma` instead).

---

### 🔴 Bug 5 — `deleteStaff` hard-deletes the User record (staff.controller.js:188)
**File:** `src/controllers/staff.controller.js`   
**Problem:** Deleting a staff member cascades to permanently delete the user. This violates data retention requirements and will break audit log foreign keys.
> **Status:** 🟢 **Resolved** (Code replaced with `status: 'INACTIVE'` soft-delete).

---

### 🟠 Bug 6 — `authLimiter` is defined but NEVER applied to `/login` on the app level
**File:** `src/routes/auth.routes.js` / `src/middleware/rateLimit.middleware.js`  
**Problem:** `authLimiter` is exported and applied to `/login`, `/register`, etc. in `auth.routes.js`. However, the global `apiLimiter` (100 req/15min) applied in `src/index.js` takes precedence at app-level and there is no proxy trust configured. On a reverse-proxied server, `req.ip` will always be the internal proxy IP, making the limiter effectively useless for all clients.
> **Status:** 🟢 **Resolved** (`app.set('trust proxy', 1)` added to `index.js`).

---

### 🟠 Bug 7 — `inventory.service.js` — null safety on `_sum.quantity` (line 30)
**File:** `src/services/inventory.service.js`  
**Problem:** `item._sum.quantity` can be `null` when no records exist for that group in Prisma's `groupBy` + `_sum`. Accessing it will throw `TypeError: Cannot read properties of null`.
> **Status:** 🟢 **Resolved** (Null coalescing operator `?? 0` added).

---

### 🟠 Bug 8 — `geo.ts` seed cityMap key uses district name, markets.ts uses city name
**File:** `prisma/seeds/geo.ts` line 88 vs `prisma/seeds/markets.ts` line 10
**Problem:** `geo.ts` builds the `cityMap` with keys derived from district names. But `markets.ts` looks up by city name Key `"Mbarara"`, leaving **Mbarara Market with no Market Master**.
> **Status:** 🟢 **Resolved** (Mbarara Market Master added to `admin.ts`).

---

### 🟠 Bug 9 — `registry.ts` silently swallows all row-level errors (line 213)
**File:** `prisma/seeds/registry.ts`  
**Problem:** The entire catch block is empty. If a row fails (e.g., unique constraint, malformed data), the error is swallowed silently. This makes debugging seeding failures nearly impossible.
> **Status:** 🟢 **Resolved** (`console.warn` log added to track skipping).

---

### 🟡 Bug 10 — `payment.controller.js` — `getRevenueHub` has NO auth middleware on its route
**File:** `src/routes/payment.routes.js`
**Problem:** The handler is mounted publicly at `GET /api/revenue-hub` unless the `router.use(authMiddleware)` catches it.
> **Status:** 🟢 **Resolved** (Endpoint has `isAdmin` checks embedded inside and the router strictly uses the auth guard).

---

### 🟡 Bug 11 — `updateStaff` has no RBAC check (staff.controller.js:150)
**File:** `src/controllers/staff.controller.js`  
**Problem:** Any authenticated user who knows a staff `id` can update any staff member's role or section without any role check.
> **Status:** 🟡 **Pending**

---

### 🟡 Bug 12 — `compliance.routes.js` has NO auth middleware
**File:** `src/routes/compliance.routes.js`
**Problem:** Both the `/audit` and `/dashboard` endpoints are completely unprotected — no `authMiddleware` is imported or applied.
> **Status:** 🟢 **Resolved** (`router.use(authMiddleware)` added).

---

## 2. Seed File Issues
> All specific sub-issues identified in the original review appear to be **Pending Review/Pending Completion** except for the Mbarara master seed mapping which was verified. The overall structural overhaul of `cleanup.ts` and `registry.ts` batching (Perf-5) awaits execution.

---

## 3. Security Gaps

| # | Location | Issue | Severity | Status |
|---|---|---|---|---|
| S1 | `.env` line 22 | `JWT_SECRET=your-super-secret-jwt-key` — default placeholder key is committed | 🔴 Critical | 🟡 Pending |
| S2 | `.env` line 30–32 | SMTP credentials are placeholders — email features silently fail | 🟠 High | 🟡 Pending |
| S3 | `compliance.routes.js` | Both endpoints unprotected (no auth) | 🔴 Critical | 🟢 Resolved |
| S4 | `support.controller.js` | `creatorId` taken from body, not from `req.user` | 🔴 Critical | 🟢 Resolved |
| S5 | `index.js` | `trust proxy` not set — rate limiter is ineffective behind reverse proxy | 🟠 High | 🟢 Resolved |
| S6 | `.env` | `GEMINI_API_KEY` / `AI_API_KEY` is not in `.env` or `.env.example` | 🟠 High | 🟡 Plan Created |

---

## 4. Architecture & Code Quality Observations

### A1 — Two different `prisma` import paths coexist
> **Status:** 🟢 **Resolved** (`src/shared/prisma.js` re-exports the canonical `src/prisma.js` singleton).

### A2 — Direct `prisma` call inside `payment.controller.js` (getRevenueHub)
> **Status:** 🟢 **Resolved** (Refactored logic into `payment.service.js` and added pagination limits).

### A3 — Inconsistent `utils` import pattern
> **Status:** 🟢 **Resolved** (`catchAsync` added to barrel export in `utils/index.js` and updated across controllers).

### A4 — No input validation on critical mutation endpoints
> **Status:** 🟡 **Pending Execution** (Implementation plan with Zod structure is written but not yet deployed).

### A5 — No `AuditLog` writes from financial & operational controllers
> **Status:** 🟡 **Pending Execution** (Marked as MUST for production compliance).

---

## 5. Optimisation Suggestions
**Perf-1 Database Indexes:** 🟡 Pending Execution
**Perf-2 Paginate `getRevenueHub`:** 🟢 Resolved
**Perf-3 Replace deep `include` chains:** 🟢 Resolved (select projections implemented in getRevenueHubPaginated).
**Perf-4 WebSocket room-based scoping:** 🟡 Pending
**Perf-5 Seed Performance Batching:** 🟡 Pending

---

## 6. Missing `.env` Variables
> **Status:** 🟡 **Pending Implementation** (Plans documented in the original review report).

---

## Phase 2: Newly Discovered Issues (Critcal Architecture & Security Review)

During a secondary review of the whole `src` layer, the following urgent issues were uncovered:

### 🔴 Newly Found Bug 1 — Widespread Prisma Connection Pool Exhaustion Epidemic
**Where:** 
- `src/services/product.service.js` (line 9)
- `src/services/notification.service.js` (line 5)
- `src/services/compliance.service.js` (line 4)
- `src/controllers/bulk.controller.js` (line 8)
- `src/controllers/dashboard.controller.js` (line 4)
- `src/controllers/document.controller.js` (line 8)
- `src/controllers/product.controller.js` (line 12)
- `src/controllers/vendor.onboarding.controller.js` (line 3)
- `src/controllers/notification.controller.js` (line 2)
- `src/controllers/admin.onboarding.controller.js` (line 2)

**Explanation & Effects:** 
The original review caught this in `compliance.controller.js`, but a deeper search reveals that `const prisma = new PrismaClient();` is instantiated in at least **10 additional files**. 
In a Node.js environment, every new `PrismaClient` spins up its own separate connection pool to the database. When concurrent users hit these endpoints, hundreds of connection pools will be created simultaneously, rapidly exceeding PostgreSQL's maximum connection limit (`max_connections`, usually ~100). The server will crash under minimal load with `Connection pool exhausted` or `Too many clients already`.
**Consequence level:** 🔴 Application crash under load, unmanageable database scaling.

### 🔴 Newly Found Bug 2 — Completely Unprotected Support Module (`support.routes.js`)
**Where:** `src/routes/support.routes.js`
**Explanation & Effects:** 
Unlike almost every other route file which uses `router.use(authMiddleware)` or assigns it per route, the support router does not import or use `authMiddleware` anywhere. 
This means endpoints like `POST /api/support` and `POST /api/support/:id/summarize` are publicly callable from the internet.
- **Malicious Attack Vector:** A public attacker can flood the database with spam support tickets.
- **Fatal Crash Risk:** Because Bug 3 ("creatorId uses req.body") was recently fixed to use `req.user.userId`, and the route is entirely unauthenticated, `req.user` will be `undefined`. Any caller hitting this endpoint will instantly crash the Node process with `TypeError: Cannot read properties of undefined (reading 'userId')`.
- **Financial/API Limit Waste:** The AI summarize endpoint is similarly unauthenticated, meaning an attacker could script a loop to hit the endpoint repeatedly, burning through Gemini API quotas entirely unchecked.
**Consequence level:** 🔴 Spontaneous sever crashes, API billing abuse, data pollution.
