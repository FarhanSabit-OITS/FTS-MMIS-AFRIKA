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

Below is the current granular status of core system modules in the `dev-fts` branch.

| Module / Feature | Component(s) | Status | Notes |
| :--- | :--- | :---: | :--- |
| **Authentication & RBAC** | JWT Auth, Role mapping | ✅ Complete | Modular seeding and middleware (SuperAdmin/MarketMaster/Vendor) functioning. |
| **RBAC Nav Menu & UI** | Navigation, Layouts | 🟡 In Progress | Dynamic rendering based on assigned admin/operational roles. |
| **User Manage & CRUD** | Super Admin & Ops Panel | 🔴 Not Started | Full lifecycle management for staff and operational users. |
| **Vendor Onboarding** | Vendor profiling, Shop linking | ✅ Complete | API hardened. Integrates multi-step form and initial financial setup. |
| **Shop/Market Management**| Location hierarchy, Sections | ✅ Complete | Markets, Levels, and Sections fully linked. Collision detection active. |
| **Market & Shop CRUD** | Ops Panel | 🔴 Not Started | Administrative management of physical market entities. |
| **Payment Gateway** | Flutterwave integration | 🟡 In Progress | Sandbox implementation done. Awaiting UAT and production keys. |
| **Tax Compliance** | URA EFRIS Aggregator | 🟡 In Progress | API structures laid out; background sync queues (BullMQ) established. |
| **Vendor Rentals & Dues** | Billing, Payments | 🔴 Not Started | Invoice generation, rent/due payment by vendors. |
| **Ticketing System** | CRUD, Assign, Resolve | ✅ Complete | Migrated from mock to live API (`/api/tickets`). Frontend integrated. |
| **AI Triage** | Ticket summarization | ✅ Complete | Integrated via `ai.controller.js` with fallback logic. |
| **Background Jobs** | BullMQ + Redis | ✅ Complete | Infrastructure active for Notifications, PDF Generation, EFRIS Sync. |
| **Gate Terminal Ops** | Vendor & Supplier Verification | 🟡 In Progress | UI built out with optimized backend routes. Adding Supplier verification. |
| **Stock Counter Ops** | Supply, VAT, Token verify | 🔴 Not Started | Inventory-stock-revenue management, tax calculations at entry/exit. |
| **Supplier Hub Platform** | Ratings, Requisition, POs | 🔴 Not Started | Supplier rating, product requisition, PO delivery workflows. |
| **Operations & Utilities** | QR/Token generation | 🔴 Not Started | Security and access tokens for vendors, vehicles, and goods. |
| **Facility Management** | Vehicle tracking, Parking, CCTV | 🔴 Not Started | Real-time monitoring and space allocation inside market premises. |
| **General Utilities** | Sort, Search, Filter | 🟡 In Progress | Basic global implementation underway for data tables. |
| **System Notifications** | Alerts, Emails, In-app | 🟡 In Progress | BullMQ email workers active; in-app real-time alerts pending. |
| **Workflow Approvals** | Req-Approve Permit | 🔴 Not Started | Multi-step approval chains for onboarding, POs, and permits. |
| **Documentation** | Plans, Diagrams, Readmes | ✅ Complete | Robust documentation inside `System_Resources/` and project root. |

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
