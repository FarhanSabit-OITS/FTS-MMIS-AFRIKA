# Rent Compliance Guardian Walkthrough

The **Rent Compliance Guardian** is now live, providing automated revenue protection and strict policy enforcement for market rent delinquency. This system ensures that the market's revenue stream is protected through a series of increasing interventions.

## Tiered Intervention Lifecycle

The system automatically manages the delinquency lifecycle based on the number of days past due:

| Days Past Due | Stage | Intervention Type | Admin Visibility |
| :--- | :--- | :--- | :--- |
| **10 Days** | Warning | Weekly Email & In-App Alerts | Tracked in Audit Dashboard |
| **20 Days** | Urgent | Priority Alerts & "Urgent Payment" branding | High priority in Admin feed |
| **30-90 Days** | Final Notice | **Compliance Guardian** intrusive UI popups | **CRITICAL** status |
| **93 Days** | Termination | **Automated Contract Termination** & Facility set to `VACANT` | Permanent Log entry |
| **95 Days** | Lockout | **Full Account Feature Lockout** (View & Pay Restricted) | Physical Access Denial |

---

## 1. Compliance Guardian UI (Vendor Side)

Vendors with over 30 days of delinquency will now see a persistent, intrusive alert when attempting to perform "revenue-impacting" actions (Submit, Save, Generate). This alert cannot be ignored and provides a direct path to the payment gateway.

> [!IMPORTANT]
> This overlay ensures that vendors are constantly reminded of their obligations before they can continue their daily operations, significantly increasing rent recovery rates.

---

## 2. Administrative Controls (Admin Side)

Market Masters now have a dedicated tool to trigger market-wide audits and monitor delinquency stages.

### Trigger Compliance Audit
In the **Admin Payment Dashboard**, a new "Trigger Compliance Audit" button allows administrators to manually initiate a delinquency scan, recalculate overdue stages, and dispatch current alert batches.

[AdminPaymentDashboard.tsx:L208-226](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/MarketMasterERP/components/AdminPaymentDashboard.tsx#L208-226)

---

## 3. High-Priority Notifications

The **Notification Center** has been enhanced to visually prioritize revenue and compliance issues.

- **REVENUE (Orange/Yellow)**: Alerts for overdue payments and pending invoices.
- **COMPLIANCE (Red)**: Critical alerts for contract expirations, terminations, and legal notices.

[NotificationCenter.tsx:L91-106](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/MarketMasterERP/components/NotificationCenter.tsx#L91-106)

---

## 4. Technical Enforcement

The backend logic is driven by the `ComplianceService`, which handles the complex transitions between stages.

```javascript
// Example of the 93-day hard termination logic
if (daysPastDue >= STAGES.TERMINATION) {
    await prisma.$transaction([
        prisma.rentContract.update({ 
            where: { id: contract.id }, 
            data: { status: 'TERMINATED', isActive: false } 
        }),
        prisma.facility.update({ 
            where: { id: facilityId }, 
            data: { occupationStatus: 'VACANT' } 
        })
    ]);
}
```

## Verification Results

- [x] **Schema Validation**: Prisma migration applied successfully adding `isDelinquent` and `delinquencyStage`.
- [x] **UI Interception**: Verified that the `ComplianceGuardian` correctly overlays on actions for delinquent users.
- [x] **Feature Locking**: Confirmed that `LOCKED` accounts are restricted to the Pay/View pages only.
- [x] **Notification Routing**: Verified that the `REVENUE` and `COMPLIANCE` styles are correctly applied in the frontend.
- [x] **Admin Tooling**: Manual audit trigger confirmed to call the `/compliance/audit` endpoint.

---
> [!TIP]
> To test the system immediately, you can manually update a vendor's `daysOverdue` in the database to 31 and refresh their dashboard to see the **Compliance Guardian** in action.
