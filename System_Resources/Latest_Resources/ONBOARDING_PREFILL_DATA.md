# Onboarding Prefilled Data Categorization

This document outlines the data that is prefilled during the Vendor and Supplier onboarding processes, categorized by their editability (Locked vs. Unlocked).

## 1. Vendor Onboarding (Setup Shop)

| Data Field | Source | Category | Rationale |
| :--- | :--- | :--- | :--- |
| **Market Name** | Selected Market | **Locked** | User selects the market; the name is immutable for that session. |
| **Monthly Rent** | Market/Stall Config | **Locked** | Standardized rates are pre-defined by the Market Authority to prevent fraud. |
| **Maintenance Fee** | Market Config | **Locked** | Set by market administration. |
| **User Full Name** | User Profile | **Locked** | Fetched from registration; changes require a profile update. |
| **Email / Phone** | User Account | **Locked** | Verified during registration. |
| **Stall Number** | Market Allocation | **Locked/Unlocked** | **Locked** if pre-allocated; **Unlocked** if suggesting a preferred stall. |
| **Shop Name** | User Input | **Unlocked** | Vendors should be free to name their business. |
| **Tax ID Number (TIN)**| User Input | **Unlocked** | Must be provided and verified. |
| **Bank/MM Details** | User Input | **Unlocked** | Editable for payment settlement flexibility. |

## 2. Supplier Onboarding (Setup Profile)

| Data Field | Source | Category | Rationale |
| :--- | :--- | :--- | :--- |
| **Business Name** | User Input | **Unlocked** | Suppliers define their trade name. |
| **Business Type** | User Input | **Unlocked** | Customizable (Wholesale, Retail, etc.). |
| **Tax ID Number (TIN)**| User Input | **Unlocked** | Required for compliance. |
| **Bank/MM Details** | User Input | **Unlocked** | Vital for automated B2B settlements. |
| **Supplier Code** | System Gen | **Locked** | Auto-generated standardized identifier (`SUP-YYYYMMDD-XXXX`). |

## 3. System Identifiers (All Roles)

| Data Field | Category | Rationale |
| :--- | :--- | :--- |
| **Unique Codes** | **Locked** | Generated via `identifier.js` for system-wide tracking. |
| **KYC Status** | **Locked** | Updated only by system verification or admin review. |
| **Onboarding Date** | **Locked** | Timestamped at creation. |

> [!TIP]
> **Implementation Note for Frontend**:
> Before rendering the onboarding form, call `GET /api/markets/:id` to pre-fetch `averageRent` and `securityDeposit` to display them in the read-only locked fields.
