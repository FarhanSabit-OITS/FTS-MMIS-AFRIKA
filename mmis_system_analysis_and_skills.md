# MMIS-AFRIKA System Analysis, Requirements, Codebase Audit & AI Agent Skills Playbook

This document provides a highly detailed, production-grade systems engineering breakdown and analysis of the **MMIS-AFRIKA (Market Management Information System - Afrika)** repository. It covers everything from technical architectures and data relationships to persona-focused product recommendations, an Andrej Karpathy-style complete file structural walkthrough, and customized AI Agent skills engineered for high-fidelity code reviews on this codebase.

---

## 1. Local Environment Fix: Terminal SSL/TLS Handshake Error

### The Root Cause
When executing `curl --proto '=https' --tlsv1.2 -LsSf https://install.agentstack.sh | sh` on a Windows machine, the native Windows secure channel engine (**Schannel**) failed with:
`curl: (60) schannel: SNI or certificate check failed: SEC_E_WRONG_PRINCIPAL (0x80090322)`

This occurs when:
1. Curl is configured to use Windows Schannel instead of OpenSSL for TLS verification.
2. The domain `install.agentstack.sh` uses a certificate wildcard or CDN routing that does not perfectly align with the expected host configuration registered in Schannel's active cert store, or the server's SNI (Server Name Indication) response triggers a verification conflict.

### The Immediate Solutions

To bypass this check safely and execute the installation of **AgentStack**, run **one** of the following options in your Terminal:

#### Option A: Install directly via Python's package manager (RECOMMENDED)
Since you have **Python 3.14.0** and **pip 25.2** already installed and functional on your machine, you can completely bypass Curl's TLS issues by installing AgentStack natively:
```bash
pip install agentstack
```
This is the most stable, reliable way to install AgentStack in a Windows environment, ensuring standard Python toolchain compatibility.

#### Option B: Bypass Schannel Verification in Curl
If you specifically want to run the installer script via curl and shell, instruct curl to ignore the host principal check using the `-k` (or `--insecure`) flag:
```bash
curl -k --proto '=https' --tlsv1.2 -LsSf https://install.agentstack.sh | sh
```

---

## 2. Comprehensive System Analysis

### System Context
The **MMIS-AFRIKA** platform is an enterprise-grade municipal ERP (Enterprise Resource Planning) and IoT (Internet of Things) gateway designed to regulate, operate, and monetize physical retail and wholesale public markets in Africa (modeled specifically on major Ugandan municipal markets such as Nakasero, Owino, and Kabale). 

It bridges municipal administrators (Market Masters, City Revenue Collectors) and physical market merchants (Vendors, Suppliers) into a single unified ledger, combining physical space leasing (Shops, Stalls) with micro-financial pipelines and digital audit trails.

### Core Architecture
The system utilizes a modern, decoupled **Monorepo / Workspace** pattern:
```
                                 [ Web Clients ]
                               /                 \
                  (Admin/Collector App)      (Vendor App)
                               \                 /
                                [ JSON / HTTPS ]
                                       |
                         +-------------v-------------+
                         |  Express.js API Gateway  | (MarketMasterApi-dev)
                         |  (Controller-Service-Repo)|
                         +-------------+-------------+
                                       |
                                [ Prisma Client ]
                                       |
                         +-------------v-------------+
                         |     PostgreSQL Database   | (Shared Persistent Ledger)
                         +---------------------------+
                                       |
                              [ IoT Scan Devices ]
                              (Gate Token Validation)
```

1. **Backend Layer (`MarketMasterApi-dev`)**: Structured as a decoupled Express.js RESTful API using a rigid **Controller-Service-Repository** pattern. It handles transaction orchestration, cryptographic PDF invoice generation, bulk data imports, automated billing engine tasks, and direct S2S gateway integrations.
2. **Database & Mapping Layer**: Structured on PostgreSQL via Prisma ORM, utilizing high-performance relational indices to map complex nested spatial geographies (Regions -> Districts -> Cities -> Markets -> Levels -> Sections -> Aisles -> Shops/Stalls) and connect them to dynamic transaction structures.
3. **Frontend Layer (`MarketMasterERP-dev`)**: A robust single-page web client built on React, Vite, and TypeScript. It utilizes state-synchronized query boundaries (`TanStack Query`) to minimize rendering cycles and coordinate user roles natively across responsive, access-controlled workspaces.

---

## 3. The Memory Graph (Database Relationships)

The following Mermaid entity-relationship diagram maps out the database structures modeled in the core `schema.prisma` file, demonstrating how physical market assets tie directly to tenants, billing runs, and transaction histories.

```mermaid
erDiagram
    GEOLOCATION ||--o{ DISTRICT : contains
    DISTRICT ||--o{ CITY : contains
    CITY ||--o{ MARKET : hosts
    
    MARKET ||--o{ MARKET_LEVEL : contains
    MARKET_LEVEL ||--o{ MARKET_SECTION : contains
    MARKET_SECTION ||--o{ MARKET_AISLE : contains
    MARKET_AISLE ||--o{ STALL : contains
    
    MARKET ||--o{ SHOP : houses
    MARKET_LEVEL ||--o{ SHOP : houses
    MARKET_SECTION ||--o{ SHOP : houses
    
    USER ||--|| USER_PROFILE : possesses
    USER ||--o{ USER_SESSION : spawns
    USER ||--o{ USER_ROLE : holds
    USER_ROLE }o--|| ROLE : assigns
    
    STAKEHOLDER ||--|| USER : overlays
    STAKEHOLDER ||--|| VENDOR : becomes
    
    VENDOR ||--o{ SHOP : leases
    VENDOR ||--o{ PRODUCT : catalog
    
    SHOP ||--o{ RENT_CONTRACT : bounds
    RENT_CONTRACT ||--o{ RENT_INVOICE : bills
    RENT_INVOICE ||--o{ PAYMENT_ATTEMPT : processes
    PAYMENT_ATTEMPT ||--|| PAYMENT_CLAIM : validates
    
    MARKET ||--o{ GATE_ENTRY : tracks
    MARKET_GATE ||--o{ GATE_ENTRY : processes
    GATE_ENTRY ||--|| SCANNER_DEVICE : recorded_by
```

---

## 4. Requirements Specification

### Functional Requirements

#### 1. Tenant & KYC Management
* **Vendor Onboarding**: Complete self-service registration including bank accounts, phone networks, emergency contacts, and document uploads.
* **KYC Lifecycle**: Flexible document review status pipeline (Not Submitted, Pending, Under Review, Verified, Rejected, Expired) with automated administrative notification triggers.
* **Spatial Prefilling**: When onboarding, vendors must be assigned valid physical assets (`levelId`, `sectionId`, `shopId`) mapped directly to active inventory registries.

#### 2. Rental, Invoicing & Financial Operations
* **Leasing Logic**: Unified rent contracts (`RentContract`) that compute baseline rents, monthly maintenance fees, and secure security deposits relative to specific shop dimensions.
* **Automated Invoice Runs**: Batch processing engines that scan active contracts, generate unique bills, and flag late payment fees dynamically.
* **Flutterwave Gateway Integration**: End-to-end webhook processing for secure mobile money (M-Pesa, MTN, Airtel) and card payments, including custom database status triggers for failed/successful reconciliation.
* **Offline Reconciliation**: Administrative manual logging options for cash/bank slip collections, featuring double-entry checks and voucher verification fields.

#### 3. IoT Gate & Transit Controls
* **Token Access System**: Cryptographic tokens representing access passes (Gate Entry, Stock Receipt, Vehicle Pass) with life-cycle states (Pending, Active, Used, Expired, Revoked).
* **Scanner Device Registration**: Registration of physical scanners (`ScannerDevice`) bound to individual market gates (`MarketGate`) for security monitoring and real-time transit validation.

---

## 5. Feature Listing

### Backend Features (`MarketMasterApi-dev`)
* **Flexible RBAC Middleware**: Dynamic permission validator capable of checking `PermissionResource` and `PermissionAction` combinations on incoming request payloads.
* **Cryptographic PDF Renderer**: High-performance, isolated layout generator that creates detailed invoice and payment receipts.
* **Dynamic Geolocation Mapping**: Nested geographical router managing relational structures from national level to specific aisles.
* **Queue-safe Billing Pipeline**: Database transaction boundaries in `payment.service.js` preventing N+1 connection limits or double-invoicing during massive batch processing runs.
* **Webhook Signature Validator**: Cryptographic checksum matching for incoming Flutterwave callbacks to prevent request spoofing.

### Frontend Features (`MarketMasterERP-dev`)
* **Onboarding Wizard**: Step-by-step form interface dynamically loading fields based on the chosen market and shop categories.
* **Interactive Gate Terminal Dashboard**: High-speed console workspace enabling gate officers to register entries, scan passenger/vehicle QR codes, and trigger warnings.
* **Administrative Audit Suite**: Clean audit logs displaying exact action metrics (e.g. `CREATE`, `DELETE`, `VERIFY`) matched to IP addresses and browser profiles.
* **Ticket & Helpdesk Dashboard**: Interactive portal for vendors to log support requests, request repairs, and check resolution updates.
* **AI Assistance integration**: In-app chatbot assisting vendors with onboarding steps, billing calculations, and general regulations.

---

## 6. API Documentation

### Auth Module

#### `POST /api/v1/auth/register`
Creates a core User account.
* **Request Body**:
```json
{
  "email": "vendor@kampala.org",
  "password": "SecurePassword123!",
  "phone": "+256770000000"
}
```
* **Response (201 Created)**:
```json
{
  "success": true,
  "message": "User registered successfully.",
  "data": { "userId": "550e8400-e29b-41d4-a716-446655440000" }
}
```

---

### Onboarding & KYC Module

#### `POST /api/v1/onboarding/claim`
Enables pre-seeded vendors to verify identity, set password, and claim pre-configured assets.
* **Request Body**:
```json
{
  "phone": "+256770000000",
  "nationalId": "CM9001234567XX",
  "password": "NewlyEstablishedPassword99!"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Account claimed and activated successfully."
}
```

---

### Payments & Invoicing Module

#### `POST /api/v1/payments/initialize`
Triggers Flutterwave payment request for outstanding rent.
* **Request Body**:
```json
{
  "invoiceId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "amount": 250000.00,
  "currency": "UGX"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "paymentUrl": "https://checkout.flutterwave.com/v3/hosted/pay/xxxx",
    "reference": "tx-mmis-17159871"
  }
}
```

#### `POST /api/v1/payments/webhook/flutterwave`
Receives payment outcomes directly from Flutterwave.
* **Headers**: `verif-hash` (Cryptographic verification checksum)
* **Request Body**:
```json
{
  "event": "charge.completed",
  "data": {
    "tx_ref": "tx-mmis-17159871",
    "amount": 250000.00,
    "currency": "UGX",
    "status": "successful",
    "customer": { "email": "vendor@kampala.org" }
  }
}
```
* **Response (200 OK)**:
```json
{ "status": "acknowledged" }
```

---

### Gate Operations Module

#### `POST /api/v1/gates/tokens/validate`
Validates cryptographic entrance passes scanned by physical scanner devices.
* **Request Body**:
```json
{
  "tokenString": "token-gate-entry-772911b",
  "gateId": "c4d3e2b1-a2c3-4d5e-6f7a-8b9c0d1e2f3a",
  "deviceId": "scan-terminal-owino-04"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "status": "VALID",
  "message": "Gate entry authorized.",
  "data": {
    "passType": "GATE_ENTRY",
    "holderName": "Farhan Sabit",
    "vehicleReg": "UAB 123X"
  }
}
```

---

## 7. System Codebase Analysis & Status

### The Backend: `MarketMasterApi-dev`
* **Health Assessment**: **HIGH STABILITY**. The codebase utilizes clean architectural abstractions. The boundaries between controllers, services, and repositories are explicitly guarded.
* **Critical Design Patterns**:
  * **Repository Layer**: Avoids direct DB exposure inside controllers, enforcing clear schema abstraction.
  * **Prisma Singleton**: Guarded inside `src/shared/prisma.js` preventing node connection exhaustion.
* **Refactoring Opportunities**:
  * Implement strict typescript compilers across all backend endpoints (currently uses `.js` files with JS-Doc patterns, which can introduce runtime type mismatches).

### The Frontend: `MarketMasterERP-dev`
* **Health Assessment**: **EXCELLENT RESPONSIVENESS**. Features clean, atomic component splits. UI elements are beautifully designed using a Tailwind-tailored Shadcn system.
* **Critical Design Patterns**:
  * **Hooks decoupling**: Queries and mutations are centralized inside `gateway/` hooks (e.g. `useShop`, `useMarket`), leaving visual layout logic focused on design.
  * **Flexible context routing**: Uses `contexts/market-selection.tsx` to pre-seed the workspace context, avoiding global store pollution.

---

## 8. Role-Based System Recommendations

### Product Manager
> [!NOTE]
> * **Auto-run billing scheduler**: Shift invoice run controls from manual triggers to fully automated, time-based queue workers to optimize municipality collections.
> * **Mobile-money fallback gateway**: Introduce secondary integration (e.g., MTN MoMo API directly) to act as a fallback during occasional Flutterwave service disruptions, ensuring zero transaction downtime.

### Solution Architect
> [!IMPORTANT]
> * **Database connection optimization**: Integrate a query proxy (like PgBouncer) in Postgres to prevent massive request surges from hitting hard connection limits.
> * **Edge Token Cache**: Utilize Redis or a local fast store to cache active gate tokens, keeping transit check latencies under 50 milliseconds.

### Lead Developer
> [!TIP]
> * **Centralize validation schema**: Unify API validation schemas (express controllers) and client form validation (Zod in frontend React) into a shared package to ensure complete endpoint parity.
> * **Automated Migrations Verification**: Set up local pipeline hooks executing migrations against clean shadow test databases prior to merges.

### Quality Assurance (QA) Tester
> [!WARNING]
> * **Webhook Callback Mocking**: Develop integration tests mocking Flutterwave webhook endpoints with valid cryptographic header signatures to trace edge-case transaction failures.
> * **Simulated Gate Load Tests**: Write speed tests validating scanner responses when multiple gate entrance requests hit the backend simultaneously.

---

## 9. Specialized Code-Review Agent Skills Playbook

To ensure maximum security, scalability, and code quality in the MMIS-AFRIKA repository, any automated Code-Review Agent should be programmed with the following specialized skills, checklists, and guardrails:

### Skill 1: Relational Schema & Performance Auditor (Prisma focus)
**Focus & Scope**: Reviews to `schema.prisma` and related migrations.
* **Checklist**:
  - `[ ]` Ensure any added index utilizes existing composite fields (`@@index`, `@@unique`) instead of introducing single-field overhead that compromises write speed.
  - `[ ]` Validate that all new relationship boundaries are configured with appropriate cascade parameters (`onDelete: Cascade` or `Restrict`) to prevent database orphans.
  - `[ ]` Ensure enum alterations are backwards-compatible (never remove or rename active enums).

### Skill 2: Financial Integrity & Gateway Guard (Payment focus)
**Focus & Scope**: Audits to controllers, services, and webhooks in the payment flow (`payment.service.js`, `flutterwave.service.js`).
* **Checklist**:
  - `[ ]` Verify that all external payment triggers utilize database transaction boundaries (`$transaction` in Prisma) to ensure atomic state updates.
  - `[ ]` Ensure incoming webhook controllers validate cryptographic header checks (e.g., matching the Flutterwave signature token with `crypto.timingSafeEqual`).
  - `[ ]` Confirm that any price calculations utilize high-precision decimal operations (`Decimal.js` or equivalent) instead of floating-point numbers.

### Skill 3: Spatial Context & Prefill Checker (Onboarding focus)
**Focus & Scope**: Validates changes to onboarding wizards and vendor setups (`VendorShopSetup.tsx`, `vendor.onboarding.controller.js`).
* **Checklist**:
  - `[ ]` Verify that shop placement forms correctly cascade hierarchy selections (`Region` -> `District` -> `City` -> `Market` -> `Level` -> `Section` -> `Shop`).
  - `[ ]` Ensure that front-end prefill values validation accounts for incomplete legacy datasets by checking for nullable/undefined values without breaking the wizard view.
  - `[ ]` Validate that tax registration inputs follow standard TIN validation logic before submitting payloads.

---

## 10. Complete File Structure (Andrej Karpathy Style)

Below is the complete, high-fidelity ASCII mapping of the **MMIS-AFRIKA** workspace. Every directory and key functional file is annotated with clear, descriptive notes detailing exactly what it does in the system architecture.

```
MMIS-AFRIKA/                                     # Root Workspace - Uganda MMIS Platform
│
├── MarketMasterApi-dev/                         # Backend Service - Express, Prisma, Postgres
│   │
│   ├── prisma/                                  # Database ORM Configuration
│   │   ├── data/                                # Seeding Datasets & Geo Coordinates
│   │   │   ├── geography_data.json              # Uganda cities, districts, regions metadata
│   │   │   ├── kabale_vendors.json              # Seed profiles for Kabale market vendors
│   │   │   ├── nakasero_owino_data.json         # Infrastructure layouts for Nakasero/Owino
│   │   │   ├── roles.json                       # Core RBAC system permissions data
│   │   │   └── users.json                       # Default system credentials & admin seeds
│   │   │
│   │   ├── migrations/                          # Chronological SQL migrations list
│   │   │   ├── 20251204112652_init_new_schema/  # Baseline schema containing tables structure
│   │   │   ├── ...                              # Sub-migrations details
│   │   │   └── 20260429071324_update_shop_schema/# Latest adjustments to shops schemas
│   │   │
│   │   ├── seeds/                               # Modulized DB populate scripts
│   │   │   ├── 00_geography_setup.ts            # Builds spatial nodes in Postgres
│   │   │   ├── 01_roles_setup.ts                # Injects system roles and action matrices
│   │   │   ├── 02_users_setup.ts                # Populates baseline admins and credentials
│   │   │   ├── 03_nakasero_owino.ts             # Seeds Nakasero/Owino structural levels
│   │   │   └── 04_kabale_infrastructure.ts      # Sets up Kabale Market assets
│   │   │
│   │   ├── MM_DB_BK_9th_FEB_2026_v2.sql         # DB backup dump for dev restoration
│   │   ├── schema.prisma                        # Core Data Model definition file
│   │   └── seed.ts                              # Orchestrator for all sub-seeding files
│   │
│   ├── src/                                     # Source Code Directory
│   │   ├── constants/                           # Shared constants
│   │   │   ├── market.constant.js               # Operating days, categories, market types
│   │   │   └── role.constant.js                 # Role name configurations
│   │   │
│   │   ├── controllers/                         # HTTP Request Handlers
│   │   │   ├── auth.controller.js               # Signups, logins, and token refreshes
│   │   │   ├── billing.controller.js            # Triggers rent runs and invoices creations
│   │   │   ├── market.controller.js             # General CRUD actions for physical markets
│   │   │   ├── payment.controller.js            # Coordinates online and offline transactions
│   │   │   ├── gateTerminal.controller.js       # Handles vehicle entries, exits, scans
│   │   │   └── vendor.onboarding.controller.js  # Account claim logic for vendors
│   │   │
│   │   ├── errors/                              # Custom App Exceptions
│   │   │   └── app.errors.js                    # Standardizes status-based exceptions
│   │   │
│   │   ├── middleware/                          # Express Middlewares
│   │   │   ├── auth.middleware.js               # Extracts and verifies active JWTs
│   │   │   ├── errorHandler.middleware.js       # Dynamic global error wrapper
│   │   │   └── rbac.middleware.js               # Validates user actions against roles
│   │   │
│   │   ├── repositories/                        # Database Query Layer (Prisma Wrapper)
│   │   │   ├── market.repository.js             # High-speed relational queries for markets
│   │   │   ├── shop.repository.js               # Checks availability and leases status
│   │   │   └── gate-counter-staff.repository.js # Tracks staff assignments to specific gates
│   │   │
│   │   ├── routes/                              # Route Decouplers
│   │   │   ├── index.js                         # Ingress API router mapping routes
│   │   │   ├── auth.routes.js                   # Mapped auth endpoints
│   │   │   ├── payment.routes.js                # Coordinates checkout redirects and webhooks
│   │   │   └── vendor.routes.js                 # Vendor detail query paths
│   │   │
│   │   ├── services/                            # Core Business Logic Layer
│   │   │   ├── billing.service.js               # Invoicing math, totals, tax structures
│   │   │   ├── flutterwave.service.js           # External integration for payment status
│   │   │   ├── payment-receipt.service.js       # Generates details for successful payments
│   │   │   └── vendor.service.js                # Validation pipelines for vendor profiles
│   │   │
│   │   ├── shared/                              # Shared database instances
│   │   │   └── prisma.js                        # Singleton Prisma connection wrapper
│   │   │
│   │   ├── templates/                           # Document Layout Templates
│   │   │   └── email_template.hbs               # Handlebars billing and alert emails
│   │   │
│   │   ├── utils/                               # Helper Utilities
│   │   │   ├── pdf/invoice.jsx                  # React-PDF schema for invoices
│   │   │   ├── asyncHandler.util.js             # Wraps controllers to simplify try/catch
│   │   │   └── validation.js                    # Validates email, TIN, phone inputs
│   │   │
│   │   └── index.js                             # API Server bootstrapper
│   │
│   ├── package.json                             # Backend libraries, scripts, and details
│   ├── tsconfig.json                            # Backend TypeScript compiler settings
│   └── pnpm-workspace.yaml                      # Core workspace rules definition
│
├── MarketMasterERP-dev/                         # Frontend Web App - React, Vite, TS
│   │
│   ├── common/                                  # Common UI Assets
│   │   └── marketRegistry.ts                    # Global mappings for system markets
│   │
│   ├── components/                              # Atomic UI Components
│   │   ├── auth/                                # Authentication Layouts
│   │   │   └── AuthPage.tsx                     # Login/Registration entry screen
│   │   │
│   │   ├── form/                                # Reusable accessible form fields
│   │   │   ├── checkbox-field.tsx               # Simple checked toggles
│   │   │   ├── phone-field.tsx                  # Pre-configured country dial input
│   │   │   └── submit-button.tsx                # Action button displaying spinner states
│   │   │
│   │   ├── market/                              # Physical assets screens
│   │   │   ├── GateStaffModal.tsx               # Assigns staff to security gates
│   │   │   ├── MarketLevels.tsx                 # Visualizes vertical floors layout
│   │   │   └── MarketRegistry.tsx               # Core market management view
│   │   │
│   │   ├── onboarding/                          # Vendor Setup Flows
│   │   │   ├── OnboardingWizard.tsx             # Interactive step-by-step layout
│   │   │   └── KabaleAccountClaim.tsx           # Claims pre-seeded Kabale accounts
│   │   │
│   │   ├── payments/                            # Ledger Interfaces
│   │   │   ├── admin/                           # Administrative payments panels
│   │   │   │   ├── AdminOfflinePaymentsPage.tsx # Validates physical cash receipts
│   │   │   │   └── AdminRefundsPage.tsx         # Tracks refund pipeline actions
│   │   │   └── vendor/                          # Client-facing payments views
│   │   │       ├── VendorPayRentPage.tsx        # Triggers invoice checkout workflows
│   │   │       └── VendorPaymentsOverview.tsx   # Displays payments summary dashboard
│   │   │
│   │   ├── shop/                                # Space allocation components
│   │   │   ├── ShopCard.tsx                     # Visual representation of a shop
│   │   │   └── ShopsModule.tsx                  # Lists active leases and status
│   │   │
│   │   ├── ui/                                  # Underlying Shadcn design elements
│   │   │   ├── button.tsx                       # Custom tailwind action button
│   │   │   ├── card.tsx                         # Structured card design panel
│   │   │   └── select.tsx                       # Filter selection box
│   │   │
│   │   ├── AIChatbot.tsx                        # AI Assistant interactive portal
│   │   ├── GateTerminal.tsx                     # Gate Officers access controller
│   │   ├── SuppliersNetwork.tsx                 # Directory for registered suppliers
│   │   └── TicketSystem.tsx                     # Dynamic issues log portal
│   │
│   ├── contexts/                                # React Context boundaries
│   │   └── market-selection.tsx                 # Saves workspace market selection state
│   │
│   ├── gateway/                                 # API Layer (TanStack Query hooks)
│   │   ├── api.ts                               # Mapped base API endpoints
│   │   ├── auth/                                # Auth queries and state
│   │   ├── market/                              # Market and sections lists hooks
│   │   ├── shop/                                # Shops mutation pipelines
│   │   └── vendor/                              # Onboarding profile submissions
│   │
│   ├── lib/                                     # Shared libraries
│   │   └── utils.ts                             # Handles dynamic styles merges
│   │
│   ├── services/                                # Mock / testing tools
│   │   ├── api.ts                               # Axios client config with interceptors
│   │   └── mockPayments.ts                      # Simulates online checkouts locally
│   │
│   ├── types/                                   # TypeScript Definitions
│   │   ├── market/                              # Market structures, requests, responses
│   │   ├── shop/                                # Shop specifications
│   │   └── vendor/                              # Onboarding parameters
│   │
│   ├── App.tsx                                  # Core react router and workspace setup
│   ├── index.html                               # Site ingress baseline HTML file
│   ├── index.tsx                                # Binds React to DOM node
│   ├── package.json                             # Frontend dependencies and packages
│   └── vite.config.ts                           # Vite dev server configurations
│
└── FileTree.json                                # Structural metadata of the repository
```
