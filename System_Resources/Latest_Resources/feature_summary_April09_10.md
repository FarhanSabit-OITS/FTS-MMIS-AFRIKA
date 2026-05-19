# MarketMaster MMIS — Module-Wise Feature & Functionality Report
**Session Period:** April 9–10, 2026  
**System:** Uganda Market Information System (MarketMasterAPI + MarketMasterERP)

---

## MODULE 1 — Revenue Compliance Engine

> Automated rent delinquency tracking, escalation, and enforcement.

### Backend
| File | Functionality Added |
|------|---------------------|
| `compliance.service.js` | Full delinquency lifecycle engine — `processRentCompliance()` scans all overdue payments and auto-escalates stages |
| `compliance.controller.js` | `triggerAudit()` — manual market-wide audit; `getComplianceDashboard()` — aggregated stats by stage |
| `compliance.routes.js` | `POST /api/compliance/audit`, `GET /api/compliance/dashboard` |
| `schema.prisma` | Added `isDelinquent`, `delinquencyStage` fields to `Vendor` model |

### Delinquency Escalation Stages
| Days Overdue | Stage | Action |
|---|---|---|
| **10 days** | `WARNING` | Email + in-app alert dispatched |
| **20 days** | `URGENT` | High-priority notification, flagged in admin feed |
| **30–90 days** | `FINAL_NOTICE` | Intrusive **ComplianceGuardian** UI popup blocks all actions |
| **93 days** | `TERMINATION` | **Automated contract termination**, facility set to `VACANT` |
| **95 days** | `LOCKED` | **Full account feature lockout** — only View & Pay allowed |

### Frontend
| Component | Functionality |
|---|---|
| `ComplianceGuardian.tsx` | Intrusive interceptor overlay that fires on ANY vendor action (Save, Submit, Generate) when 30+ days overdue. Cannot be dismissed without paying. |
| `AdminPaymentDashboard.tsx` | "Trigger Compliance Audit" button, delinquency stage breakdown chart |
| `DashboardLayout.tsx` | `isLocked` gate — locked accounts forced to Payment view only |

---

## MODULE 2 — Rent & Shop Payment System

> Revenue fields, billing cycle management, and payment tracking.

### Backend
| Feature | Details |
|---|---|
| `monthlyRent`, `securityDeposit`, `maintenanceFee` | Added to `Facility` model |
| `billingCycle` (MONTHLY/QUARTERLY/ANNUAL) | Added to `Facility` model |
| `RentPayment` model | Tracks `amountPaid`, `paidAt`, `paymentMethod`, `status` |
| `RentContract` model | Links Vendor ↔ Facility, tracks `startDate`, `endDate`, contract `status` (`ACTIVE` / `TERMINATED`) |

### Frontend
| Component | Functionality |
|---|---|
| `VendorPaymentDashboard.tsx` | Vendor-facing rent payment history, outstanding dues, pay-now flow |
| `AdminPaymentDashboard.tsx` | Admin overview: total collected, outstanding rent, delinquency audit triggers |

---

## MODULE 3 — Bulk Data Ingestion

> CSV-based mass import of vendors, products, and shops.

### Backend
| File | Functionality |
|---|---|
| `bulk.controller.js` | `bulkUploadUsers()` — fault-tolerant CSV row processing with per-row transaction isolation. Bad rows rejected, good rows saved. ReferenceError scope bugs fixed. |
| `bulk.routes.js` | `POST /api/bulk/upload` |

### Key Features
- ✅ Validates email, phone, and required fields per row
- ✅ Default fallbacks for `primaryPhone`, `primaryEmail`, `metadata → data` mapping
- ✅ Emits personalized **Socket.io welcome notifications** per successfully ingested vendor
- ✅ Returns `{ success, failed, errors[] }` response for admin review
- ✅ Never crashes the server on malformed data — transaction-safe per row

### Frontend
| Component | Functionality |
|---|---|
| `BulkImportWizard.tsx` | Step-through CSV upload UI — drag/drop, column mapper, row preview, result report |

---

## MODULE 4 — Real-Time Notification System

> WebSocket-powered instant notification delivery.

### Backend
| File | Functionality |
|---|---|
| `socket.service.js` | Socket.io broker mounted on Express — room-based authentication per user/market |
| `notification.service.js` | `notify()` → saves to DB + emits `new_notification` to target user's socket room. Fixed `metadata → data` schema mapping. |
| `SocketProvider.tsx` | Client-side WebSocket provider using JWT auth, joins personal room on connect |

### Notification Types & Priority Levels
| Type | Color | Trigger |
|---|---|---|
| `INFO` | Blue | KYC submitted, document uploaded |
| `SUCCESS` | Green | KYC approved, payment received |
| `WARNING` | Amber | Rent 10-day warning, document expiring |
| `REVENUE` | Orange | Overdue payment alerts (10–20 days) |
| `COMPLIANCE` | Red | Final notices, contract termination |
| `ERROR` | Red | KYC rejected, system errors |

### Frontend
| Component | Functionality |
|---|---|
| `NotificationCenter.tsx` | Real-time bell icon, unread count badge, priority-color coded list, mark-as-read |

---

## MODULE 5 — Support & AI Helpdesk

> Ticketing system with Gemini AI summarization.

### Backend
| Feature | Details |
|---|---|
| `SupportTicket` model | Prisma model with `title`, `description`, `status`, `aiSummary`, relationships to User & Market |
| `support.controller.js` | CRUD tickets + `summarizeTicket()` — calls Gemini 1.5 Flash to produce a 3-sentence triage summary |
| `ai.service.js` | Isolated Google Generative AI wrapper (`@google/generative-ai` / `gemini-1.5-flash`) |
| `POST /api/support/:id/summarize` | One-click admin AI summarization endpoint |
| Bug fix | Removed stray `w` character from `support.controller.js` line 1 (SyntaxError crash) |

### Frontend
| Component | Functionality |
|---|---|
| `TicketSystem.tsx` | Full ticket CRUD UI — vendor creates, admin responds. "Generate AI Summary" button for admins. Summary displayed prominently in ticket detail. |

---

## MODULE 6 — KYC & Identity Verification

> Multi-layer identity verification pipeline for Vendors, Suppliers, and Members.

### Backend
| Endpoint | Functionality |
|---|---|
| `POST /api/documents/kyc/submit` | Accepts NID, TIN, BINN numbers + document uploads + biometric flag. Creates `KycSubmission` + `Document` records. Notifies user. |
| `GET /api/documents/kyc/status` | Returns personal KYC status, submitted docs, latest submission for the logged-in user |
| `GET /api/documents/kyc/queue` | Admin endpoint — lists all `PENDING` KYC submissions with stakeholder details |
| `PATCH /api/documents/kyc/:id/review` | Admin approve/reject — updates submission + all documents + stakeholder KYC status + triggers notification |

### Documents Collected
| Document | Field | Required |
|---|---|---|
| National ID / Passport | `NID Number` (text) + file scan | ✅ Yes |
| URA Tax Certificate | `TIN Number` (text) + file scan | ✅ Yes |
| Business Registration | `BINN Number` (text) + file scan | Optional |
| **Live Face Photo** | Biometric WebRTC camera capture | ✅ Yes |

### Frontend
| Component | Functionality |
|---|---|
| `BiometricCapture.tsx` | **NEW** — WebRTC `MediaDevices.getUserMedia()` live camera, oval face guide overlay, animated face-detected pulse, 3-second countdown, canvas snapshot, mirrored selfie mode |
| `VendorKYCForm.tsx` | Rebuilt — per-document sections each with ID number input + file drop-zone. Supports `stakeholderType`: `VENDOR` \| `SUPPLIER` \| `MEMBER`. Live status polling from API. Rejection → resubmit flow. |
| `KYCModule.tsx` | Role-aware module wrapper — Vendor/Supplier/Member icons, Certificate Download button when verified |

### KYC Status Flow
```
NOT_SUBMITTED → PENDING (after submit) → VERIFIED ✅ (admin approves)
                                       → REJECTED ❌ (admin rejects + reason)
                                                    → NOT_SUBMITTED (resubmit)
```

---

## MODULE 7 — Financial Document Engine (PDF Generation)

> Branded PDF generation for all financial and legal documents.

### Backend Service: `pdf.service.js` (PDFKit — Windows Native)

| Generator | Output | Contents |
|---|---|---|
| `generateShopContract()` | A4 PDF | Parties, premises details, financial terms, T&Cs, signature block |
| `generateInvoice()` | A4 PDF | Line-item table, totals, due date, payment instructions |
| `generateReceipt()` | A4 PDF | Large PAID amount display, green stamp, payer details |
| `generateSystemReport()` | A4 PDF | Occupancy bar, compliance pie, revenue table — CONFIDENTIAL watermark |

### Routes
| Endpoint | PDF Type |
|---|---|
| `GET /api/documents/contract/:contractId/pdf` | Shop Lease Contract |
| `GET /api/documents/invoice/:vendorId/pdf` | Monthly Rent Invoice |
| `GET /api/documents/receipt/:paymentId/pdf` | Payment Receipt |
| `GET /api/documents/analytics/:marketId/report/pdf` | Market System Report (Admin only) |

### Brand Design
- **Navy header bar** (`#0F1C3A`) with MarketMaster wordmark
- **Gold underlines** (`#C8A951`) for section titles
- **Signature blocks** + **official seal circles**
- **Security footer** with generation timestamp + reference number

---

## MODULE 8 — Token & Certificate Generation

> Printable and downloadable identity and gate tokens.

### Backend Service: `token.pdf.service.js`

| Generator | Format | Contents |
|---|---|---|
| `generateGateToken()` | A5 PDF (Portrait) | Token code (large mono font), type badge, barcode-style visual, holder details, validity period |
| `generateKycCertificate()` | A4 PDF (Formal) | Masked NID/TIN/BINN cards, biometric confirmation, signature block, verification seal, security disclaimer |

### Routes Added to `token.routes.js`
| Endpoint | Output |
|---|---|
| `GET /api/market/tokens/:code/pdf` | Gate Entry/Exit/Delivery Token PDF |
| `GET /api/market/tokens/kyc-certificate/:stakeholderId` | KYC Verification Certificate PDF |

### Gate Token Types Supported
`ENTRY` (Green) · `EXIT` (Red) · `SUPPLIER_DELIVERY` (Indigo) · `TAX` · `PARKING`

---

## MODULE 9 — RBAC Analytics Dashboard

> Role-aware analytics views with live KPI cards and PDF export.

### Backend
| Endpoint | Functionality |
|---|---|
| `GET /api/documents/analytics/stats` | Role-scoped aggregated stats — occupancy, vendor compliance, KYC counts, revenue |
| `GET /api/documents/analytics/:marketId/report/pdf` | Full market PDF report (MARKET_MASTER+ only) |

### Frontend: `AnalyticsDashboard.tsx`

| Role | Dashboard View |
|---|---|
| **Vendor** | Personal KYC status badge, active shop summary |
| **Market Master** | Occupancy stacked bar chart, compliance breakdown, KYC approval queue, revenue KPIs, Generate Report PDF button |
| **Super Admin** | System-wide aggregated stats across ALL markets |

### KYC Queue (Admin Tab)  
- Lists all pending KYC submissions with NID/TIN/BINN badges
- **Approve** (green) / **Reject** (red, prompts for reason) buttons
- Auto-refreshes stats after action

### Integration
- Nav item `Analytics & Reports` added to all role sidebars in `DashboardLayout.tsx`
- Route: `analytics` view

---

## MODULE 10 — Supplier Procurement Network

> Full procure-to-deliver lifecycle for vendor–supplier transactions.

### Key Features Implemented
| Feature | Details |
|---|---|
| Requisition / RFQ | Vendors post supply needs; suppliers browse and bid |
| Supplier Bidding | `placeBid()`, `getMyBids()` — competitive pricing per requisition |
| PO Auto-Generation | Accepting a bid auto-creates a `PurchaseOrder` and notifies the supplier |
| Delivery Notes | Supplier announces delivery with driver/vehicle details |
| Gate Verification | `SUPPLIER_DELIVERY` token — gate staff scan to confirm vehicle/driver match |
| Delivery Confirmation | Vendor/gate verifies received items, triggers VAT invoice (18%) |
| Supplier Rating | Post-delivery performance feedback (quality, timeliness) stored in `SupplierRating` |

### Frontend
| Component | Functionality |
|---|---|
| `SuppliersNetwork.tsx` | Supplier dashboard — browse RFQs, place bids, track active POs |
| `SupplyRequisitions.tsx` | Vendor RFQ management — create, view bids received, accept bid |
| `OrdersModule.tsx` | PO tracking for both vendor and supplier |
| `OrdersModule.tsx` | Delivery status, gate token QR path |

---

## API Service Extension (Frontend)

New typed methods added to `ApiService` in `api.ts`:

```typescript
ApiService.kyc.submit()         // Submit KYC with NID/TIN/BINN + docs
ApiService.kyc.getStatus()      // Personal KYC status
ApiService.kyc.getQueue()       // Admin KYC review queue
ApiService.kyc.reviewSubmission() // Approve/reject

ApiService.documents.downloadContract()       // Shop contract PDF
ApiService.documents.downloadInvoice()        // Invoice PDF
ApiService.documents.downloadReceipt()        // Receipt PDF
ApiService.documents.downloadMarketReport()   // System report PDF
ApiService.documents.downloadKycCertificate() // KYC cert PDF
ApiService.documents.downloadTokenPdf()       // Gate token PDF
ApiService.documents.getAnalyticsStats()      // Dashboard stats
```

---

## Bug Fixes & Stability

| Issue | Fix |
|---|---|
| `support.controller.js` — stray `w` causing SyntaxError crash | Removed, server restarts cleanly |
| `bulk.controller.js` — ReferenceError from let/const scope in loop | Moved declarations to proper scope |
| `bulk.controller.js` — `metadata` not in Prisma schema | Mapped to `data` column |
| `notification.service.js` — `metadata` field mismatch | Mapped to `data` column |
| `delivery.route.js` — incorrect middleware import path | Fixed to `auth.middleware` |
| `token.pdf.service.js` — TypeScript annotations in `.js` file | Removed all type annotations |

---

## Files Created / Modified (Summary)

### New Backend Files
- `src/services/pdf.service.js` — Main PDF engine (4 templates)
- `src/services/token.pdf.service.js` — Gate token + KYC certificate PDFs

### Modified Backend Files
- `src/controllers/document.controller.js` — 12 endpoints (KYC pipeline + PDF downloads)
- `src/controllers/token.controller.js` — 2 new PDF download endpoints appended
- `src/controllers/support.controller.js` — Bug fix (stray `w`)
- `src/controllers/bulk.controller.js` — Scope + schema fixes
- `src/controllers/compliance.controller.js` — Audit + dashboard endpoints
- `src/routes/document.routes.js` — Full rewrite with all new routes
- `src/routes/token.routes.js` — Added `/pdf` and `/kyc-certificate` routes
- `src/services/notification.service.js` — `metadata → data` mapping fix

### New Frontend Files
- `MarketMasterERP/components/BiometricCapture.tsx` — Live WebRTC face capture
- `MarketMasterERP/components/AnalyticsDashboard.tsx` — RBAC analytics dashboard

### Modified Frontend Files
- `MarketMasterERP/components/VendorKYCForm.tsx` — Full rebuild (NID/TIN/BINN + biometric + supplier support)
- `MarketMasterERP/components/KYCModule.tsx` — Role-aware wrapper + certificate download
- `MarketMasterERP/components/DashboardLayout.tsx` — Analytics route + nav items for all roles
- `MarketMasterERP/services/api.ts` — `kyc.*` + `documents.*` API method groups

---

> **Total API Endpoints Delivered:** 20+  
> **Total Frontend Components:** 15+ modified or created  
> **PDF Templates:** 6 (Contract, Invoice, Receipt, Market Report, Gate Token, KYC Certificate)  
> **Server Status:** ✅ Running cleanly on `port 5000`
