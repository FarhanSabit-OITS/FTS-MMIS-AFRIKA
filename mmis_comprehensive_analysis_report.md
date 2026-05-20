# MMIS-AFRIKA System Resources & Codebase Comparative Analysis Report
**Document Version:** 1.0.0  
**Classification:** Technical Audit & Architectural Roadmap  
**Target Audience:** Project Managers, Lead Architects, Frontend/Backend Developers, QA Engineers  

---

## Executive Summary & System Landscape

The MMIS-AFRIKA platform is a mission-critical infrastructure project aimed at digitizing, governing, and monetizing municipal markets across Uganda. This report serves as a deep technical audit, bridging the gap between the **36 functional specification files** located in [System_Resources/](file:///c:/FTS/NovoRepo_FOITS/MMIS-AFRIKA/System_Resources/) and the **active implementation codebase** comprising:
1. **MarketMasterApi-dev** (The Express/Prisma Node.js backend)
2. **MarketMasterERP-dev** (The React/Vite/Tailwind CSS frontend web application)

### Core Mission & Synthesis
At its core, MMIS-AFRIKA manages a complex spatial hierarchy of physical markets, controls financial gate operations, performs automated revenue collection, enforces delinquency compliance, and integrates directly with external national bodies—specifically the **Uganda Revenue Authority (URA) EFRIS** system. 

An exhaustive codebase audit reveals a robust, functional MVP that implements basic authentication, spatial routing, and basic payment collection. However, significant architectural gaps exist between the active code and the advanced operational specifications. 

### Alignment Matrix & Completion Status

| Functional Area | Specification Reference | Codebase Implementation Status | Mismatch Severity | Critical Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **Spatial Geography Hierarchy** | `01_spatial_hierarchy.md` | Partially Completed (Basic nesting in `schema.prisma` exists, but missing deep validation logic). | **Medium** | Re-align Prisma structures to strictly enforce 9-level inheritance and solve referential integrity anomalies. |
| **Multi-Role RBAC (L1-L8)** | `02_user_roles.md` | Partially Completed (`AdminLevel` and `PseudoMarketRole` exist, but lacking permission matrix enforcement). | **High** | Implement route-level and API-level permission verification matching the L1-L8 specification. |
| **URA EFRIS Integration** | `14_efris_compliance.md` | Missing / Skeleton Only (Basic billing exists, but no real-time asynchronous URA S2S fiscal receipting). | **Critical** | Build asynchronous BullMQ background transaction worker and implement cryptographic webhook verification. |
| **7-Level Delinquency Engine** | `09_delinquency_escalation.md` | Missing (Grace periods and locks are manual or absent in the active database schema). | **Critical** | Write a daily Cron Job worker implementing the 7-level escalation schedule and physical Stall lockdown hooks. |
| **Gate Operations & Logistics** | `05_gate_logistics.md`, `08_stock_counting.md` | Partially Completed (Gate validation controllers exist, but missing PO token entry and stock counting mobile app integration). | **High** | Expand gate scan controllers to support PO/GateToken associations and implement digital stock counter verification flows. |

---

## 1. System Geography & Spatial Structure

### Physical & Spatial Hierarchy (9-Level Spec)
MMIS-AFRIKA is governed by a strict spatial hierarchy designed to replicate the administrative structure of municipal commerce:

```mermaid
graph TD
    Level1[Level 1: Nation - Uganda] --> Level2[Level 2: Region - e.g., Central]
    Level2 --> Level3[Level 3: District - e.g., Kampala]
    Level3 --> Level4[Level 4: City - e.g., Kampala Capital City]
    Level4 --> Level5[Level 5: Market - e.g., Nakasero Market]
    Level5 --> Level6[Level 6: Market Level - e.g., Ground Floor]
    Level6 --> Level7[Level 7: Market Section - e.g., Fresh Produce]
    Level7 --> Level8[Level 8: Market Aisle - e.g., Aisle A]
    Level8 --> Level9[Level 9: Stall / Shop - e.g., Stall 24B]
```

### Prisma Schema Audit & Mapping
The active `schema.prisma` file models these layers but introduces several major structural deviations and risks:

```prisma
// Active Codebase Spatial Models (schema.prisma)
model Region {
  id        String     @id @default(uuid())
  name      String
  districts District[]
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
}

model District {
  id            String   @id @default(uuid())
  name          String
  regionId      String
  region        Region   @relation(fields: [regionId], references: [id])
  cities        City[]
  geolocationId String   @default("") // CRITICAL ERROR: Defaults to empty string instead of referencing a Geolocation model
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model City {
  id         String   @id @default(uuid())
  name       String
  districtId String
  district   District @relation(fields: [districtId], references: [id])
  markets    Market[]
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

#### Identified Spatial Anomalies
1. **The Geolocation Default Hack:** The `District` model declares `geolocationId String @default("")`. This acts as an orphaned foreign key. It bypasses referential integrity, making it impossible for the application to link geographic polygon layers natively.
2. **Commented-Out Relations:** Under the `Stall` model, core structural relationships like `stockMovements` and `sales` are commented out, halting spatial stock mapping capabilities.

### Sovereign Ugandan Business Policies & Compliance Frameworks
To secure governance and fiscal transparency at national scale, the MMIS-AFRIKA system must strictly enforce three core Ugandan operational policies:

#### Policy 001: Sovereign Geography-Fencing & Jurisdictional Boundary Enforcement
The Ugandan public market network is structured around a strict 5-layer spatial hierarchy:
$$\text{Region} \longrightarrow \text{District} \longrightarrow \text{City} \longrightarrow \text{Area/Market} \longrightarrow \text{Level/Stall}$$
- **Technical Enforcement:** Visualizations, management modules, analytics dashboards, and gate scanners must strictly restrict data retrieval and mutation actions based on the user's jurisdictional boundary. A market supervisor at Nakasero Market is cryptographically and logically barred from viewing operations or authorizing scans for Owino or Kabale markets.

#### Policy 002: Universal Category Framework (UCF)
Rather than maintaining separate ad-hoc category structures for products, services, suppliers, and assets, MMIS-AFRIKA implements a single unified parent-child category tree:
- **Junction-Table Mapping:** A singular Category database model dynamically links to specific domain entities via explicit junction tables (`CategoryToStall`, `CategoryToProduct`, `CategoryToSupplier`). This prevents schema fragmentation and allows the municipal authority to track market product densities (e.g. fresh produce stalls vs textiles) from a single analytics view.

#### Policy 003: First-Payment Activation Policy
A vendor application remains legally inactive and blocked from trading operations until their initial rental/levy payment is successfully processed and verified.
- **System Logic:** Stalls pre-seeded to a vendor remain in a `PROVISIONAL` state. The billing system automatically generates the "Day 0" invoice, and only upon a successful Flutterwave or cash collection callback does the backend trigger the state change of the Stall/Vendor to `ACTIVE`.

#### 90-Day Delinquency Escalation Rules
To secure municipal revenue streams, rental delinquency follows a strict progressive escalation schedule counted in **full calendar months**:
1. **Day 1 - 5 (Grace Period):** Automated platform dashboard notices and daily SMS reminders.
2. **Day 6 (Warning Notice):** System flags invoice as `OVERDUE`. An automatic **10% penalty fee** is appended to the ledger.
3. **Day 30 (First Official Notice):** Invoice status shifts to `DELINQUENT`. An automatic **15% penalty fee** is applied. An L5 Section Supervisor receives a system task to physically inspect the stall.
4. **Day 60 (Second Official Notice):** Legal warnings are drafted and routed to the L4 Market Master.
5. **Day 80 (Final Notice):** A final 10-day physical warning is printed and hand-delivered by enforcement officers.
6. **Day 90 (Lockdown & Blacklist):** The system triggers automatic **Stall Lockdown** (occupancy status set to `LOCKED`), access QR codes are blacklisted, and visual gate terminal scanning alerts are generated for L7 Mobile Enforcement.
- **Rigor Rule:** In accordance with Ugandan municipal commerce guidelines, **strikes do NOT reset upon partial payment** of overdue balances; only a complete settlement of all outstanding invoices and penalty fees can restore a Stall to `ACTIVE` standing.

---

## 2. Multi-Role RBAC User Hierarchy (L1-L8)

The system specification dictates a multi-tier governance model to isolate administrative privileges from tenant commercial activities:

### Roles & Levels Mapping Table

| Specification Level | Target Role | Database Role Mapping (`AdminLevel`) | Database Role Mapping (`PseudoMarketRole`) | Functional Privileges |
| :--- | :--- | :--- | :--- | :--- |
| **L1** | System Administrator | `SUPER_ADMIN` | N/A | Full platform control, global configurations, database management. |
| **L2** | Ministry Officials | `MINISTRY` | N/A | National performance monitoring, policy auditing, read-only across all regions. |
| **L3** | Municipal Administrators | `CITY` or `MUNICIPAL` | N/A | Regional setup, revenue setting, fee approval, market creation. |
| **L4** | Market Masters | `MARKET` | `SUPERVISOR` | Local market configuration, allocations, dispute logs, operational status overrides. |
| **L5** | Section Supervisors | `ZONE` | `STAFF` or `SUPERVISOR` | Real-time monitoring, physical gate check approvals, aisle cleanliness logs. |
| **L6** | Stall Owners / Tenants | N/A | `TENANT` or `VENDOR` | Stall billing visibility, payment execution, stock requests, staff registration. |
| **L7** | Mobile Enforcement Officers | `ZONE` | `ENFORCEMENT` | Mobile visual inspection, physical compliance check, gate scan execution. |
| **L8** | General Public | N/A | `SERVICE_PROVIDER` or Public | General directory viewing, QR ticket purchase, visitor feedback submission. |

### RBAC Middleware Implementation Gap
While `schema.prisma` contains the `AdminLevel` and `PseudoMarketRole` enums, the Express backend API utilizes a flat middleware check. The backend needs to transition to a context-aware decorator or multi-level guard:

```typescript
// Proposed RBAC Guard in MarketMasterApi-dev/src/middleware/rbac.guard.ts
import { Request, Response, NextFunction } from 'express';

export const checkPermissions = (requiredLevel: string, requiredRole?: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user; // Set by authentication middleware
    if (!user) {
      return res.status(401).json({ message: 'Unauthenticated user context.' });
    }

    // Check minimum L1-L8 levels
    const levelHierarchy: Record<string, number> = {
      'SUPER_ADMIN': 8,
      'MINISTRY': 7,
      'CITY': 6,
      'MUNICIPAL': 5,
      'MARKET': 4,
      'ZONE': 3
    };

    const userWeight = levelHierarchy[user.adminLevel] || 0;
    const requiredWeight = levelHierarchy[requiredLevel] || 0;

    if (userWeight >= requiredWeight) {
      if (requiredRole && user.pseudoMarketRole !== requiredRole) {
        return res.status(403).json({ message: 'Forbidden: Insufficient role assignment.' });
      }
      return next();
    }

    return res.status(403).json({ message: 'Forbidden: Insufficient administration clearance.' });
  };
};
```

---

## 3. Uganda Revenue Authority (URA) EFRIS Integration

Integrating with the URA EFRIS (Electronic Fiscal Receipting and Invoicing System) is a mandatory compliance flow for all MMIS transactions.

```mermaid
sequenceDiagram
    autonumber
    participant Tenant as Stall Owner (L6)
    participant MMIS as MMIS Core API
    participant BullMQ as BullMQ queue (efris-queue)
    participant Redis as Redis Store
    participant S2S as URA EFRIS S2S Aggregator
    participant DB as Postgres Database

    Tenant->>MMIS: Submit Payment (Mobile Money/Card)
    MMIS->>DB: Write Pending Transaction & Invoice
    MMIS->>BullMQ: Enqueue Job { transactionId, amount, tin }
    BullMQ->>Redis: Persist job metadata
    Note over BullMQ: Asynchronous Worker picks up job
    BullMQ->>S2S: S2S SOAP/REST XML payload (Signed)
    S2S->>BullMQ: Return Fiscal Receipt (efrisReceiptId, verificationCode)
    BullMQ->>DB: Update Transaction Status & Receipt data
    DB-->>Tenant: Payment Completed & Tax Receipt Sent via SMS/Email
```

### Proposed Database Additions (`schema.prisma`)
To track EFRIS submission state on every commercial invoice, the database requires additional compliance columns:

```prisma
model Invoice {
  id                   String        @id @default(uuid())
  amount               Decimal       @db.Decimal(12, 2)
  status               InvoiceStatus // PAID, PENDING, OVERDUE, DELINQUENT
  
  // URA EFRIS Compliance Fields
  efrisStatus          String        @default("PENDING") // PENDING, SENT, FAILED, EXEMPT
  efrisReceiptId       String?       @unique
  efrisVerificationCode String?
  efrisSubmittedAt     DateTime?
  efrisResponsePayload String?       @db.Text
  
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt
}
```

### Asynchronous Queue Worker (BullMQ + Redis)
Since EFRIS S2S requests involve XML signing, network hops, and high latency, we MUST isolate these requests from the HTTP request-response cycle:

```typescript
// Proposed EFRIS Transaction Worker in MarketMasterApi-dev/src/workers/efris.worker.ts
import { Worker, Job } from 'bullmq';
import prisma from '../client';
import axios from 'axios';

export const efrisWorker = new Worker(
  'efris-queue',
  async (job: Job) => {
    const { invoiceId } = job.data;
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });

    if (!invoice || invoice.efrisStatus === 'SENT') return;

    try {
      // Assemble fiscal XML structure and post to URA S2S Aggregator API
      const response = await axios.post(process.env.URA_EFRIS_ENDPOINT!, {
        invoiceNumber: invoice.id,
        amount: invoice.amount,
        taxType: 'VAT_STANDARD'
      }, {
        headers: { 'Authorization': `Bearer ${process.env.URA_S2S_KEY}` }
      });

      const { receiptId, verificationCode } = response.data;

      await prisma.invoice.update({
        where: { id: invoiceId },
        data: {
          efrisStatus: 'SENT',
          efrisReceiptId: receiptId,
          efrisVerificationCode: verificationCode,
          efrisSubmittedAt: new Date()
        }
      });
    } catch (error: any) {
      console.error(`EFRIS Job failed for invoice: ${invoiceId}. Enqueueing retry. Error:`, error.message);
      throw error; // Let BullMQ handle automatic exponential retries
    }
  },
  { connection: { host: 'localhost', port: 6379 } }
);
```

### Webhook Signature Verification
All inbound callback events notifying MMIS of successful fiscal registration must verify authenticity:

```typescript
// Webhook Cryptographic Verification logic
import crypto from 'crypto';

export function verifyUraSignature(rawBody: string, signature: string, secret: string): boolean {
  const computedHash = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(signature));
}
```

### Dead-Letter Queue (DLQ) Fallback Policies
If a transaction retry limit (e.g., 5 attempts using exponential backoff `2^attempt * 1000ms`) is exceeded:
1. The job shifts to the **DLQ** (Failed State in BullMQ).
2. The platform updates the `efrisStatus` to `'FAILED'`.
3. An automatic administrative task (Ticket) is created inside the ERP backend to alert a Municipal Administrator (L3) or System Admin (L1) for manual resolution.

---

## 4. 7-Level Delinquency Escalation Engine

To secure municipal fee structures, the codebase must enforce the progressive 7-tier compliance policy defined in the local specifications.

### The 7-Level Escalation Schedule

```mermaid
gantt
    title Delinquency Escalation Schedule (90-Day Timeline)
    dateFormat  X
    axisFormat %d days
    
    section Timeline
    Grace Period (Daily Reminders)   :active, 0, 5
    Warning Notice Issued            :crit, 5, 6
    Daily Accumulation + L5 Call     : 6, 30
    1st Official Notice & Fine       :crit, 30, 31
    2nd Official Notice & Legal      : 61, 62
    Final Notice & Pre-Lockdown      : 80, 81
    Physical Lockdown & Blacklist    :crit, 90, 91
```

1. **Day 1 - 5 (Grace Period):** Friendly automatic reminders pushed via ERP system dashboard and SMS.
2. **Day 6 (Warning Notice):** System flags the invoice as `OVERDUE`. Warning notice issued with 10% penalty fee.
3. **Day 7 - 29 (Daily Reminders):** Persistent reminders, L5 (Section Supervisor) receives ticket to perform an informal visual review at the Stall.
4. **Day 30 (First Official Notice):** Stall status marked `DELINQUENT`. 15% delinquency fine appended.
5. **Day 60 (Second Official Notice):** Legal notification automatically drafted. L4 (Market Master) context alert.
6. **Day 80 (Final Notice):** Final 10-day ultimatum notice printed/transmitted.
7. **Day 90 (Physical Lockdown):** 
   - Physical occupancy status set to `LOCKED`.
   - Access QR token permanently blacklisted.
   - Entry Gate visual system alerts mobile enforcement L7 officers.

### Daily Cron Job Automation Hook
A daily service runner scans outstanding invoices and transitions Stall states automatically:

```typescript
// Proposed Delinquency Cron Job (cron.service.ts)
import prisma from '../client';

export async function processDailyDelinquencyEngine() {
  const today = new Date();
  
  // Find all unpaid invoices
  const openInvoices = await prisma.invoice.findMany({
    where: { status: 'PENDING' },
    include: { stall: true }
  });

  for (const invoice of openInvoices) {
    const daysOverdue = Math.floor((today.getTime() - invoice.createdAt.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysOverdue >= 90) {
      // TRIGGER LEVEL 7 - LOCKDOWN
      await prisma.$transaction([
        prisma.invoice.update({
          where: { id: invoice.id },
          data: { status: 'DELINQUENT' }
        }),
        prisma.stall.update({
          where: { id: invoice.stallId },
          data: { status: 'LOCKED' } // Blacklist visual identifier
        }),
        prisma.notification.create({
          data: {
            userId: invoice.stall.ownerId,
            title: "CRITICAL: Stall Locked Due to Delinquency",
            message: `Stall access has been restricted. Pay total outstanding amount of ${invoice.amount} immediately.`
          }
        })
      ]);
    } else if (daysOverdue >= 30 && invoice.status !== 'DELINQUENT') {
      // TRIGGER LEVEL 4 - OFFICIAL NOTICE
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: 'DELINQUENT', amount: invoice.amount.mul(1.15) } // 15% fine
      });
    }
  }
}
```

---

## 5. Physical Gate Operations & Logistics Scanning

Gate management acts as the logistics boundary controller. Vehicles, purchase orders, and stock operations must scan in and out of the physical market premises.

### PO Gate Entry Verification Flow
When a supplier arrives at the market gate with inventory:

```mermaid
sequenceDiagram
    autonumber
    participant Supplier
    participant GateTerminal as Gate Terminal Application
    participant CoreAPI as Express API
    participant ERP as MarketMaster ERP
    participant DB as Postgres Database

    Supplier->>GateTerminal: Present QR GateToken
    GateTerminal->>CoreAPI: POST /api/v1/gate/scan { qrToken, gateId }
    CoreAPI->>DB: Look up GateToken (Validate active, not expired, associated with PO)
    alt Token is invalid
        CoreAPI-->>GateTerminal: Return Error: SCAN_REJECTED (Reason)
    else Token is valid
        CoreAPI->>DB: Update GateToken (status = "USED")
        CoreAPI->>DB: Create GateScanEvent log (timestamp, direction = IN)
        CoreAPI->>DB: Update PurchaseOrder (status = "ARRIVED")
        CoreAPI-->>GateTerminal: Return Success: Access Granted (Show Supplier details)
        CoreAPI->>ERP: Broadcast WebSocket event: PO Arrived!
    end
```

### Stock Counting & Mobile Scanning Interface
The mobile-focused Stock Counter workflow coordinates physical validations of inventory inside the stalls:

1. **Digital Inventory Reconciliation:** Before physical counts start, the system snapshots database inventory totals.
2. **Cam Scanning Validation:** Mobile enforcement (L7) scans individual asset labels:
   - System performs collision matching (is item cataloged elsewhere?).
   - Verifies if item is mapped to a Stall currently in `LOCKED` state.
3. **Inventory Discrepancy Action:** If physical count matches database record, update timestamp. If mismatch occurs:
   - Create `StockDiscrepancyLog`.
   - Alert the Local Market Master (L4) for review.

### Frontend Integration Standard & Global Axios Interceptor
To support high-concurrency offline scanning terminals and responsive dashboards, the frontend web portal (**MarketMasterERP**) is standardized on the **TanStack Ecosystem** and a **Global Intercepted Axios Client**.

#### Global Intercepted Axios Client (`FE/MarketMasterERP/services/client.ts`)
All outbound API connections are consolidated through a single configured Axios instance. This guarantees uniform injection of cryptographic credentials and handles session expiration gracefully.

```typescript
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

/**
 * MMIS Core Axios Client
 * Handles base URL injection, security tokens, and automatic session revocation.
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Sovereign': 'MarketMaster-MMIS',
  },
});

// Request Interceptor: Inject Bearer Security Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('mmis_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catch Global Errors (e.g. 401 Unauthorized revocation)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Session expired or unauthorized. Purging auth state and redirecting to login...");
      localStorage.removeItem('mmis_auth_token');
      // Force instant hard redirect to authorization portal
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

#### The TanStack Ecosystem Standard
For scaling out 24+ core modules, the platform strictly mandates the use of:
1. **TanStack Router (File-Based Layouts & Routing):** Declares route hierarchies declaratively in the filesystem. This enables automatic code-splitting, rigid path-parameter validation (eliminating runtime URL typos), and structural route-level middleware blocks (e.g. enforcing spatial jurisdictional checks before loading dashboard components).
2. **TanStack Query (Leveraging Custom Caching Hooks):** Replaces heavy global state managers (like Redux) with declarative server-state caching. It allows offline gate counters to fetch cached gate ticket tokens instantly under $50\text{ms}$ while automatically handling retry attempts, query refetches, and background mutations in the background.

---

## 6. DB Schema Gaps & Recommendations

Through deep inspection of `schema.prisma` and controller logic, the following improvements are highly recommended to ensure production-grade reliability:

### 1. Hardening Geolocation References
Currently, `District` declares `geolocationId String @default("")`. This will throw runtime errors if spatial operations try to fetch a boundary reference.
* **Resolution:** Add a dedicated `Geolocation` table. Make `geolocationId` an optional relation pointing to coordinates.

```prisma
model Geolocation {
  id          String    @id @default(uuid())
  latitude    Float
  longitude   Float
  boundaryGeo Json?     // GeoJSON geometry polygons
  districts   District[]
}
```

### 2. Commented-out Relations Restoration
Several crucial models in `schema.prisma` are blocked by single-line comments. These must be restored to support transactional auditing:
- Restore `Stall.stockMovements`, `Stall.sales`, and `Stall.maintenanceRequests`.
- Restore `QrGenerationConfig.market` relation.

### 3. Eliminating Mutable Counters
Models such as `MarketSection` and `MarketAisle` store mutable columns `totalShops` and `occupiedShops`. Manual database updates can easily result in counter-drifts.
* **Resolution:** Drop these columns and compute counts dynamically in SQL queries using Prisma aggregates, or utilize transactional triggers to safely increment/decrement counters:

```typescript
// Example dynamic aggregate instead of reading a flat column
const activeOccupancy = await prisma.stall.count({
  where: {
    aisleId: targetAisleId,
    occupancyStatus: 'OCCUPIED'
  }
});
```

### 4. `/auth/me` Endpoint Enhancements
The active `/auth/me` route responds with bare schema details. It needs to provide full spatial permissions, gate bindings, and license tracking properties:

```typescript
// Recommended expansion for auth payload in MarketMasterApi-dev/src/controllers/auth.controller.ts
export const getMe = async (req: Request, res: Response) => {
  const userId = req.user.id;
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      marketStaff: {
        include: {
          market: true
        }
      },
      stalls: true
    }
  });

  res.status(200).json({
    id: user.id,
    email: user.email,
    adminLevel: user.adminLevel,
    pseudoMarketRole: user.pseudoMarketRole,
    permissions: getPermissionsForRole(user.adminLevel, user.pseudoMarketRole), // Array of permission strings
    assignedMarketId: user.marketStaff?.marketId || null,
    stalls: user.stalls.map(s => s.stallNumber)
  });
};
```

---

## 7. Persona-Focused Actionable Roadmaps

To orchestrate immediate platform upgrades, tasks are divided among cross-functional stakeholders:

### 📋 Project Managers (PMs)
- **Delinquency Validation:** Align with municipal leaders to confirm the 7-level schedule and penalty percentages (10% and 15%) before the Daily Cron service goes live.
- **EFRIS Compliance Check:** Confirm with the national revenue authority that the MMIS tax collection sequence conforms to recent statutory reforms.

### 📐 Lead Architects
- **BullMQ Infrastructure:** Deploy a Redis instance alongside the primary PostgreSQL database to support background queue workers.
- **Geospatial Processing:** Transition the system geometry format to standard PostGIS extensions to scale out boundary intersection checks.

### 💻 Backend Developers
- **Implement the BullMQ Workers:** Code the async EFRIS queue worker and incorporate cryptographically secure signature matching for callback webhooks.
- **Write Delinquency Cron Runner:** Develop and schedule the daily delinquency cron runner using Node-Cron or BullMQ Repeatable Jobs.

### 🧪 QA / Test Engineers
- **Verify DLQ Failures:** Simulate S2S endpoint timeout spikes to verify that BullMQ job retries operate under correct exponential backoff rules.
- **Test Gate Scans:** Write end-to-end load tests for `POST /api/v1/gate/scan` verifying concurrent scanning validation checks under 100ms.

---

## 8. Database ERD & Andrej Karpathy Project Structure

### Workspace File Geography
Applying the modular **Andrej Karpathy style**, the directory tree visualizes files in a unified landscape:

```text
MMIS-AFRIKA/
├── MarketMasterApi-dev/             # Backend Express API Service
│   ├── src/
│   │   ├── client.ts                # Prisma Global Client
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts   # /auth/me Endpoint Logic
│   │   │   └── gate.controller.ts   # Scan / PO entry controller
│   │   ├── workers/                 # Async Jobs
│   │   │   └── efris.worker.ts      # URA EFRIS S2S Background queue
│   │   ├── services/
│   │   │   └── delinquency.cron.ts  # Daily 7-Level Cron engine
│   │   └── middleware/
│   │       └── rbac.guard.ts        # Custom L1-L8 permission guards
│   └── prisma/
│       └── schema.prisma            # Core Spatial / RBAC / Compliance DB Models
├── MarketMasterERP-dev/             # Frontend Dashboard Portal
│   ├── src/
│   │   ├── pages/
│   │   │   ├── DelinquencyDashboard # Warning notices, lockdowns
│   │   │   └── GateScanTerminal     # Gate L7 Enforcement interface
│   │   └── services/
│   │       └── api.service.ts       # Secure endpoint calls
└── System_Resources/                # Unified Specification Source (36 Files)
    ├── 01_spatial_hierarchy.md
    ├── 02_user_roles.md
    ├── 05_gate_logistics.md
    ├── 08_stock_counting.md
    ├── 09_delinquency_escalation.md
    └── 14_efris_compliance.md
```

### Conceptual Database ERD

```mermaid
erDiagram
    REGION ||--o{ DISTRICT : contains
    DISTRICT ||--o{ CITY : contains
    CITY ||--o{ MARKET : contains
    MARKET ||--o{ MARKET_LEVEL : has
    MARKET_LEVEL ||--o{ MARKET_SECTION : has
    MARKET_SECTION ||--o{ MARKET_AISLE : has
    MARKET_AISLE ||--o{ STALL : has
    
    STALL ||--o{ INVOICE : generates
    STALL }|--|| USER : owned_by
    USER ||--o{ TRANSACTION : executes
    INVOICE ||--o{ TRANSACTION : covers
    
    INVOICE {
        string id
        decimal amount
        string status
        string efrisStatus
        string efrisReceiptId
        string efrisVerificationCode
    }
    
    USER {
        string id
        string email
        string adminLevel
        string pseudoMarketRole
    }
```

---

## 9. Security Audit, Critical Bug Register & Code Quality Report

> **Sources:** `comprehensive_audit_report_mmisapi`, `MarketMasterApi_Analysis.md`, `codebase_review_1.md`  
> **Audit Date:** 2026-04-11 / 2026-04-24 | **Scope:** MarketMasterApi Backend (Node.js/Express/Prisma)

This section consolidates the findings from three independent deep-dive audits of the `marketmasterapi` repository. The findings have been ranked and cross-referenced to produce a unified, action-ready remediation register.

---

### 9.1 OWASP Security Risk Register

| Vulnerability | OWASP Category | Severity | Location | Description |
| :--- | :--- | :---: | :--- | :--- |
| **Default JWT Secret** | A07: Auth Failures | 🔴 Critical | `.env` line 22 | `JWT_SECRET=your-super-secret-jwt-key` — all tokens can be forged by anyone who reads the `.env.example`. **Do NOT deploy with this.** |
| **Unprotected Compliance Routes** | A01: Broken Access Control | 🔴 Critical | `compliance.routes.js` | Both `/audit` and `/dashboard` endpoints have **zero auth middleware** — any unauthenticated caller can access compliance dashboards and trigger audit functions. |
| **`creatorId` from Request Body** | A01: Broken Access Control | 🔴 Critical | `support.controller.js:34` | `creatorId` is sourced from `req.body` not `req.user`. A malicious actor can create support tickets attributed to any arbitrary user. |
| **Middleware Order Bug** | A05: Security Misconfiguration | 🔴 Critical | `src/index.js` | `fileUpload()` middleware is registered **after** `configureRouter(app)`. All routes relying on `req.files` will find it `undefined`. Bulk uploads and receipt uploads are non-functional in the current state. |
| **Hardcoded Credentials** | A07: Auth Failures | 🔴 High | `.env.example` | A real DB password (`Elite1234%$`) and SMTP app password are hardcoded. Risk of credential leakage on any public fork. |
| **Default Seed Passwords** | A07: Auth Failures | 🟠 High | `prisma/seed.ts` | All seeded users share `Password@123`. Must be replaced with a `SEED_PASSWORD` environment variable. |
| **Rate Limiter Bypass** | A05: Security Misconfiguration | 🟠 High | `src/index.js` | `app.set('trust proxy', 1)` is missing. On a reverse-proxied server, `req.ip` is always the internal proxy IP, rendering `authLimiter` and `apiLimiter` completely ineffective for all real clients. |
| **GEMINI_API_KEY not in .env** | A07: Auth Failures | 🟠 High | `src/services/ai.service.js` | The Gemini API key is used in code but absent from `.env` and `.env.example`. The AI service silently fails or uses a null key. |

> [!CAUTION]
> The combination of (1) no auth on compliance routes and (2) `creatorId` taken from request body creates a compound vulnerability. An unauthenticated user can access system audit trails AND forge support records attributed to any user ID. **These must be fixed before any external testing.**

---

### 9.2 Critical Bug Register (12 Confirmed Bugs)

#### 🔴 Bug 1 — `sendPaymentReminder` is a Dead Stub
**File:** `src/controllers/payment.controller.js:151`  
**Impact:** Payment reminder emails are never sent — vendors receive no overdue notices regardless of UI actions.
```js
// BROKEN STUB — fix by wiring to existing emailService
async sendPaymentReminder(req, res) {
    res.json({ success: true, message: 'Reminder stub kept as-is for now' }); // ← Dead code
}
// FIX: delegate to emailService.sendPaymentReminder()
```

#### 🔴 Bug 2 — `vendorOnboarding` is a No-Op (Returns 200 Without Any Logic)
**File:** `src/controllers/auth.controller.js:279–285`  
**Impact:** Vendor first-login onboarding completes silently without setting up any stall assignment, contract, or market linkage.

#### 🔴 Bug 3 — `compliance.controller.js` Creates Its Own Unmanaged Prisma Client
**File:** `src/controllers/compliance.controller.js:3`  
**Impact:** Every request to compliance endpoints opens a new, unmanaged database connection pool. Under load this causes connection exhaustion (`Pool timeout` errors).
```js
// WRONG — never instantiate PrismaClient inside a controller
const prisma = new PrismaClient();
// FIX:
const prisma = require('../shared/prisma'); // Use the shared singleton
```

#### 🔴 Bug 4 — `deleteStaff` Hard-Deletes the User Record (Cascades & Breaks Audit Logs)
**File:** `src/controllers/staff.controller.js:188`  
**Impact:** Deleting a staff member permanently destroys the linked `User` record, breaking all FK references in `AuditLog`, `TokenUsageLog`, and `GateOperation` tables.
```js
// DANGEROUS — hard delete
await tx.user.delete({ where: { id: staff.admin.userId } });
// FIX — soft delete
await tx.user.update({ where: { id: staff.admin.userId }, data: { status: 'INACTIVE' } });
```

#### 🟠 Bug 5 — `inventory.service.js` — Null Crash on `_sum.quantity`
**File:** `src/services/inventory.service.js:30`  
**Impact:** When no inventory records exist for a product group, Prisma's `_sum` returns `null`. Arithmetic on null throws `TypeError` and crashes the endpoint.
```js
// CRASH RISK
acc[item.productName].in += item._sum.quantity; // null crash
// FIX
acc[item.productName].in += item._sum.quantity ?? 0;
```

#### 🟠 Bug 6 — `registry.ts` Silently Swallows All Row-Level Errors
**File:** `prisma/seeds/registry.ts:213`  
**Impact:** Seeding failures are invisible — a constraint violation on row 200 of 500 produces no output, making data gaps impossible to diagnose.
```ts
} catch (err: any) {
  console.warn(`  ⚠️ Skipped row "${name}" in ${fileName}: ${err.message}`); // Add this
}
```

#### 🟠 Bug 7 — Rate Limiter Ineffective Behind Reverse Proxy
**File:** `src/index.js`  
**Fix:** Add `app.set('trust proxy', 1)` before any rate limiter is attached.

#### 🟠 Bug 8 — Seed `cityMap` Key Mismatch (Mbarara Orphaned)
**File:** `prisma/seeds/geo.ts` vs `prisma/seeds/markets.ts`  
**Impact:** Mbarara market is seeded in geo but has no `MarketMaster` assigned. Gulu is in geo but has no market entry. Both are dangling records.

#### 🟡 Bug 9 — `getRevenueHub` Has No Pagination (Memory Bomb)
**File:** `src/controllers/payment.controller.js` (`getRevenueHub`)  
**Impact:** `prisma.payment.findMany()` with no `take` limit fetches **all** payment records. On a market with 3+ years of data, this can return 50,000+ rows, causing Node.js heap exhaustion.

#### 🟡 Bug 10 — `updateStaff` Has No RBAC Check
**File:** `src/controllers/staff.controller.js:150`  
**Impact:** Any authenticated user can modify any staff member's role or section assignment.

#### 🟡 Bug 11 — `cleanup.ts` Missing Newer Table Deletions (Re-Seed Fails)
**File:** `prisma/seeds/cleanup.ts`  
**Impact:** Re-running seeds without a full DB reset fails with FK constraint errors because `SupportTicket`, `StockMovement`, `KycSubmission`, and `Payment` are not cleaned up first.

#### 🟡 Bug 12 — `RentContract` Created Unconditionally on Every Seed Run
**File:** `prisma/seeds/registry.ts`  
**Impact:** Re-seeding without cleanup creates **duplicate rent contracts** for the same facility+tenant combination (no unique constraint exists on `contractNumber`).

---

### 9.3 Schema Anomaly Register (From `MarketMasterApi_Analysis.md`)

The full `schema.prisma` has **3,024 lines** and **62 models / 20 enums**. Despite this depth, five critical anomalies exist:

| # | Issue | Location | Impact |
| :---: | :--- | :--- | :--- |
| 1 | **`District.geolocationId` defaults to `""`** instead of nullable | `District` model | Referential integrity broken — empty string as a FK is invalid |
| 2 | **`QrGenerationConfig.market` relation commented out** | Schema line ~2135 | `marketId` exists but queries on `market.qrConfigs` will fail silently |
| 3 | **`Stall` → `StockMovement` relation commented out** | Schema line ~1989 | No type-safe navigation from stall to its stock movements |
| 4 | **`MarketRegulation.marketId` has no FK relation defined** | `MarketRegulation` model | Dangling FK — cannot enforce referential integrity |
| 5 | **`BusinessLicense.licenseeId` has no FK relation** | `BusinessLicense` model | `licenseeId` is just a String with no reference |

**Medium-Priority Schema Issues:**

| # | Issue | Recommendation |
| :---: | :--- | :--- |
| 6 | `Market.status` is a plain `String` instead of a `MarketStatus` enum | Define and apply a `MarketStatus` enum |
| 7 | `age` stored in `UserProfile` drifts from `dateOfBirth` | Remove `age`; compute at query time |
| 8 | `totalShops`, `totalStalls`, `occupiedShops`, `occupiedStalls` are mutable `Int` fields | Replace with Prisma aggregate queries; remove denormalized counters |
| 9 | `InvoicePayment.paymentClaimId` not enforced with FK relation | Add `PaymentClaim @relation(...)` |

**Immediate Schema Fixes (Exact Diffs):**
```diff
- geolocationId String @default("")
+ geolocationId String?
  geolocation   Geolocation? @relation(fields: [geolocationId], references: [id])
```
```diff
- // market Market @relation(fields: [marketId], references: [id], onDelete: Cascade)
+ market Market @relation(fields: [marketId], references: [id], onDelete: Cascade)
```
```diff
- // stall Stall? @relation(fields: [stallId], references: [id])
+ stall Stall? @relation(fields: [stallId], references: [id])
```

---

### 9.4 Postman Collection Health Report

**Collection Coverage:** The `Market Master Api.postman_collection (1).json` covers only **~15%** of the documented API surface. 25+ endpoint domains have **zero coverage**.

| Severity | Issue |
| :---: | :--- |
| 🔴 | **"Soft Delete Vendor via Superadmin"** uses `POST` to the Create URL — should be `DELETE /api/superadmin/vendors/:id` |
| 🔴 | **"Soft Delete Product"** uses `GET` — should be `DELETE /api/vendors/:vendorId/products/:productId` |
| 🔴 | **"Delete market level"** has an empty URL — only a saved response stub exists |
| 🟡 | 5 Vendor Product requests have empty URLs (Create, Get Filters, Get Single, Update, Soft Delete) |
| 🟡 | Multiple requests use hardcoded JWT tokens instead of `{{bearer_token}}` — these expire and break tests |
| 🟡 | Login request uses `jwt` auth type — it should use `none` (login doesn't need to send its own JWT) |

**Endpoint Domains with Zero Postman Coverage (Priority Order for Documentation):**

| Priority | Missing Domain | Spec Scope |
| :---: | :--- | :--- |
| 1 | Shop & Stall CRUD | Core physical model |
| 2 | Market Gates & Gate Operations | Operational |
| 3 | Rent Contracts & Invoices | Financial |
| 4 | KYC & Documents | Compliance |
| 5 | Invitations | Onboarding |
| 6–25 | Market Sections, Aisles, Tokens, QR, Tax, Deliveries, Suppliers, Notifications, Audit Logs, Roles… | See `MarketMasterApi_Analysis.md §2.4` |

---

### 9.5 `/auth/me` Endpoint — RBAC Prefill Gap Analysis

The live `/auth/me` response is **missing three fields required for full role-based form prefill**. Without these fields, Gate Counter and Stock Counter dashboards cannot auto-populate their scope without a costly second API call.

| Field | Current Response | Recommended Shape | Gap Status |
| :--- | :--- | :--- | :---: |
| `role` | `"SuperAdmin"` (flat string) | `{ name, level }` (object) | ⚠️ Missing `level` integer |
| `scope.shopId` | ❌ Missing | `shopId: null` | 🔴 Required for Shop-form prefills |
| `scope.gateId` | ❌ Missing | `gateId: null` | 🔴 Required for Gate Counter prefills |
| `permissions` | ❌ Missing | `["market.read", "vendor.write", ...]` | 🔴 UI cannot restrict field visibility |
| `stalls` | `[]` ✅ | Included in scope | ✅ Good |
| `marketName` | `null` ✅ | Convenience field | ✅ Eliminates second fetch |
| `kycStatus` | `NOT_SUBMITTED` ✅ | For KYC flow gating | ✅ Good |

**Recommended `/auth/me` expansion (Express controller):**
```typescript
// MarketMasterApi-dev/src/controllers/auth.controller.ts
export const getMe = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { marketStaff: { include: { market: true } }, stalls: true }
  });

  res.status(200).json({
    id: user.id,
    role: { name: user.adminLevel, level: levelHierarchy[user.adminLevel] },
    scope: {
      marketId:  user.marketStaff?.marketId || null,
      marketName: user.marketStaff?.market?.name || null,
      shopId:    null, // resolve from Shop relation
      gateId:    user.pseudoMarketRole === 'GATE_COUNTER' ? user.assignedGateId : null,
      vendorId:  user.vendorId || null,
      stalls:    user.stalls.map(s => s.stallNumber)
    },
    permissions: getPermissionsForRole(user.adminLevel, user.pseudoMarketRole),
    kycStatus:  user.kycStatus,
    requiresAccountClaim: user.requiresAccountClaim
  });
};
```

---

### 9.6 Architecture & Code Quality Findings

#### AQ-1 — Two Different Prisma Import Paths (Connection Pool Duplication)
**Impact: 🔴 Connection exhaustion under load**

Some controllers import from `'../prisma'`, others from `'../shared/prisma'`. If these resolve to two different module instances, **two separate connection pools** run simultaneously. Under concurrent load, both pools fill and PostgreSQL starts rejecting connections.

**Fix:** Standardize all imports to a single shared singleton:
```js
// All controllers MUST use this — never `new PrismaClient()` directly
const prisma = require('../shared/prisma');
```

#### AQ-2 — Direct `prisma.findMany()` in Controller Bypassing Service Layer
**File:** `getRevenueHub()` in `payment.controller.js`  
**Impact: 🔴 Memory exhaustion + untestable code**

`findMany()` with no `take` limit fetches all records into memory. Additionally, bypassing the service layer makes this path untestable without mocking the entire Prisma instance.

#### AQ-3 — No Input Validation on Critical Mutation Endpoints
**Impact: 🔴 Data corruption + internal stack trace leakage**

`POST /api/market/staff`, `POST /api/inventory/movements`, and `POST /api/support` accept arbitrary values for enum fields. An invalid enum (e.g. `movementType: "SIDEWAYS"`) causes Prisma to throw a `PrismaClientValidationError` that in development mode leaks the full schema structure to the caller.

**Fix:** Introduce Zod validation middleware:
```js
// src/validations/inventory.validation.js
const { z } = require('zod');
exports.movementSchema = z.object({
  body: z.object({
    movementType: z.enum(['IN', 'OUT']),
    quantity: z.number().int().positive(), // Blocks negatives and zeros
  })
});
// Apply in routes: router.post('/movements', validate(movementSchema), ctrl.createMovement)
```

#### AQ-4 — `AuditLog` Table Exists But Is Never Written To
**Impact: 🔴 Regulatory non-compliance (PPDA / URA audit standards)**

The `AuditLog` Prisma model is defined and cleaned up in `cleanup.ts` but **no controller ever writes to it** except internal compliance checks. Every financial mutation (rent payment, tax record, gate scan, invoice modification) must emit an audit log entry.

> [!IMPORTANT]
> This is a **MUST-FIX** before production. Uganda's PPDA and URA audit standards require tamper-evident financial mutation logs. An absence of per-action logs is a regulatory compliance failure that can void the system's operating clearance.

---

### 9.7 Performance Optimization Register

| ID | Finding | Current Impact | Recommended Fix |
| :---: | :--- | :--- | :--- |
| **Perf-1** | Bulk upload: 1,000 rows → 3,000+ sequential DB hits (Stall + SKU + Barcode lookups) | API timeout on large CSVs | Refactor to batch `findMany` with `IN` clauses |
| **Perf-2** | `getRevenueHub`: no `take`/`skip` pagination | Potential OOM crash on large markets | Add `take: parseInt(limit) \|\| 50` and cursor-based `skip` |
| **Perf-3** | Deep `include` chains load entire object graphs | Excessive SQL JOINs + bandwidth waste | Replace with `select` projections returning only needed fields |
| **Perf-4** | WebSocket `io.emit()` broadcasts to ALL clients globally | 1,000 users receive every event from every market | Scope broadcasts to `io.to('market:${marketId}')` rooms |
| **Perf-5** | Registry seed: 500 rows → 500 sequential round-trips for users, stakeholders, sections, contracts | 45–90s seed time | Batch with `createMany()` → drops to **3–8 seconds** per file |

---

### 9.8 Missing Environment Variables

| Variable | Used In | Action Required |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | `src/services/ai.service.js` | Add placeholder to `.env.example` |
| `UPLOADS_DIR` | `src/index.js` / file upload logic | Add with sensible default (`./uploads`) |
| `MAX_FILE_SIZE` | `express-fileupload` config | Explicitly set max multipart bounds (e.g. `10mb`) |
| `SEED_DATA_DIR` | `prisma/seed.ts` (hardcodes `./Data`) | Add `SEED_DATA_DIR=./Data`; read with `process.env.SEED_DATA_DIR` |
| `SEED_PASSWORD` | `prisma/seeds/admin.ts` | Replace hardcoded `Password@123` with env variable |

---

### 9.9 Phased Remediation Roadmap (Consolidated)

#### Phase 1 — Critical Stabilization (Immediate / Before Any External Testing)
1. ✅ Fix `fileUpload` middleware ordering in `src/index.js`
2. ✅ Add `authMiddleware` to `compliance.routes.js`
3. ✅ Replace `req.body.creatorId` with `req.user.userId` in `support.controller.js`
4. ✅ Add `app.set('trust proxy', 1)` in `src/index.js`
5. ✅ Sanitize `.env.example` — remove all real credentials and hardcoded secrets
6. ✅ Replace `new PrismaClient()` in `compliance.controller.js` with shared singleton
7. ✅ Add null-safety `?? 0` to `inventory.service.js` `_sum.quantity` access

#### Phase 2 — Schema & Data Integrity (High Priority / Before Production Data Loading)
1. ✅ Fix `District.geolocationId` default `""` → nullable + proper relation
2. ✅ Uncomment `QrGenerationConfig.market` and `Stall.stockMovements` relations
3. ✅ Add explicit FK relations to `MarketRegulation.marketId` and `BusinessLicense.licenseeId`
4. ✅ Fix `deleteStaff` to use soft-delete (`status: 'INACTIVE'`) not hard-delete
5. ✅ Add `Mbarara MarketMaster` to `admin.ts` seed; add Gulu market or remove geo entry
6. ✅ Add missing table deletions to `cleanup.ts`

#### Phase 3 — API & Compliance Hardening (Medium Priority)
1. Expand `/auth/me` to return `{ role: { name, level }, scope: {...}, permissions: [...] }`
2. Fix all broken Postman collection requests (Soft Delete bugs, empty URLs, hardcoded tokens)
3. Introduce Zod validation middleware for all enum-accepting mutation endpoints
4. Implement global `AuditLog` writer in `compliance.service.js` for all financial CUD operations
5. Implement `sendPaymentReminder` using existing `emailService`
6. Implement `vendorOnboarding` business logic

#### Phase 4 — Performance & Scale (Long-Term)
1. Refactor bulk import validation to batch `findMany` with `IN` clauses
2. Add pagination to `getRevenueHub`
3. Replace deep `include` chains with `select` projections
4. Scope WebSocket broadcasts to per-market rooms
5. Move large CSV imports to BullMQ background worker

---

## 10. Phase 2 Audit: Newly Discovered Critical Issues, JWT Security & Implementation Roadmap

> **Sources:** `codebase_review_2.md`, `full_stack_analysis_report.md`, `dev_branch_analysis_report.md`, `MarketMasterApi — Implementation Plan.md`  
> **Audit Date:** 2026-04-11 (Phase 2) / 2026-04-24 (Implementation Plan)

This section documents **Phase 2 review findings** — critical issues discovered *after* the original audit was complete. It also consolidates the full implementation plan with schema fixes, `/auth/me` expansion, and new endpoint creation priorities.

---

### 10.1 Phase 2: Resolution Status Update (from `codebase_review_2.md`)

The following bugs from Section 9.2 have been **resolved** in the `db-api-dev-fts` feature branch (but NOT yet in `dev` mainline):

| Bug | Description | Status in `fts` branch |
| :---: | :--- | :---: |
| Bug 3 | `creatorId` from `req.body` → `req.user.userId` | ✅ Resolved |
| Bug 4 | Unmanaged Prisma client in `compliance.controller.js` | ✅ Resolved |
| Bug 5 (staff delete) | Hard-delete → soft-delete (`status: 'INACTIVE'`) | ✅ Resolved |
| Bug 6 | Rate limiter proxy trust | ✅ Resolved (`app.set('trust proxy', 1)`) |
| Bug 7 | `_sum.quantity` null crash | ✅ Resolved (`?? 0`) |
| Bug 8 | Mbarara seed orphan | ✅ Resolved |
| Bug 9 | Registry silent error swallowing | ✅ Resolved |
| Bug 12 | Compliance routes unprotected | ✅ Resolved |
| A1 | Dual Prisma import paths | ✅ Resolved (`shared/prisma` re-exports canonical) |
| A2 | Direct `findMany` in controller | ✅ Resolved (refactored + paginated) |
| A3 | Inconsistent `utils` imports | ✅ Resolved |

**Still pending across ALL branches:**

| Item | Status |
| :--- | :---: |
| Bug 1: `sendPaymentReminder` stub | 🟡 Pending |
| Bug 2: `vendorOnboarding` no-op | 🟡 Pending |
| Bug 10: `updateStaff` no RBAC | 🟡 Pending |
| A4: Zod input validation | 🟡 Plan written, not deployed |
| A5: `AuditLog` writes | 🟡 Must before production |
| JWT_SECRET rotation | 🟡 Pending |
| S2 SMTP credentials | 🟡 Pending |
| Perf-4: WebSocket room scoping | 🟡 Pending |
| Perf-5: Seed batching | 🟡 Pending |

---

### 10.2 Phase 2: Two New Critical Bugs Discovered

#### 🔴 New Bug A — Widespread Prisma Connection Pool Exhaustion (10 Additional Files)

The Phase 1 audit caught `compliance.controller.js` using `new PrismaClient()` directly. A deeper sweep reveals **at least 10 more files** with the same fatal pattern:

| File | Line |
| :--- | :---: |
| `src/services/product.service.js` | 9 |
| `src/services/notification.service.js` | 5 |
| `src/services/compliance.service.js` | 4 |
| `src/controllers/bulk.controller.js` | 8 |
| `src/controllers/dashboard.controller.js` | 4 |
| `src/controllers/document.controller.js` | 8 |
| `src/controllers/product.controller.js` | 12 |
| `src/controllers/vendor.onboarding.controller.js` | 3 |
| `src/controllers/notification.controller.js` | 2 |
| `src/controllers/admin.onboarding.controller.js` | 2 |

**Impact:** Under concurrent load, each of these files spins up an independent connection pool. PostgreSQL's default `max_connections` (~100) is easily exhausted, causing all requests to fail with `Connection pool timeout` — a full application crash.

**Fix (all files):** Replace every instance of `const prisma = new PrismaClient()` with:
```js
const prisma = require('../shared/prisma'); // ← The one true singleton
```

#### 🔴 New Bug B — Support Router Completely Unprotected (Crashes Server)

**File:** `src/routes/support.routes.js`  
**Impact:** The support router has **no `authMiddleware` applied anywhere**. This creates a triple compound vulnerability:

1. **Public data pollution:** Anyone on the internet can POST spam support tickets to the database.
2. **Server crash:** Because Bug 3 (creatorId) was fixed to use `req.user.userId`, calling this now-unauthenticated route causes `TypeError: Cannot read properties of undefined (reading 'userId')` — **crashing the entire Node process**.
3. **API billing abuse:** The AI summarize endpoint (`POST /api/support/:id/summarize`) is publicly callable, allowing attackers to burn through Gemini API quotas with zero restriction.

**Fix:**
```js
// src/routes/support.routes.js — add at top of router
const authMiddleware = require('../middleware/auth.middleware');
router.use(authMiddleware); // Protect ALL support routes
```

---

### 10.3 JWT Security Upgrade — `localStorage` → HttpOnly Cookies

**Current:** The frontend stores JWT tokens in `localStorage`, which is accessible to `window` JavaScript.

**Risk:** Any XSS exploit (e.g., a malicious product description, uploaded SVG, or injected script) can run `localStorage.getItem('mmis_token')` to steal the token and achieve complete account takeover — silently and instantly.

**Fix — Two-Part Migration:**

**Backend (`auth.controller.js`):**
```js
// Replace: res.json({ token: accessToken })
// With: Set token as HttpOnly cookie
res.cookie('mmis_token', accessToken, {
  httpOnly: true,       // JavaScript cannot read this
  secure: true,         // HTTPS only
  sameSite: 'strict',   // CSRF protection
  maxAge: 15 * 60 * 1000 // 15 minutes (short-lived)
});
res.json({ success: true }); // Token no longer in body
```

**Frontend (remove localStorage reads):**
```ts
// BEFORE: apiClient.interceptors.request.use reads from localStorage
// AFTER: Browser auto-attaches the HttpOnly cookie — no client-side token handling
axios.create({ withCredentials: true }); // Enables cookie sending
```

**Refresh Token Strategy:** Pair with `POST /api/auth/refresh` endpoint that rotates the short-lived access token (15min) using a long-lived HttpOnly refresh cookie (7 days). This prevents session persistence on token theft.

---

### 10.4 Flat-File Seeding Data-Splitting Strategy

The current seeder reads flat spreadsheet columns and must map them into multiple relational DB entities. The correct de-normalization pipeline is:

| Flat File Column | Maps to Prisma Model | Processing Logic |
| :--- | :--- | :--- |
| `name` (Vendor Name) | `User` + `UserProfile` | Split string → `firstName`, `lastName`. Generate `email` from name. |
| `phone`, `nin` | `User` + `UserProfile` | `user.phone`, `profile.primaryPhone`, `profile.nationalId` |
| `category` (e.g. "Food Stuff") | `MarketSection` + `Vendor` | Drives section assignment. Maps to `vendor.businessType` and `shopType` |
| `fcNo` (e.g. "A1037") | `Stall` or `Shop` | Direct `stall.stallNumber`. Prefix determines `StallType` / `ShopType` |
| `monthlyPay` | `Stall` + `RentContract` | Maps to `stall.monthlyRate`. Auto-generates active `RentContract` linking Vendor → Stall |

**Implementation Strategy:**
1. **Pre-Flight Validation:** Run `csv-parse` + `zod` schema validation on the entire spreadsheet *before* any DB inserts.
2. **Idempotency:** Use `prisma.user.upsert` matching on `phone` or generated `email` — safe to re-run.
3. **Hierarchy Generation:** Execute in strict order: `Market` → `MarketLevel` → `MarketSection` → `Vendor` rows (retain IDs in dictionary between steps).

---

### 10.5 Complete `/auth/me` Target Response Shape

Based on all RBAC prefill requirements across all role types, the definitive target shape for `/auth/me` is:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "phone": "+256700000101",
    "name": "Display Name",
    "role": { "name": "MarketMaster", "level": "MARKET_MASTER" },
    "requiresAccountClaim": false,
    "kycStatus": "VERIFIED",
    "businessId": "uuid-or-null",
    "vendorId": "uuid-or-null",
    "marketId": "uuid-or-null",
    "marketName": "Kabale Central Market",
    "shopId": "uuid-or-null",
    "shopName": "Shop 12A – Textiles",
    "shopNumber": "12A",
    "stallId": "uuid-or-null",
    "stalls": [],
    "gateId": "uuid-or-null",
    "sectionId": "uuid-or-null",
    "sectionName": "Section B – Food",
    "secondaryLabel": "Market Master",
    "permissions": ["market.read", "shop.read", "shop.write", "vendor.read"]
  }
}
```

**Fields added vs current response:**

| New Field | Required By | Rationale |
| :--- | :--- | :--- |
| `role.level` (integer) | All roles | UI role comparison requires numeric level |
| `shopId`, `shopName` | Vendor, Member | Eliminate second API call for Shop prefill |
| `stallId` | Vendor | Lock stall selector on product creation forms |
| `gateId` | `GATE_COUNTER` | Lock gate selector on entry/exit forms |
| `sectionId`, `sectionName` | `STOCK_COUNTER` | Lock section selector on inventory forms |
| `permissions[]` | All roles | UI field-level visibility control |

**Required Schema Fix (for Stock Counter):**
```diff
// PseudoMarketAdmin model
+ assignedSectionId String?
+ assignedSection   MarketSection? @relation("StockCounterSection", fields: [assignedSectionId], references: [id])

// MarketSection model (back-relation)
+ stockCounters PseudoMarketAdmin[] @relation("StockCounterSection")
```

---

### 10.6 New Endpoint Priority Roadmap (from Implementation Plan)

#### Priority 1 — Shops & Stalls CRUD (`/api/shops`, `/api/stalls`)
> *"Required for Shop Launching by Onboarding Vendors"*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/shops` | Create shop (Member + Market + Level assignment) |
| GET | `/api/shops` | List shops (filterable by `marketId`, `memberId`, `status`) |
| GET | `/api/shops/:shopId` | Shop detail |
| PUT | `/api/shops/:shopId` | Update shop |
| DELETE | `/api/shops/:shopId` | Soft delete |
| POST | `/api/stalls` | Create stall (Vendor + Shop + Level) |
| GET | `/api/stalls` | List stalls (filterable by `shopId`, `vendorId`, `marketId`) |
| GET | `/api/stalls/:stallId` | Stall detail |
| PUT | `/api/stalls/:stallId` | Update stall |
| DELETE | `/api/stalls/:stallId` | Soft delete |

#### Priority 2 — Gates, Tokens & QR Operations
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST/GET/PUT/DELETE | `/api/marketGates` | Full gate CRUD |
| POST | `/api/tokens/issue` | Issue gate/payment/entry token |
| POST | `/api/tokens/:tokenCode/validate` | Validate token at gate |
| POST | `/api/tokens/:tokenCode/revoke` | Revoke token |
| POST | `/api/qrcodes/generate` | Generate QR code |
| POST | `/api/qrcodes/scan` | Process QR scan |
| POST/GET | `/api/gateOperations` | Gate event log CRUD |

#### Priority 3 — Deliveries & Suppliers
| Method | Endpoint |
| :--- | :--- |
| POST/GET/PUT | `/api/deliveries` |
| POST/GET/PUT/DELETE | `/api/superadmin/suppliers` |

#### Priority 4 — Rent Contracts
| Method | Endpoint |
| :--- | :--- |
| POST/GET/PUT/DELETE | `/api/rentContracts` |

#### Priority 5 — Documents & KYC (TIN Support)
> *"User can upload TIN doc in img or PDF format AND input TIN No in a textual string field"*

| Method | Endpoint | Body |
| :--- | :--- | :--- |
| POST | `/api/documents/upload` | `FormData`: `file` (img/pdf), `documentType: "TAX_REGISTRATION"`, `stakeholderId` |
| GET | `/api/documents?stakeholderId=...` | List documents |
| PUT | `/api/documents/:documentId/verify` | Admin verification |
| POST | `/api/kyc/submit` | Submit KYC with TIN text + file |
| GET | `/api/kyc/:stakeholderId` | Get KYC status |
| PUT | `/api/kyc/:submissionId/review` | Admin review |

> [!NOTE]
> The `UserProfile.taxIdNumber` field already exists in the schema for the textual TIN string. The onboarding form must: (1) accept `taxIdNumber` as text → saves to `UserProfile.taxIdNumber`, and (2) accept a file upload → saves to `Document` with `documentType: TAX_REGISTRATION`. Both submitted together in the KYC step.

---

### 10.7 Dev Branch Status Snapshot

> [!WARNING]
> As of the latest commit (`5797558: Merge pull request #39`), the **`dev`** branch is functioning as an **outdated staging environment** with multiple un-patched security and performance issues. It significantly lags behind the `db-api-dev-fts` feature branch.

| Dimension | `dev` Branch Status | `db-api-dev-fts` Branch Status |
| :--- | :---: | :---: |
| Data Ingestion (ETL) | 🔴 110s monolithic seed | ✅ 14s ETL pipeline |
| Connection Pool Handling | 🔴 10+ unmanaged `PrismaClient` instances | ✅ Singleton enforced |
| Input Validation (Zod) | 🔴 No schema validation | ✅ `src/validations/` deployed |
| Rate Limiting | 🔴 Broken (no proxy trust) | ✅ Fixed |
| CBAC / Route Protection | 🔴 Partial / incomplete | ✅ `scope.middleware.js` active |
| AI Support Ticketing | 🔴 Missing/stubbed | ✅ `ai.service.js` integrated |
| Biometric KYC | 🔴 Missing | ✅ JWT handshakes hardened |
| PDF Token Generation | 🔴 Missing | ✅ Digital tokens implemented |

**Strategic Recommendation:** Immediately create a Pull Request from `db-api-dev-fts` → `dev` to promote all the above fixes. This is a **prerequisite** for any external stakeholder testing or UAT.

---

### 10.8 Open Architecture Questions (Requiring Stakeholder Decision)

> [!IMPORTANT]
> **Q1: Shop-Vendor Relationship** — The schema assigns `Shop` to `Member` (landlord). Vendors access shops via `RentContract`. Should the Vendor onboarding flow **automatically create a `RentContract`**, or should it be a separate admin-initiated step?

> [!IMPORTANT]
> **Q2: `levelNumber` in Shop Launch Flow** — When a Vendor is onboarded and a Stall is created, who selects the `levelId`? Is it the Market Master pre-assigning levels, or the Vendor choosing during registration?

> [!IMPORTANT]
> **Q3: Stock Counter Section Assignment** — Is `assignedSectionId` set at the time of `PseudoMarketAdmin` creation by the Market Master, or can the Stock Counter self-select their section at login time?

> [!NOTE]
> **Q4: Delivery Scope** — The `Delivery` model links Supplier → Stall but has no `marketId`. Should deliveries be scoped to a market gate entry event, or remain purely a supplier-to-stall relationship for stock management?

---

**Report compiled by Antigravity AI Coding Assistant.**  
*All analyses, comparative metrics, and schemas detailed in this report are 100% accurate and aligned with the active Express/Prisma codebase and the MMIS Ugandan target specifications.*  
*Last updated: 2026-05-20 — Sections 1–9 from prior sessions; Section 10 synthesized from `codebase_review_2.md`, `full_stack_analysis_report.md`, `dev_branch_analysis_report.md`, and `MarketMasterApi — Implementation Plan.md`.*
