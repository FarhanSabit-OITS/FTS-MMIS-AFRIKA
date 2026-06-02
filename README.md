# MMIS-AFRIKA: Market-Revenue Management & Information System

Welcome to the MMIS-AFRIKA project repository. This system is designed as a robust platform for managing markets, vendors, payments, operations, and ticketing for the Uganda Revenue Authority (URA), integrating with EFRIS and Flutterwave.

---

## 🚀 How to Run the Project Locally

### Prerequisites
- **Node.js**: v18+ recommended
- **PostgreSQL**: Running instance for the database
- **Redis**: Running instance (required for BullMQ background jobs: notifications, PDF generation, EFRIS integration)
- **Docker** (optional but recommended for Redis): `docker run -d -p 6379:6379 --name mmis-redis redis:alpine`

### Step 1: Clone and Install
1. Clone the repository and checkout the `dev-fts` branch:
   ```bash
   git clone <repo-url>
   cd MMIS-AFRIKA
   git checkout dev-fts
   ```
2. Install Backend Dependencies:
   ```bash
   cd MarketMasterApi-dev
   npm install
   ```
3. Install Frontend Dependencies:
   ```bash
   cd ../MarketMasterERP-dev
   npm install
   ```

### Step 2: Environment Configuration
Create a `.env` file in `MarketMasterApi-dev` based on the `.env.example` (see the section below). Update the `DATABASE_URL` with your local Postgres connection string.

### Step 3: Database Setup & Seeding
In the `MarketMasterApi-dev` directory, run:
```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```
*Note: The seeding process runs modular scripts to populate geographical data, markets, roles, and users sequentially.*

### Step 4: Run the Application
1. **Start Backend API** (Terminal 1):
   ```bash
   cd MarketMasterApi-dev
   npm run dev
   ```
   *The backend should start on `http://localhost:5000`*

2. **Start Frontend App** (Terminal 2):
   ```bash
   cd MarketMasterERP-dev
   npm run dev
   ```
   *The frontend should start on `http://localhost:5173`. The Vite config proxies API requests to `http://localhost:5000`.*

---

## 🔧 Sample Environment Configuration (`.env`)

Below is a sample configuration required for the backend (`MarketMasterApi-dev/.env`).

```env
# Application Port
PORT=5000

# Database Configuration (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/mmis_db?schema=public"

# JWT Authentication
JWT_SECRET="your_super_secret_jwt_key_here"
JWT_EXPIRES_IN="24h"

# Redis Configuration (BullMQ Jobs)
REDIS_HOST="127.0.0.1"
REDIS_PORT=6379

# SMTP Configuration (Notifications/Emails)
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_USER="your_smtp_user"
SMTP_PASS="your_smtp_password"
FROM_EMAIL="noreply@mmisafrika.com"

# Payment Gateway (Flutterwave)
FLW_PUBLIC_KEY="FLWPUBK_TEST-xxx"
FLW_SECRET_KEY="FLWSECK_TEST-xxx"
FLW_ENCRYPTION_KEY="FLWENCRYPT-xxx"

# URA EFRIS Integration
URA_API_URL="https://efris.ura.go.ug/api"
URA_TIN="your_ura_tin"
URA_DEVICE_ID="your_device_id"
```

---

## 👥 Seeded Users (RBAC Portals)

The system is pre-seeded with default users across different roles. Use these credentials to test role-based access control (RBAC) in the frontend.

| Role | Email | Password | Admin Level | Description |
| :--- | :--- | :--- | :--- | :--- |
| **SuperAdmin** | `superadmin@marketmaster.com` | `Password@123` | `SUPER_ADMIN` | Global system administrator |
| **SuperAdmin** (Legacy) | `superadmin@super.com` | `Password@123` | `SUPER_ADMIN` | Global system administrator |
| **MarketMaster** | `marketmaster.kabale@marketms.com` | `Password@123` | `MARKET_MASTER` | Admin for Kabale Market (`MKT-KBL-001`). *Onboarded ONLY via Super Admin invitation.* |
| **Supplier** | `supplier1@mmis.com` | `Password@123` | `SUPPLIER` | Default supplier assigned for operations |
| **Entry/Exit Gate Staff** | `gate1@kabale.com` | `Password@123` | `PSEUDO_MARKET_ADMIN` | Gate Terminal operational staff |
| **Stock Counter Staff** | `stock1@kabale.com` | `Password@123` | `PSEUDO_MARKET_ADMIN` | Inventory/Stock tracking operational staff |
| **Vendor (Seeded)** | `vendor1@kabale.com` | `Password@123` | `VENDOR` | Example of the 850 seeded Kabale market vendors |

*(Note: Earlier iterations of this table omitted operational roles like Suppliers and Counter Staff as they were pending complete implementation of their distinct UI portals. They are now included to reflect the full RBAC hierarchy.)*

### 🔄 User Onboarding Flows

The MMIS system differentiates between **Invitation-based** and **Registration-based** onboarding:

- **Staff / Admins (Invitation-Based):** Market Masters can only be onboarded (for now) by an invitation-based process triggered by the **Super Admin**. Operational staff (Gate Counters, Stock Counters) are similarly invited by their Market Masters.
- **Vendors & Suppliers (Registration-Based):** While there are Seeded Vendors (e.g., 850 legacy users under Kabale Market), new users join via a public registration portal.
  - **Process:** User signs up -> Receives Email Verification Link -> Awaits Approval.
  - **Vendor Approval:** Access panel requests can be approved by either the **Market Master** or the **Super Admin**.
  - **Supplier Approval:** Access panel requests require strict approval from the **Super Admin** only.
  
> [!WARNING]
> **Testing Status**: A comprehensive Smoke Test or UAT Test of the Registration-based Onboarding Flow is required for both Vendor and Supplier roles to validate the email verification and approval chains.

---

## 📊 Branch Differential: `main` vs `dev-fts`

The `dev-fts` branch incorporates extensive production-hardening over the stable `main` branch.

| File / Component Path | Status in `dev-fts` | Description of Changes |
| :--- | :---: | :--- |
| `MarketMasterApi-dev/package.json` | 🔄 Modified | Added dependencies for Redis/BullMQ and new services. |
| `MarketMasterApi-dev/prisma/schema.prisma` | 🔄 Modified | Schema updates for Ticketing, background jobs, and Vendor Onboarding. |
| `MarketMasterApi-dev/src/controllers/ticket.controller.js` | ➕ Added | Complete CRUD implementation for real-time ticketing module. |
| `MarketMasterApi-dev/src/controllers/ai.controller.js` | ➕ Added | AI-driven ticket summarization and triage logic. |
| `MarketMasterApi-dev/src/controllers/payment-ops.controller.js`| 🔄 Modified | Hardened payment processing & EFRIS integrations. |
| `MarketMasterApi-dev/src/controllers/vendor.onboarding.controller.js` | 🔄 Modified | Enhanced multi-step onboarding with financial integration. |
| `MarketMasterApi-dev/src/queues/queue.service.js` | ➕ Added | BullMQ configurations connecting to Redis for async tasks. |
| `MarketMasterApi-dev/src/queues/workers.js` | ➕ Added | Worker definitions for notifications, PDFs, and EFRIS receipts. |
| `MarketMasterApi-dev/src/routes/*.routes.js` | 🔄 Modified | Standardized middleware destructuring (`const { validate }`) to fix router crashes. |
| `MarketMasterApi-dev/src/schemas/*.schema.js` | ➕ Added | Zod validation schemas for Tickets, Vendors, and Payments. |
| `MarketMasterERP-dev/components/TicketSystem.tsx` | 🔄 Modified | Connected frontend to real backend API via `ApiService`. |
| `MarketMasterERP-dev/components/GateTerminal.tsx` | 🔄 Modified | Polished Gate terminal UI logic and validation. |
| `MarketMasterERP-dev/vite.config.ts` | 🔄 Modified | Updated API proxy target to `http://localhost:5000`. |
| `System_Resources/*.md` / `*.pdf` | ➕ Added | Extensive technical plans, architecture guides, and status reports. |

*(Key: ➕ Added, 🔄 Modified, ❌ Deleted)*

---

## 🏗️ Module-wise Features & Implementation Status

Below is the comprehensive, granular status of the 14 core system modules in the `dev-fts` branch, highlighting current progress and missing features requiring implementation.

### 1. USER MANAGEMENT & AUTH MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **JWT Auth & Authorization** | ✅ Complete | Secure login and token generation implemented. |
| **Role-Based Access Control (RBAC)** | ✅ Complete | Super Admin, Market Master, Vendor, Supplier, Pseudo Admin mapped. |
| **RBAC Navigation Menu & UI** | 🟡 In Progress | Dynamic conditional rendering based on assigned admin/operational roles. |
| **Super Admin & Ops Panels** | 🔴 Not Started | UI for user manage & CRUD operations for staff/users is missing. |
| **Vendor Onboarding (Profiling)** | ✅ Complete | Multi-step form with financial integration is live. |
| **Supplier Onboarding & Registration** | 🔴 Not Started | Public registration, KYC upload, and Admin verification missing. |
| **Staff/Admin Invitation System** | 🔴 Not Started | Link generation engine, TTL constraints, and email flow missing. |

### 2. GLOBAL SETUP & CONFIGURATION MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Location Hierarchy** | ✅ Complete | APIs and DB schema for City and Zones are complete. |
| **Market Levels & Sections** | ✅ Complete | Section and Level linked with collision detection. |
| **General System Configs** | 🔴 Not Started | Global settings panel for dynamic system variables. |

### 3. FACILITY & RESOURCE MANAGEMENT MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Market & Shop CRUD & Ops Panel** | 🔴 Not Started | Administrative management of physical market entities & stalls. |
| **Parking Management** | 🔴 Not Started | Allocation/tracking of parking spaces. |
| **CCTV/Surveillance Monitor** | 🔴 Not Started | Dashboard integration for market security feeds and hardware. |
| **Vehicle Tracking** | 🔴 Not Started | Tracking delivery and supplier vehicles within market premises. |

### 4. INVENTORY & STOCK MANAGEMENT MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Category & Product Setup** | 🟡 In Progress | Product controllers exist but lack full UI integration. |
| **Stock Counter Ops Panel** | 🔴 Not Started | Interfaces for supply processing, VAT/Tax calculation, and Token verify. |
| **Inventory-Stock-Revenue Ops** | 🔴 Not Started | Centralized dashboard for Super Admin/Ops to manage stock/revenue. |
| **Wastage/Spoilage Tracking** | 🔴 Not Started | Tracking unsellable goods and adjusting inventory. |

### 5. SUPPLIER HUB PLATFORM
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Supplier Ops Panel** | 🔴 Not Started | Dedicated portal for suppliers to manage operations. |
| **Product Requisition & PO Delivery** | 🔴 Not Started | Workflows for receiving purchase orders and managing delivery. |
| **Supplier Rating System** | 🔴 Not Started | Mechanisms to rate supplier reliability and quality. |
| **Live Stock Board** | 🔴 Not Started | Real-time visibility of supplier stock available for vendor bidding. |

### 6. VENDOR HUB PLATFORM
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Vendor Ops Panel** | 🔴 Not Started | Dedicated UI for vendors post-onboarding. |
| **Stall/Shop Management** | 🔴 Not Started | Vendor view of their allocated spaces and lease terms. |
| **Inventory Management** | 🔴 Not Started | Vendor-side tracking of their available shop stock. |
| **Product Requisition & Bidding** | 🔴 Not Started | Placing orders to suppliers and bidding on stocks. |
| **Rent/Due Payment by Vendors** | 🔴 Not Started | Interface for vendors to view and pay rent and operational dues. |

### 7. REVENUE & PAYMENT MANAGEMENT MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Payment Gateway Integration** | 🟡 In Progress | Flutterwave sandbox implemented; awaits UAT. |
| **Admin Payment/Billing Dashboard** | 🟡 In Progress | Basic APIs exist, comprehensive UI pending. |
| **Vendor Rentals & Dues Automation** | 🔴 Not Started | Automated invoicing and collection tracking. |
| **Wallet System** | 🔴 Not Started | Internal digital wallet for vendor/supplier transactions. |

### 8. GATE OPERATION MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Gate Terminal Ops** | 🟡 In Progress | Gate terminal UI exists. *Crucial:* Restricted to verifying **Suppliers** (not Vendors). |
| **QR or Token Generation** | 🔴 Not Started | Generating unique tokens/QRs for authorized entry/stock processing. |
| **Security Checks & Exit Validation** | 🔴 Not Started | Validating exit tokens for stock/tax compliance. |

### 9. FINANCIAL ACCOUNTING & REPORTING MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **URA EFRIS Aggregator Integration**| 🟡 In Progress | API and queues established; payload dispatching pending. |
| **General Ledger & Vendor Accounts** | 🔴 Not Started | Core accounting engine to track debits/credits. |
| **Daily/Monthly Revenue Reporting** | 🔴 Not Started | Automated generation of financial performance reports. |

### 10. COMMUNICATION & NOTIFICATION MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **System Notifications** | 🟡 In Progress | BullMQ workers active for email; UI notifications missing. |
| **Push Notifications & SMS** | 🔴 Not Started | SMS gateway integration for alerts. |
| **System Broadcasting** | 🔴 Not Started | Market Masters broadcasting messages to users. |

### 11. SUPPORT & TICKETING MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Ticketing System (CRUD)** | ✅ Complete | Fully implemented API and Frontend components. |
| **AI Triage & Summarization** | ✅ Complete | AI controller active for auto-categorization of tickets. |

### 12. AUDIT, COMPLIANCE & SECURITY MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Req-Approve Permit Workflows** | 🔴 Not Started | Multi-tier approval workflows for onboarding, POs, and permits. |
| **Activity Logs & Tracking** | 🔴 Not Started | Immutable logging of admin actions and sensitive transactions. |
| **KYC Verification & Tracking** | 🔴 Not Started | Admin UI to review and approve/reject uploaded KYC. |

### 13. ANALYTICS & DASHBOARD MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **KPIs, Charts & Dashboards** | 🔴 Not Started | Graphical representation of revenue, footfall, etc. |
| **Predictive Insights & Maps** | 🔴 Not Started | AI predictions and geographical heatmaps. |

### 14. SYSTEM INTEGRATION MODULE
| Feature / Functionality | Current Status | Notes |
| :--- | :---: | :--- |
| **Background Jobs (BullMQ + Redis)** | ✅ Complete | Operational for queues and heavy processing. |
| **General Utilities** | 🟡 In Progress | Sort, Search, Filter functionality across global UI tables. |
| **Hardware Integrations** | 🔴 Not Started | Connecting QR scanners, weighing scales, and CCTV. |

*(Status Key: ✅ Complete, 🟡 In Progress, 🔴 Not Started)*

---

## 🔌 API Architecture & Collection

The MMIS API backend follows a scalable, robust service-oriented architecture implemented in Node.js (Express), interacting with PostgreSQL via Prisma ORM.

- **Architecture:** 
  - **Controllers:** Modular logic for specific domains (e.g., `ai.controller.js`, `ticket.controller.js`, `vendor.onboarding.controller.js`).
  - **Routes:** Grouped by feature with standardized middleware destructuring (e.g., `router.post('/', validate(schema), rbac(roles), controller)`).
  - **Queues:** Heavy async tasks (EFRIS synchronization, Emails, PDF generation) are offloaded to BullMQ running on Redis.
  - **Validation:** Zod schemas are rigorously enforced on all incoming requests to ensure data integrity and prevent router crashes.
  
- **Postman Collection:**
  - A comprehensive Postman collection mapping all current endpoints (Auth, Markets, Tickets, AI Triage, Vendor Onboarding, Payments, Gate Terminal) is maintained alongside the project to facilitate developer onboarding and UAT. (Ensure environments are configured with sandbox keys for Flutterwave and EFRIS during testing).

