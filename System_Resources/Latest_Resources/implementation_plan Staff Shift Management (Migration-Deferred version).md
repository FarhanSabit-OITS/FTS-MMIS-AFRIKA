# Staff Shift Management (Migration-Deferred version)

Implement shift management and real-time "On Duty" tracking using the **existing `PseudoMarketAdmin` model** to avoid immediate database migrations. 

## User Review Required

> [!NOTE]
> As requested, we are deferring the schema migration. All staff (CCTV, Security, etc.) will be categorized under the `PseudoMarketAdmin` entity. 
> Field worker specific roles (CCTV, Cleaner) will be mapped to `SECURITY_ADMIN` or managed via the `specialization` field in the existing model.

## Proposed Changes

### Database Layer (No Schema Changes)
We will leverage the following existing fields in `PseudoMarketAdmin`:
- `role`: (`REVENUE_COLLECTOR`, `SECURITY_ADMIN`, etc.)
- `specialization`: Used to store the sub-role (e.g., "CCTV_MONITOR", "CLEANER").
- `assignedSection`: Link staff to specific market areas.

### Management Logic

#### [NEW] [shift.repository.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/repositories/shift.repository.js)
- *Actually, wait:* Since we are deferring the `Shift` model migration, we will use a **Status-based approach** on the `PseudoMarketAdmin` model if a status field exists, OR we will implement the `Shift` repository as a **Dynamic Model** if you want to proceed with the `Shift` table.
- **Clarification**: If we "make migrations later", we cannot create the `Shift` table yet. I will implement a **Virtual Shift Tracking** or simply update a `status` JSON field in the `PseudoMarketAdmin` metadata for now.

### Backend Implementation

#### [NEW] [shift.service.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/services/shift.service.js)
- `checkIn`: Updates the `metadata` or specific status field for the staff member in the `PseudoMarketAdmin` table.
- `checkOut`: Resets the status.

#### [NEW] [shift.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/shift.controller.js)
- `POST /api/shifts/check-in`
- `POST /api/shifts/check-out`

#### [MODIFY] [market.repository.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/repositories/market.repository.js)
- Update `getMarketStats` to check for active "On Duty" status within the `PseudoMarketAdmin` records (filtering by metadata or specialization).

## Verification Plan

### Automated Tests
- Verify that updating a `PseudoMarketAdmin` specialization to "CCTV" and setting them to "On Duty" reflects in the dashboard.

### Manual Verification
- Confirm the Market Master can see the full list of Pseudo-Admins (scoped by market) and their current duty status.
