# MarketMasterApi Documentation

This document provides a comprehensive overview of all API endpoints available in the MarketMasterApi.

## Base URL
`{{baseURL}}/api`

## Authentication
Most endpoints require a JWT Bearer Token in the `Authorization` header.
`Authorization: Bearer {{bearer_token}}`

---

## 1. Authentication (`/auth`)

| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| POST | `/auth/login` | Authenticate user and get token | None |
| POST | `/auth/register` | Register a new user | None |
| GET | `/auth/me` | Get current user profile and permissions | Authenticated |
| POST | `/auth/update-profile` | Update profile info | Authenticated |
| POST | `/auth/change-password` | Change password | Authenticated |
| POST | `/auth/forgot-password` | Request password reset | None |
| POST | `/auth/reset-password` | Reset password using token | None |
| GET | `/auth/verify-email` | Verify email using token | None |

---

## 2. Facility Management

### Markets (`/markets`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/markets` | List all markets | None |
| GET | `/markets/:id` | Get market details | None |
| POST | `/markets` | Create a new market | SuperAdmin |
| PUT | `/markets/:id` | Update a market | SuperAdmin |
| DELETE | `/markets/:id` | Delete a market | SuperAdmin |

### Shops (`/shops`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/shops` | List all shops (with filters) | Authenticated |
| GET | `/shops/:id` | Get shop details | Authenticated |
| POST | `/shops` | Create a new shop | Admin |
| PUT | `/shops/:id` | Update a shop | Admin |
| DELETE | `/shops/:id` | Delete a shop | Admin |

### Stalls (`/stalls`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/stalls` | List all stalls | Authenticated |
| GET | `/stalls/:id` | Get stall details | Authenticated |
| POST | `/stalls` | Create a new stall | Admin |
| PUT | `/stalls/:id` | Update a stall | Admin |
| DELETE | `/stalls/:id` | Delete a stall | Admin |

### Market Gates (`/marketGates`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/marketGates` | List all gates | Authenticated |
| GET | `/marketGates/:id` | Get gate details | Authenticated |
| POST | `/marketGates` | Create a new gate | Admin |
| PUT | `/marketGates/:id` | Update a gate | Admin |
| DELETE | `/marketGates/:id` | Delete a gate | Admin |

---

## 3. Access Control & Operations

### QR Codes (`/qrcodes`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/qrcodes` | List generated QR codes | Authenticated |
| POST | `/qrcodes/generate` | Generate a new access QR | Admin/Staff |
| POST | `/qrcodes/scan` | Scan and validate a QR code | Staff |

### Gate Operations (`/gateOperations`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/gateOperations` | List gate activity logs | Admin |
| POST | `/gateOperations/log` | Log an entry/exit event | Staff |

### Market Tokens (`/market/tokens`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| POST | `/market/tokens/entry` | Issue a new entry token | Staff |
| GET | `/market/tokens/:code` | Get token details | Staff |
| POST | `/market/tokens/dispatch` | Record stock dispatch | Staff |
| POST | `/market/tokens/exit` | Record exit | Staff |

---

## 4. Stakeholders & Compliance

### Vendors (`/vendors` & `/superadmin/vendors`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/superadmin/vendors` | List all vendors | Admin |
| POST | `/superadmin/vendors/:id/approve` | Approve vendor | Admin |
| POST | `/superadmin/vendors/:id/reject` | Reject vendor | Admin |
| POST | `/vendors/setup-shop` | Self-setup shop (wizard) | Vendor |

### Suppliers (`/superadmin/suppliers`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/superadmin/suppliers` | List all suppliers | Admin |
| POST | `/superadmin/suppliers` | Create a supplier | Admin |
| PUT | `/superadmin/suppliers/:id` | Update a supplier | Admin |
| DELETE | `/superadmin/suppliers/:id` | Delete a supplier | Admin |

### Deliveries (`/deliveries`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/deliveries` | List all deliveries | Authenticated |
| POST | `/deliveries` | Create a new delivery record | Authenticated |
| PUT | `/deliveries/:id` | Update delivery status | Admin |

### KYC (`/kyc`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| POST | `/kyc/submit` | Submit KYC data | Authenticated |
| GET | `/kyc/:stakeholderId` | Get KYC status/details | Authenticated |
| PUT | `/kyc/:stakeholderId/review` | Review KYC submission | Admin |

### Documents (`/documents`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| POST | `/documents/upload` | Upload a document (TIN/ID) | Authenticated |
| GET | `/documents` | List uploaded documents | Authenticated |

---

## 5. Finance & Contracts

### Rent Contracts (`/rentContracts`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/rentContracts` | List all contracts | Admin |
| POST | `/rentContracts` | Create a new contract | Admin |
| PUT | `/rentContracts/:id` | Update contract | Admin |
| POST | `/rentContracts/:id/terminate` | Terminate contract | Admin |

### Payments (`/payments`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/payments/summary` | Get payment overview | Authenticated |
| GET | `/payments/history` | Get payment history | Authenticated |
| POST | `/payments/rent/record` | Record a rent payment | Admin |

---

## 6. Miscellaneous

### Notifications (`/notifications`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/notifications` | List notifications | Authenticated |
| PATCH | `/notifications/:id/read` | Mark as read | Authenticated |

### Cities (`/cities`)
| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| GET | `/cities` | List available cities | None |
