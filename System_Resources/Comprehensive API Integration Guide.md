# MMIS Platform: Comprehensive API Integration Guide

This guide is for frontend developers integrating the MarketMaster ERP with the Backend API.

## 1. Authentication Flow
- **Token Storage**: Store the `accessToken` in `localStorage` as `mmis_token`.
- **Interceptors**: Use the interceptors in `services/api.ts` to automatically attach the `Bearer` token.
- **Onboarding Trigger**: After login, if `response.data.data.needsOnboarding` is `true`, redirect the user to the `/onboarding` wizard.

## 2. Global Response Conventions

### The "Double .data" Caveat
The backend wraps all successful responses in an `ApiResponse` object. Combined with Axios's own `data` wrapper, the actual payload is often at:
```typescript
const payload = response.data.data;
```
Always check the `ApiService` implementation in `api.ts` for how it handles this.

### Error Handling
Errors follow this structure:
```json
{
  "success": false,
  "message": "Human readable error",
  "errors": [] // Optional validation details
}
```

## 3. Onboarding Endpoints (Hardened)

### Vendor Shop Setup
**Endpoint**: `POST /api/vendors/setup-shop`
**Format**: `multipart/form-data`
**Key Fields**:
- `marketId`: UUID (fetch from `ApiService.markets.list()`)
- `shopName`: String
- `taxIdNumber`: String (10-digit TIN)
- `tinDocument`: File (PDF/Image)
- `levelId`: (Optional) UUID for the floor

### Supplier Profile Setup
**Endpoint**: `POST /api/suppliers/setup-profile`
**Format**: `multipart/form-data`
**Key Fields**:
- `businessName`: String
- `businessType`: String
- `taxIdNumber`: String
- `tinDocument`: File

## 4. Prefill & Discovery
Use the `ApiService.markets` namespace to prefill dropdowns:
- `ApiService.markets.list()`: Gets all available markets.
- `ApiService.markets.getDetails(id)`: Gets levels, sections, and average rent for a specific market.

## 5. Common Pitfalls
- **Multipart Headers**: When using `FormData`, Axios handles the boundary automatically. Do NOT manually set `Content-Type` to `multipart/form-data` without the boundary (the `ApiService` methods handle this correctly).
- **Public Routes**: Endpoints like `/api/markets` are public and do not strictly require a token, but will return more relevant data if one is provided.
- **Validation Errors**: If you get a `400 Validation error`, check the `errors` array in the response for field-specific Zod issues.

## 6. CRUDS & Prefill Registry

| Resource | Base Endpoint | Prefill Dependency |
| :--- | :--- | :--- |
| **Cities** | `/api/cities` | None (Initial Seeding) |
| **Markets** | `/api/markets` | `cityId` |
| **Levels** | `/api/markets/:id/levels` | `marketId` |
| **Sections** | `/api/markets/:id/sections` | `levelId`, `marketId` |
| **Shops** | `/api/shops` | `marketId`, `sectionId` |
| **Vendors** | `/api/vendors` | `marketId` (Primary Market) |
| **Suppliers** | `/api/suppliers` | None (Regional/Global) |
| **Products** | `/api/products` | `vendorId`, `categoryId` |
| **Staff** | `/api/market/staff` | `marketId`, `sectionId` |

## 7. Financial Terms & Rent Control
- **Automatic Enforcement**: During vendor onboarding (`setup-shop`), the `monthlyRent` field is **Locked**. The backend strictly fetches the `averageRent` from the selected market registry.
- **Form Logic**: Frontend should display the rent as a "Read Only" prefilled field. Any value sent in the payload for `monthlyRent` during onboarding will be ignored by the backend in favor of the registry value.
- **Admin Overrides**: Custom rent adjustments can only be performed by Market Masters or SuperAdmins via the `RentContract` module after onboarding is complete.

## 8. Staff Management (Counter & Stock)
The platform supports specialized pseudo-market admins for gate and stock operations.

### Gate Counters
- **Endpoint**: `/api/market/staff/gate-counters`
- **Role**: Handles gate entry/exit tokens and visitor passes.
- **Onboarding**: Created by Market Masters. Requires `name`, `email`, `password`, and `marketId`.

### Stock Counters
- **Endpoint**: `/api/market/staff/stock-counters`
- **Role**: Handles inventory verification, delivery matching, and stock movement tokens.
- **Onboarding**: Created by Market Masters. Can be scoped to a specific `sectionId` (Optional).
- **Instructions**: Ensure the `sectionId` is fetched via `/api/markets/:id/sections` to provide a filtered list of blocks/areas for assignment.

