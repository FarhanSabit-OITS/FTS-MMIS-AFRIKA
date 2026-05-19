# Implementation Plan: Admin Onboarding System

This plan outlines the implementation of a secure, invitation-based onboarding process for administrators (Super Admin, Market Masters, etc.). This ensures that administrative access is tightly controlled via unique, time-limited links.

## User Review Required

> [!IMPORTANT]
> - **Credential Delivery**: Temporary passwords will be included in the invitation email for seamless access.
> - **Identity Verification (Trust-Handshake)**: For manually created accounts, the recipient must provide a physical 'Onboarding Code' issued by the **Market Authority** to activate their digital identity.
> - **Market Authority (MA) Role**: Introducing the MA (Maintenance Authority) as a local stakeholder responsible for verifying personnel identities, shop ownership, and employment status.
> - **Email Domain Enforcement**: Market Masters **must** use official government-provided domains (e.g., `@mmis.ug`).

## Proposed Changes

### Database Layer
#### [MODIFY] [schema.prisma](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/prisma/schema.prisma)
- Refine existing `Invitation` model if needed to support `AdminLevel` and `TTL` specifically for new onboarding. (Current structure is already quite advanced).

---

### Backend (AdminMasterAPI)

#### [NEW] [admin.onboarding.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/admin.onboarding.controller.js)
- `generateInvitation`: Supports selecting from an **Assigned Market Admin List** (Name, Email, Market, Join Date) or manual entry.
- `verifyIdentity`: Handles the 'Trust-Handshake' code verification for new admins.
- `activationTask`: Allows Market Authorities to verify and "Unlock" a provisional admin account after validating physical documents.
- `generateHandshakeCode`: Secure utility for MAs to generate the physical code for the admin.

#### [NEW] [admin.onboarding.routes.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/routes/admin.onboarding.routes.js)
- `POST /api/admin/onboarding/invite`: (SuperAdmin) - Temporary password sent to official email.
- `POST /api/admin/onboarding/verify-handshake`: (Provisional Admin) - Validates the physical code from MA.
- `POST /api/admin/ma/generate-code`: (Market Authority) - Generates the physical activation code.
- `POST /api/admin/onboarding/apply`: (Public) - New Market Admin application endpoint.

#### [NEW] [admin.application.controller.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/controllers/admin.application.controller.js)
- `submitApplication`: Handles the `@mmis.ug` email check and stores the application for Super Admin review.
- `reviewApplication`: Allows Super Admin to approve/reject.

#### [MODIFY] [email.service.js](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/src/services/email.service.js)
- `sendAdminInvitationEmail`: New method to send the invitation link with professional branding.

---

### Frontend (MarketMasterERP)

#### [NEW] [AdminInvitationModal.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/onboarding/AdminInvitationModal.tsx)
- UI for Super Admins with two tabs: **"Invite from Registry"** and **"Manual Entry"**.
- Registry tab displays assigned market admins with Name/Email/Market/Action.

#### [MODIFY] [TicketSystem.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/TicketSystem.tsx)
- Add **"MA Security" tab** (visible only to Market Authority role).
- Features: **"Issue Activation Code"**, **"Emergency Account Lock"**, and **"Transfer Request"**.

#### [NEW] [AdminPasswordSetup.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/auth/AdminPasswordSetup.tsx)
- Dedicated landing page for the invitation link.
- Enforces strong password rules.

#### [MODIFY] [App.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/App.tsx)
- Add routing/view logic for `ADMIN_PASSWORD_SETUP`.

#### [MODIFY] [MarketAdminApplicationForm.tsx](file:///c:/Users/NEPTUNE%20TECH/OneDrive/Desktop/UGANDA%20MMIS%20REPOS/MarketMasterApi/marketmastererp/components/MarketAdminApplicationForm.tsx)
- Update validation to enforce `@mmis.ug` domain.
- Connect to the new `/api/admin/onboarding/apply` endpoint.

## Admin Lifecycle & Risk Management (Market Authority Assisted)

The **Market Authority (MA)** acts as the local "Ground Truth" to mitigate system flaws and ensure continuity.

| Event | Impact | Secured Mitigation Strategy | **Interim Continuity** (Who handles it?) |
| :--- | :--- | :--- | :--- |
| **Transfer** | Data leakage. | **MA Verification**: The MA of the *Target* market must "Accept" the incoming admin. Sessions for the *Source* market are revoked. | **Pseudo-Admins/Staff**: Revenue Collectors & Security Admins maintain operations while the new Master is verified. |
| **Resignation** | Unauthorized access. | **Local Kill-Switch**: The MA triggers an "Emergency Lock", confirmed by Super Admin. | **Market Authority (Global)**: The MA stakeholder account has read-only/emergency override for their jurisdiction. |
| **Sudden Death** | Lockout. | **Proxy Authority**: The MA uses the **Support Module** to request a transfer from the Super Admin. | **Designated Deputy**: Systems allow a "Deputy" (from Staff) to perform core gate/tax tasks until a new appointment. |
| **Identity Theft** | Impersonation. | **Biometric/NIN Handshake**: New admins must have their NIN verified against the MA's physical records. | **Locked State**: All sensitive settings (Fee changes, Bulk deletions) are locked until the Handshake is complete. |

## Open Questions

- **Support Module Integration**: Should the "Emergency Lock" be a feature inside the current Support Module, or a dedicated "Admin Security" portal for Market Authorities? (Proposed: Dedicated tab for MAs).

## Verification Plan

### Automated Tests
- Postman/Insomnia tests for token generation and expiration.
- Validation logic checks for expired links.

### Manual Verification
1.  **Invite**: Super Admin sends an invite to a test email.
2.  **Verify**: Open the link from the email in an incognito window.
3.  **Onboard**: Set the password and verify the redirect to the login page.
4.  **Login**: Successfully log in with the new admin account.
