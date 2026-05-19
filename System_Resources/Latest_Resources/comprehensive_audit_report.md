# MarketMasterApi: Comprehensive Technical Analysis & Security Audit

This report provides a deep-dive analysis of the `marketmasterapi` repository, identifying architectural patterns, security vulnerabilities, performance bottlenecks, and a phased roadmap for improvement.

## 1. Architecture Overview & Module Map

### High-Level Architecture
The application follows a **Classic Layered Architecture** using Express.js and Prisma ORM:
- **Presentation Layer**: `src/routes/` defines endpoints and applies middleware.
- **Controller Layer**: `src/controllers/` handles HTTP request/reponse logic.
- **Service Layer**: `src/services/` encapsulates business logic and database interactions via Prisma.
- **Data Layer**: `prisma/schema.prisma` and generated Prisma Client.

### Module Map
| Module | Responsibility | Key Files |
| :--- | :--- | :--- |
| **Identity & Access** | JWT Auth, RBAC, User Profiles | `auth.routes.js`, `auth.middleware.js`, `admin.middleware.js` |
| **Market Hierarchy** | Geography, Markets, Levels, Sections, Gates | `prisma/schema.prisma` (Market models) |
| **Stakeholders** | Vendors, Members, Suppliers, Customers | `prisma/schema.prisma` (Stakeholder models) |
| **Commercials** | Shops, Stalls, Rent Contracts, Payments | `payment.service.js`, `payment.controller.js` |
| **Operations** | Products, Inventory, Sales, Deliveries | `product.controller.js`, `product.service.js` |
| **Compliance** | KYC, Health Inspections, Regulations | `prisma/schema.prisma` (KycSubmission, HealthInspection) |
| **Infrastructure** | Messaging, QR, Tokens, Logging | `errorHandler.middleware.js`, `prisma/seed.ts` |

---

## 2. API Surface Documentation

### Auth & Authorization
- **Authentication**: JWT Strategy. Tokens are issued on login and validated in `auth.middleware.js`.
- **Role-Based Access Control (RBAC)**:
    - `SuperAdmin`: Global access.
    - `MarketMaster`: Scoped to a specific market.
    - `PseudoMarketAdmin`: Specific operational roles (Gate Counter, Inspector).
    - `Vendor/Member`: Limited to own resources.

### Key Endpoints (Inventory)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | User registration | No |
| **POST** | `/api/auth/login` | Login & Token issuance | No |
| **GET** | `/api/vendors/:vendorId/products` | List products for vendor | Yes (Vendor/Admin) |
| **POST** | `/api/vendors/:vendorId/products/bulk-upload` | CSV bulk import | Yes (Vendor/Admin) |
| **POST** | `/api/payments/evidence` | Upload payment receipt | Yes (Admin) |
| **GET** | `/api/markets` | List markets | Varied |

> [!NOTE]
> A full list of endpoints was extracted during research and is available in the `src/routes/` directory.

---

## 3. Prisma & Database Review

### Schema Design
- **Completeness**: The schema (2700+ lines) is exceptionally detailed, covering almost every facet of market management.
- **Relations**: Deep nested relations (Stakeholder -> Vendor -> Stall -> Product).
- **Indexing**: Good use of `@@index` on searchable fields (names, codes, status).

### Observed Patterns & Risks
- **N+1 Potential**: Some controller logic (e.g., `bulkUpload`) performs sequential database lookups for every row in an upload.
- **Transaction Safety**: Large imports use `$transaction`, which ensures atomicity but risks table locking if the dataset is large.
- **Seed Logic**: `prisma/seed.ts` contains real-world market data (Kabale Central Market), which is excellent for dev but should be kept out of production environments.

---

## 4. Security Audit (OWASP + Practical Findings)

### Critical Findings
1. **Broken Access Control (Middleware Order)**:
    - **Issue**: In `src/index.js`, `fileUpload()` middleware is registered *after* `configureRouter(app)`.
    - **Impact**: Any route handlers using `req.files` will find it `undefined` unless the router was configured to wait, which is not the case here. This likely renders bulk upload and receipt upload non-functional in current state.
2. **Hardcoded Credentials**:
    - **Issue**: `.env.example` contains a hardcoded DB password (`Elite1234%$`) and a real-looking SMTP App Password.
    - **Impact**: Increased risk of credential leakage if developers copy the example file without caution.

### Security Risk Register
| Vulnerability | OWASP Category | Severity | Description |
| :--- | :--- | :--- | :--- |
| **Middleware Misconfiguration** | A05: Security Misconfiguration | **Critical** | `fileUpload` registered late; file uploads fail. |
| **Hardcoded Secrets** | A07: Identification and Auth Failures | **High** | DB/SMTP credentials in shared files. |
| **Sequential Import Validation** | A01: Broken Access Control | **Medium** | Potential for DoS via large CSVs causing DB timeouts. |
| **Default Seed Password** | A07: Identification and Auth Failures | **High** | All seeded users share `Password@123`. |

---

## 5. Performance & Reliability Findings

- **Bulk Upload Performance**: Validating 1000 rows currently triggers 3000+ DB hits (Stall lookup + SKU check + Barcode check). This should be refactored to use batch queries.
- **Transaction Depth**: Deep Prisma `include` chains (e.g., in `getProductById`) can lead to bloated query execution times.
- **Memory Consumption**: Reading entire CSVs into strings (`fs.readFileSync`) can be improved with streaming for very large files.

---

## 6. Phased Maintainability & Refactor Plan

### Phase 1: Critical Stabilization (Short-Term)
- Fix middleware initialization order in `src/index.js`.
- Cleanup `.env.example` secrets.
- Update `seed.ts` to require a `SEED_PASSWORD` environment variable instead of a hardcoded string.

### Phase 2: Refactoring (Medium-Term)
- **Controller-to-Service migration**: Move heavy logic from `product.controller.js` (like CSV parsing/validation) to a dedicated `ImportService`.
- **Batching**: Implement `findMany` with `IN` clauses for bulk upload validation to reduce DB roundtrips.

### Phase 3: Infrastructure (Long-Term)
- **Background Jobs**: For large imports, move processing to a background worker (e.g., BullMQ) to prevent API timeouts.

---

## 7. Prioritized Action Plan

| Priority | Task | Description |
| :--- | :--- | :--- |
| **Immediate** | **Fix FileUpload Middleware** | Move `app.use(fileUpload(...))` before `configureRouter(app)`. |
| **High** | **Secrets Remediation** | Sanitize `.env.example` and enforce secret management. |
| **High** | **Optimize Bulk Import** | Refactor row validation to use batch queries. |
| **Medium** | **Controller Refactor** | Thin out `product.controller.js`. |
| **Medium** | **Audit Logging** | Ensure sensitive operations (deletions, bulk imports) are consistently logged in `AuditLog`. |
