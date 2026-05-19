# MarketMaster Full-Stack Analysis, API Map & Schema Strategy

## 1. Executive Summary
- **Architecture Base**: Monolithic Express.js backend paired with a decoupled React 18 / Vite frontend leveraging `@tanstack/react-query` for state management.
- **Immediate Priorities**: Addressing critical Express middleware ordering for file uploads and migrating from `localStorage` to HttpOnly cookies to secure JWTs.
- **Data & Schema**: The database schema is highly detailed but can be optimized to prevent redundant entities. The current seeding strategy using flat files (spreadsheets) needs a structured normalization pipeline to cleanly map denormalized columns into the relational DB architecture.

---

## 2. Core Fixes & Justifications (Addressing Feedback)

### 2.1 File-Upload Middleware Justification
**The Problem**: In `src/index.js`, the `app.use(fileUpload(...))` middleware is invoked **after** `configureRouter(app)`.
**The Justification**: Express evaluates middleware sequentially (top-to-bottom). When a request hits an endpoint (e.g., `/api/vendors/bulk-upload`), it enters the router first. Because the router resolves the request *before* the request reaches the `fileUpload` middleware, the HTTP payload stream is never parsed. Consequently, `req.files` remains permanently `undefined` inside your controllers, completely breaking all file uploads (receipts, CSV imports) system-wide. Moving it *above* the router fixes this.

### 2.2 JWT Storage: Why HttpOnly Cookies instead of LocalStorage?
**The Problem**: Storing the JWT in `localStorage` makes it accessible to the `window` object. 
**The Justification**: If an attacker executes a Cross-Site Scripting (XSS) exploit on the platform (e.g., through a malicious product description or uploaded SVG), they can run `localStorage.getItem('mmis_token')` to steal the token and achieve complete account takeover. 
**The Solution**: By setting the JWT via an `HttpOnly` cookie from the backend `res.cookie('token', jwt, { httpOnly: true })`, the browser automatically attaches it for future API requests, but JavaScript is completely blocked from reading the token. This entirely eradicates XSS token-theft risks.

*(Note: The previous recommendation to sanitize `.env.example` has been removed as per the directive that the file is intended for explicit environments).*

---

## 3. Full API Documentation & System API Suggestions

### Current Core API Surface (Abstracted from `api.ts` & Routes)

| Category | Endpoint | Method | Required Payload / Params | Auth |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `/api/auth/login` | POST | `{ email, password }` | Public |
| **Auth** | `/api/auth/register` | POST | `{ email, password, profile: {} }` | Public |
| **Auth** | `/api/auth/verify-email` | POST | `{ token }` | Public |
| **Gate** | `/api/gate/entry` | POST | `{ plate, category, paymentRef }` | Validated Session |
| **Gate** | `/api/gate/scan-exit`| POST | `{ tokenCode }` | Validated Session |
| **Vendor** | `/api/vendors/:id/products`| POST | `FormData` or JSON | Vendor/Admin |
| **Vendor** | `/api/vendors/:id/products/bulk-upload` | POST | `FormData` (CSV file) | Vendor/Admin |
| **Payment**| `/api/payments/rent/record` | POST | `{ amount, paymentMethod, documentId }` | Admin/Sys |

### Suggested / Missing APIs (System Requirements)
To transform this into an enterprise system, the following APIs need to be developed:

1. **`POST /api/auth/refresh`**: A refresh token rotation endpoint. Short-lived JWTs (e.g. 15min) paired with an HttpOnly `Refresh-Token` ensures sessions don't infinitely linger if a user forgets to logout.
2. **`GET /api/public/markets`**: Fast-cache endpoint without strict DB locks to load market hierarchies for unauthenticated landing pages.
3. **`GET /api/vendors/:id/contracts`**: Dedicated endpoint to fetch historical rent logs mapped to a vendor's stall/shop. Needed for the `AdminPaymentDashboard` module to calculate arrears accurately.
4. **`POST /api/webhooks/payments`**: (If integrating MTN MoMo, Airtel, or Stripe). An idempotent webhook listener to automatically update Payment status in the DB without Admin manual recording.

---

## 4. Seeding Scripts & Flat-File Data Splitting Strategy

Currently, `prisma/seed.ts` relies on a flattened array (`FTS_ROWS`) representing data like `[name, nin, phone, category, fcNo, monthlyPay]`.

### The Column-Splitting Plan (De-normalization to Relational Mapping)
A robust seeder (or a production bulk-import script) must logically slice the flat CSV row into multiple database tables to maintain referential integrity.

| Flat File / Spreadsheet Column | Maps to DB Entity / Prisma Model | Target DB Fields & Processing Logic |
| :--- | :--- | :--- |
| **`name`** (Vendor's Name) | `User` & `UserProfile` | Split string -> `profile.firstName`, `lastName`. Generate placeholder `user.email`. |
| **`phone`**, **`nin`** | `User` & `UserProfile`| `user.phone`, `profile.primaryPhone`, `profile.nationalId`. |
| **`category`** (e.g. "Food Stuff")| `MarketSection` & `Vendor` | Drives Section assigning. Maps to `vendor.businessType` and `shop.shopType`. |
| **`fcNo`** (e.g. "A1037") | `Stall` or `Shop` | Maps directly to `stall.stallNumber`. Prefix determines if it's a `StallType.PERMANENT` or `ShopType.RETAIL`. |
| **`monthlyPay`** | `Stall` / `Shop` / `RentContract` | Maps to `stall.monthlyRate`. Must auto-generate an active `RentContract` record binding the `Vendor` to the `Stall`. |

**Implementation Strategy for Seeding**:
1. **Pre-Flight Validation**: Create a script using `csv-parse` and `zod` to validate the spreadsheet *before* attempting Prisma inserts.
2. **Idempotency**: Use `prisma.user.upsert` matching on the `phone` or generated `email` to ensure you can re-run the script safely.
3. **Hierarchy Generation**: Ensure that the `Market`, `MarketLevel`, and `MarketSection` logic runs sequentially, retaining their Prisma `id` references in a dictionary, before importing the deeply-nested `Vendor` lines.

---

## 5. Prisma Schema Validation & Optimization Suggestions

Your schema is 2,700+ lines. It is impressively exhaustive but introduces performance anti-patterns.

### Current Validated Strengths:
- **Enums**: Extensive usage of enums (`ShopType`, `MarketTokenType`) guarantees data consistency.
- **Relational Depth**: Creating an abstraction via `Stakeholder` linking `Vendor` to `User` is an excellent enterprise architectural pattern preventing the `User` table from becoming a god-object.

### Suggested Improvements (Refactoring / Consolidation Plan)

> [!TIP]
> **Consolidate Rentable Assets (Polymorphism)**
> Currently, `Shop` and `Stall` are two entirely distinct models. They share identically structured fields (`marketId`, `uniqueCode`, `categoryTags`, `monthlyRent`). 
> **Suggestion**: Combine them into a single `RentableUnit` model with an enum `UnitType` (`SHOP` | `STALL` | `KIOSK`). This cuts schema repetition by 200 lines and allows querying all "rent-generating assets" in a single query rather than orchestrating complex SQL `UNION` queries.

> [!WARNING]
> **Over-reliance on `Json` Fields**
> Fields like `notificationPreferences Json?`, `kycDocuments Json?`, and `metadata Json?` are abundant. While PostgreSQL `JSONB` is powerful, Prisma's ability to efficiently query inside JSON arrays is flawed. 
> **Suggestion**: For things like `kycDocuments`, rely on the strictly typed relational `Document` model you already have mapped, and deprecate the `Json` field.

> **Cascade Deletes on Critical Operations**
> `user User @relation(fields: [userId], references: [id], onDelete: Cascade)` exists on `UserSession`. This is fine. But ensure destructive relationships (like `Vendor` -> `Products`) DO NOT cascade delete on the DB level to protect financial auditability.

---

## User Review Required

Please review the proposed API suggestions and the **Flat-File Data Splitting Strategy**. 

If approved, the next logical step would be:
1. Moving `app.use(fileUpload(...))` fix into `index.js`.
2. Refactoring the target seeding CSV/Excel script to use the Data Splitting map (creating the User, Vendor, Stall, and RentContract logically). Do you have a secondary CSV parser file you'd like me to build or modify?
