# Registry API Stabilization & Permission Fix

This plan addresses persistent 403 Forbidden and 500 Internal Server Errors in the MarketMaster ERP registry modules.

## User Review Required

> [!IMPORTANT]
> **Database Schema Alignment**: Some Prisma relations (like `Invitation.marketScope`) are conceptually present in code but missing from the `schema.prisma` definition. I will resolve this by fetching related data manually in controllers or correcting the relation paths to existing models.

## Proposed Changes

### Core Middleware & Security
#### [MODIFY] [admin.middleware.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/middleware/admin.middleware.js)
- Add diagnostic logging to identify role mismatches during 403 errors.
- Ensure the middleware correctly handles both PascalCase (`SuperAdmin`) and Uppercase (`SUPER_ADMIN`) role names if they vary in the database.

#### [MODIFY] [scope.middleware.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/middleware/scope.middleware.js)
- Add a fallback for SuperAdmins who might not have a `marketId` assigned but require global access.

---

### Registry Repositories & Services
#### [MODIFY] [admin.repository.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/repositories/admin.repository.js)
- Fix invalid Prisma relations: Change `marketScope` to `marketMaster.market`.
- Fix invalid field: Change `where.marketScopeId` to `where.marketMaster.marketId`.
- Enrich response with proper nested data for the User Registry table.

#### [MODIFY] [vendor.service.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/services/vendor.service.js)
- Refine data mapping to ensure `primaryMarket` object is never undefined (default to empty object or clear indicator).
- Add error handling for edge cases in the Unified Stakeholder structure.

---

### Controller Fixes
#### [MODIFY] [admin.onboarding.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/admin.onboarding.controller.js)
- Remove invalid `include: { marketScope: true }` from `getPendingRequests`.
- Map invitation market data using the `marketScopeId` field to fetch display names.

#### [MODIFY] [notification.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/notification.controller.js) & [notification.service.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/services/notification.service.js)
- Audit for invalid relations and missing error handling in the list view.

## Open Questions

- **Role Naming Convention**: Are there any users currently in the DB with role names like `SUPER_ADMIN` (uppercase) instead of `SuperAdmin`? I will implement a flexible check to be safe.
- **Global Filter**: Should the `marketId` from the global filter strictly override the user's jurisdictional scope, or only filter within it? (Current logic assumes SuperAdmin can see everything, others are restricted to their scope).

## Verification Plan

### Automated Tests
- Run `npm run test` (if available) to verify core service logic.
- Execute targeted integration tests for `/api/admin/users` and `/api/vendors`.

### Manual Verification
1. Login as SuperAdmin.
2. Navigate to Market Registry, User Registry, and Vendor Registry.
3. Verify that tables load without 403 or 500 errors.
4. Verify that the "Primary Market" column is populated correctly.
5. Apply the Global Market Filter and ensure the table data updates accordingly.
