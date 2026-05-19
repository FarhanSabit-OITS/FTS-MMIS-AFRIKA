# 🏛️ OITS Monorepo: Comprehensive Master Documentation

This document serves as the **Definitive Master Reference** for the OITS_POC monorepo. It consolidates recent engineering stabilization efforts, bug resolutions (Auth, Build Warnings, Codegen, Merge Conflicts), and architectural decisions into a single, cohesive guide. It represents the current state of the art for the platform's infrastructure, backend API, frontend web client, and cross-cutting concerns like identity and performance.

---

## 1. 🏗️ Core Architecture & Infrastructure

The system employs a **Centralized Monorepo** pattern managed by **Turborepo**, designed for maximal logic reuse across web, mobile, and API boundaries.

### **A. Package Breakdown**
- **`@repo/core` (The Logic Hub)**: The zero-dependency source of truth. It houses shared Zod validation schemas, business logic (e.g., deterministic tax/total calculations, USD standardization), and TypeScript interfaces. This ensures exact parity across all platforms.
- **`apps/api` (Backend)**: NestJS, TypeORM, and GraphQL handling business rules and persistence.
- **`apps/web` (Desktop UI)**: React, TanStack Router, and Material UI (MUI) v6. Consumes core and API contracts via automated GraphQL Codegen.
- **`apps/mobile` (Mobile UI)**: Expo and React Native application.

### **B. Infrastructure & Connectivity**
- **Relative Vite Proxy**: The frontend uses a relative proxy (`/graphql`) configured in `vite.config.ts`, replacing absolute `VITE_API_URL` variables. This eliminates CORS configuration overhead, prevents "path doubling" errors, and ensures identical behavior across local and deployed environments.
- **Database Isolation (CRITICAL)**: To prevent schema collisions with the Identity Provider, the application uses a dedicated `citadel_nexgen` PostgreSQL database for all business entities (Orders, Parts, Branches), strictly separating them from internal Casdoor identity tables (which live in the `casdoor` DB).

---

## 2. 🔐 Authentication, Identity & RBAC

The authentication and authorization layers rely on **Casdoor** (OAuth 2.0 / OIDC), fortified for rock-solid session stability.

### **A. Session Management & Flow**
- **Silent JWT Refresh**: To prevent users from being dropped during active work, a background `silentRefresh()` loop within `AuthContext` seamlessly renews Casdoor tokens before expiration. Axios interceptors automatically queue and retry any calls failing with 401 Unauthorized.
- **Multi-Tab Persistence (Sync Bridge)**: Tokens are primarily stored in tab-isolated `sessionStorage`. However, an opportunistic `localStorage` bridge allows newly opened tabs to seamlessly inherit active sessions without forcing a re-login.
- **Global Logout Safety**: The logout flow correctly invalidates both local storage and the Casdoor SSO session, redirecting users to force a full session termination and prevent "Auto-Login Loops" or "Back-Button" unauthorized access.
- **CasdoorAuthGuard Fixes**: API endpoints are strictly guarded, rejecting all requests missing valid authorization headers.

### **B. Capability-Based Access Control (CBAC)**
- **Granular Permissions**: The platform migrated from brittle role-name checks (e.g., `role === 'admin'`) to checking precise capabilities retrieved from Casdoor (e.g., `hasPermission('PO_EDIT')`).
- **Dynamic UI Syncing**: The `TopStripMenu` visibility, Hamburger Navigation, and module access are dynamically restricted based on these capabilities. Theme and language preferences are consistently synchronized with Casdoor user properties.

---

## 3. 📡 API & Backend Engine (NestJS + TypeORM)

The backend has been refined to eliminate critical bottlenecks and protect data consistency.

### **A. Performance Optimization (N+1 Resolution)**
- **DataLoaders**: Implemented batching logic via `DataLoader` for nested GraphQL entity resolutions (e.g., fetching Suppliers for a list of Purchase Orders). This collapses *N* separate database queries into a single `SELECT ... WHERE IN (...)` execution.
- **Join Optimization**: Used TypeORM's `.leftJoinAndSelect()` strategically for predictable, required relationships to limit unnecessary query compounding.
- **PO Search Fixes**: Enhanced TypeORM logic in `searchOrders` (`CitadelOrderService`) with proper `AND`/`OR` grouping to allow combined text filtering by Order Number, Branch, or Supplier.

### **B. Data Integrity & Transactions**
- **Atomic Mutations**: Creating complex entities like Purchase Orders (which contain both a Header and multiple Line Items) is now strictly wrapped in a `dataSource.transaction`. If a single line item insertion fails, the entire PO structure rolls back, preventing orphaned records.
- **Cascade Deletions**: Deleting operations (e.g., for Purchase Orders) are enforced via cascade or soft-delete mechanisms to maintain relational integrity.
- **Input Sanitization**: Mutation endpoint automatically strips extraneous payload fields (like `productCode` from internally-resolved items) to prevent `400 Bad Request` validation rejections from TypeORM.

---

## 4. 🖼️ Frontend Architecture & UI Standards

### **A. Routing & Forms**
- **TanStack Router**: All page navigations are 100% type-safe. Crucially, "Spinner Flicker" is avoided by leveraging **Route Loaders** to pre-fetch critical data before the view transitions.
- **Code-Splitting Patches**: Addressed `[tanstack-router]` build warnings by refactoring legacy inline module exports, guaranteeing smooth chunk compilation.
- **Form State Mastery**: Used `react-hook-form` intertwined with `useFieldArray` to construct highly complex, phase-based dynamic forms (like the PO Clone Component). Forms handle asynchronous saving states natively, blocking UI interaction during multi-stage transactional commits.

### **B. GraphQL Codegen Reliability**
- The frontend entirely relies on `@graphql-codegen/cli`. The `codegen.ts` schema sync ensures that missing enum mismatches (e.g., `MenuItemType` errors which previously broke the Strip Menu) are caught at build-time.

### **C. Design System (MUI v6) & Accessibility**
- **Tailwind Removal**: To eliminate specificity conflicts, the project standardized entirely on **Material UI v6**.
- **i18n & A11y (ADR-013)**: Internationalization relies on namespaced `react-i18next`. The UI implements dynamic icons and strictly enforces WCAG 2.2 contrast rules, especially fixing bugs where Outlined inputs or Hamburger icons disappeared in Dark Mode.
- **DataGrid Virtue**: Render performance is protected in heavy `PurchaseOrderList` tables by memoizing (`React.memo`, `useCallback`, `useMemo`) columns, filters, and rows. Search inputs are debounced, and columns conditionally hide to preserve mobile (<390px) responsiveness.

---

## 5. 🛠️ Future Refinement Roadmap

To move from the current *Stabilized* state to an *Optimized* state, upcoming engineering sprints will focus on:

1. **Database Governance**: Remove `synchronize: true` from the TypeORM production configuration in favor of strict, version-controlled `.ts` Migrations.
2. **Speed & Scale**: Apply PostgreSQL **GIN Indexes** on widely queried text fields (e.g., Parts `sku`, `model`) to sub-second search times.
3. **Data Parity**: Completely phase out all trailing `.tsx` localized validations by fully relocating constraints into the `@repo/core` Zod validation layer.
4. **Soft-Delete Uniformity**: Extend the existing `deletedAt` structure universally across all transactional entities in `citadel_nexgen` to preserve historical lineage.
