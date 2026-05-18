# File Tree: MMIS-AFRIKA

**Generated:** 5/18/2026, 3:44:17 PM
**Root Path:** `c:\FTS\NovoRepo_FOITS\MMIS-AFRIKA`

```
├── MarketMasterApi-dev
│   ├── .github
│   │   └── workflows
│   │       └── deploy-backend-dev.yml
│   ├── prisma
│   │   ├── data
│   │   │   ├── geography_data.json
│   │   │   ├── kabale_vendors.json
│   │   │   ├── nakasero_owino_data.json
│   │   │   ├── roles.json
│   │   │   └── users.json
│   │   ├── migrations
│   │   │   ├── 20251204112652_init_new_schema
│   │   │   │   └── migration.sql
│   │   │   ├── 20251204123557_update_invitation_type
│   │   │   │   └── migration.sql
│   │   │   ├── 20251209084342_updated_invitation_status
│   │   │   │   └── migration.sql
│   │   │   ├── 20260121070750_add_user_registration_type
│   │   │   │   └── migration.sql
│   │   │   ├── 20260401171814_remove_unnecessary_indexes_for_write_performance
│   │   │   │   └── migration.sql
│   │   │   ├── 20260421115044_add_invoice_generation
│   │   │   │   └── migration.sql
│   │   │   ├── 20260421130000_add_invoice_generation_billing
│   │   │   │   └── migration.sql
│   │   │   ├── 20260421140000_finalize_invoice_generation_alters
│   │   │   │   └── migration.sql
│   │   │   ├── 20260423160000_add_flutterwave_payment_attempts
│   │   │   │   └── migration.sql
│   │   │   ├── 20260427_add_vendor_shops_relationship
│   │   │   │   └── migration.sql
│   │   │   ├── 20260429071324_update_shop_schema
│   │   │   │   └── migration.sql
│   │   │   └── migration_lock.toml
│   │   ├── seeds
│   │   │   ├── 00_geography_setup.ts
│   │   │   ├── 01_roles_setup.ts
│   │   │   ├── 02_users_setup.ts
│   │   │   ├── 03_nakasero_owino.ts
│   │   │   ├── 04_kabale_infrastructure.ts
│   │   │   ├── 05_kabale_vendors.ts
│   │   │   └── 06_kabale_shops.ts
│   │   ├── MM_DB_BK_9th_FEB_2026_v2.sql
│   │   ├── flutterwave_forward_patch.sql
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── truncate_all_tbls_query.sql
│   ├── scripts
│   │   ├── assign-vendor-roles.js
│   │   ├── check-members.js
│   │   ├── check-payment-data.js
│   │   ├── check-phase5-status.js
│   │   ├── check-vendor-payments.js
│   │   ├── check_all_pseudo.js
│   │   ├── check_gate_masters.js
│   │   ├── check_roles.js
│   │   ├── create-superuser.js
│   │   ├── debug-db.js
│   │   ├── debug-shop.js
│   │   ├── extract_excel.js
│   │   ├── find-missing-vendors.js
│   │   ├── import_vendors.ts
│   │   ├── test-vendor-api.js
│   │   ├── test-vendor-ops.js
│   │   ├── test_staff_creation.js
│   │   └── tsconfig.json
│   ├── src
│   │   ├── constants
│   │   │   ├── market.constant.js
│   │   │   └── role.constant.js
│   │   ├── controllers
│   │   │   ├── auth.controller.js
│   │   │   ├── billing.controller.js
│   │   │   ├── city.controller.js
│   │   │   ├── dashboard.controller.js
│   │   │   ├── market.controller.js
│   │   │   ├── marketGate.controller.js
│   │   │   ├── marketLevel.controller.js
│   │   │   ├── marketSection.controller.js
│   │   │   ├── notification.controller.js
│   │   │   ├── payment-attempt.controller.js
│   │   │   ├── payment-ops.controller.js
│   │   │   ├── payment.controller.js
│   │   │   ├── product.controller.js
│   │   │   ├── refund.controller.js
│   │   │   ├── shop.controller.js
│   │   │   ├── staff.controller.js
│   │   │   ├── token.controller.js
│   │   │   ├── vendor.controller.js
│   │   │   └── vendor.onboarding.controller.js
│   │   ├── errors
│   │   │   └── app.errors.js
│   │   ├── middleware
│   │   │   ├── admin.middleware.js
│   │   │   ├── auth.middleware.js
│   │   │   ├── errorHandler.middleware.js
│   │   │   ├── rbac.middleware.js
│   │   │   ├── superadmin.middleware.js
│   │   │   └── validate.middleware.js
│   │   ├── repositories
│   │   │   ├── city.repository.js
│   │   │   ├── gate-counter-staff.repository.js
│   │   │   ├── market.repository.js
│   │   │   ├── marketGate.repository.js
│   │   │   ├── marketLevel.repository.js
│   │   │   ├── marketSection.repository.js
│   │   │   └── shop.repository.js
│   │   ├── routes
│   │   │   ├── auth.routes.js
│   │   │   ├── cities.routes.js
│   │   │   ├── dashboard.routes.js
│   │   │   ├── index.js
│   │   │   ├── market.route.js
│   │   │   ├── marketGate.routes.js
│   │   │   ├── marketLevel.routes.js
│   │   │   ├── marketSection.routes.js
│   │   │   ├── notification.routes.js
│   │   │   ├── payment.routes.js
│   │   │   ├── product.routes.js
│   │   │   ├── shop.routes.js
│   │   │   ├── staff.routes.js
│   │   │   ├── token.routes.js
│   │   │   └── vendor.routes.js
│   │   ├── services
│   │   │   ├── billing.service.js
│   │   │   ├── city.service.js
│   │   │   ├── email.service.js
│   │   │   ├── emailTemplate.service.js
│   │   │   ├── flutterwave.service.js
│   │   │   ├── gateCounter.service.js
│   │   │   ├── market.service.js
│   │   │   ├── marketGate.service.js
│   │   │   ├── marketLevel.service.js
│   │   │   ├── marketSection.service.js
│   │   │   ├── payment-attempt.service.js
│   │   │   ├── payment-receipt.service.js
│   │   │   ├── payment.service.js
│   │   │   ├── product.service.js
│   │   │   ├── refund.service.js
│   │   │   ├── shop.service.js
│   │   │   └── vendor.service.js
│   │   ├── shared
│   │   │   └── prisma.js
│   │   ├── templates
│   │   │   └── email_template.hbs
│   │   ├── utils
│   │   │   ├── pdf
│   │   │   │   └── invoice.jsx
│   │   │   ├── ApiResponse.util.js
│   │   │   ├── Pagination.util.js
│   │   │   ├── asyncHandler.util.js
│   │   │   ├── index.js
│   │   │   ├── product.validation.js
│   │   │   ├── rbac.util.js
│   │   │   ├── simplePdf.js
│   │   │   └── validation.js
│   │   ├── validations
│   │   │   ├── auth.validation.js
│   │   │   ├── create-market.validation.js
│   │   │   ├── gate-counter-staff.validation.js
│   │   │   ├── index.js
│   │   │   ├── market.validation.js
│   │   │   ├── marketGate.validation.js
│   │   │   ├── marketLevel.validation.js
│   │   │   ├── marketSection.validation.js
│   │   │   └── shop.validation.js
│   │   ├── index.js
│   │   └── prisma.js
│   ├── .env.example
│   ├── .gitignore
│   ├── README.md
│   ├── erp-bimotion.sql
│   ├── package-lock.json
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── pnpm-workspace.yaml
│   ├── prisma.config.ts
│   ├── products_bulk_import.csv
│   ├── test_edit_shop.js
│   ├── tmp_schema_fix.js
│   └── tsconfig.json
├── MarketMasterERP-dev
│   ├── .github
│   │   └── workflows
│   │       └── deploy-frontend-dev.yml
│   ├── .specstory
│   │   └── .what-is-this.md
│   ├── common
│   │   └── marketRegistry.ts
│   ├── components
│   │   ├── auth
│   │   │   └── AuthPage.tsx
│   │   ├── form
│   │   │   ├── checkbox-field.tsx
│   │   │   ├── date-field.tsx
│   │   │   ├── field-error.tsx
│   │   │   ├── index.ts
│   │   │   ├── input-field.tsx
│   │   │   ├── phone-field.tsx
│   │   │   ├── radio-group-field.tsx
│   │   │   ├── select-field.tsx
│   │   │   ├── submit-button.tsx
│   │   │   └── textarea-field.tsx
│   │   ├── market
│   │   │   ├── GateStaffActionsDropdown.tsx
│   │   │   ├── GateStaffModal.tsx
│   │   │   ├── MarketDetails.tsx
│   │   │   ├── MarketLevelActionDropdown.tsx
│   │   │   ├── MarketLevelFacilityPill.tsx
│   │   │   ├── MarketLevelModal.tsx
│   │   │   ├── MarketLevels.tsx
│   │   │   ├── MarketList.tsx
│   │   │   ├── MarketModal.tsx
│   │   │   └── MarketRegistry.tsx
│   │   ├── onboarding
│   │   │   ├── KabaleAccountClaim.tsx
│   │   │   ├── OnboardingWizard.tsx
│   │   │   ├── VendorFacilitySetup.tsx
│   │   │   └── VendorShopSetup.tsx
│   │   ├── payments
│   │   │   ├── admin
│   │   │   │   ├── AdminBillingInvoicesPage.tsx
│   │   │   │   ├── AdminBillingOverviewPage.tsx
│   │   │   │   ├── AdminOfflinePaymentsPage.tsx
│   │   │   │   ├── AdminOnlinePaymentsPage.tsx
│   │   │   │   ├── AdminReconciliationPage.tsx
│   │   │   │   └── AdminRefundsPage.tsx
│   │   │   ├── vendor
│   │   │   │   ├── VendorInvoicesPage.tsx
│   │   │   │   ├── VendorOfflinePaymentProofPage.tsx
│   │   │   │   ├── VendorPayRentPage.tsx
│   │   │   │   ├── VendorPaymentHistoryPage.tsx
│   │   │   │   ├── VendorPaymentResultPage.tsx
│   │   │   │   └── VendorPaymentsOverview.tsx
│   │   │   └── PaymentSectionPlaceholder.tsx
│   │   ├── shop
│   │   │   ├── ShopActionsDropdown.tsx
│   │   │   ├── ShopCard.tsx
│   │   │   ├── ShopDetails.tsx
│   │   │   ├── ShopModal.tsx
│   │   │   ├── ShopSkeleton.tsx
│   │   │   └── ShopsModule.tsx
│   │   ├── ui
│   │   │   ├── ButtonLegacy.tsx
│   │   │   ├── CardLegacy.tsx
│   │   │   ├── DataGrid.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── InputLegacy.tsx
│   │   │   ├── alert-dialog.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── calendar.tsx
│   │   │   ├── card.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── command.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input-group.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── phone-input.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── radio-group.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── select.tsx
│   │   │   ├── spinner.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── textarea.tsx
│   │   │   └── tooltip.tsx
│   │   ├── AIChatbot.tsx
│   │   ├── AddVendorModal.tsx
│   │   ├── AdminPaymentDashboard.tsx
│   │   ├── AssetManagementModule.tsx
│   │   ├── BulkUploadModal.tsx
│   │   ├── DashboardLayout.tsx
│   │   ├── FinancialsModule.tsx
│   │   ├── GateManagementModule.tsx
│   │   ├── GateStaffManagement.tsx
│   │   ├── GateTerminal.tsx
│   │   ├── InviteMarketMaster.tsx
│   │   ├── KYCModule.tsx
│   │   ├── LandingPage.tsx
│   │   ├── MarketAdminApplicationForm.tsx
│   │   ├── MyShopModule.tsx
│   │   ├── NotificationCenter.tsx
│   │   ├── OrdersModule.tsx
│   │   ├── PaymentGateway.tsx
│   │   ├── PendingApprovalsModule.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductDetailsModal.tsx
│   │   ├── ProductForm.tsx
│   │   ├── ProfileSettings.tsx
│   │   ├── QRModule.tsx
│   │   ├── SetGateCounterPassword.tsx
│   │   ├── SetMarketMasterPassword.tsx
│   │   ├── SetVendorPassword.tsx
│   │   ├── SupplierApplicationForm.tsx
│   │   ├── SuppliersNetwork.tsx
│   │   ├── SupplyRequisitions.tsx
│   │   ├── TicketSystem.tsx
│   │   ├── UserApplications.tsx
│   │   ├── UserManagementModule.tsx
│   │   ├── UserProfile.tsx
│   │   ├── VendorApplicationForm.tsx
│   │   ├── VendorDetailsModal.tsx
│   │   ├── VendorKYCForm.tsx
│   │   ├── VendorModule.tsx
│   │   ├── VendorPaymentDashboard.tsx
│   │   └── VendorTable.tsx
│   ├── contexts
│   │   └── market-selection.tsx
│   ├── gateway
│   │   ├── auth
│   │   │   ├── auth.api.ts
│   │   │   └── auth.query.ts
│   │   ├── market
│   │   │   ├── market.api.ts
│   │   │   ├── market.mutation.ts
│   │   │   ├── market.query.ts
│   │   │   └── useMarket.ts
│   │   ├── shop
│   │   │   ├── shop.api.ts
│   │   │   ├── shop.mutation.ts
│   │   │   ├── shop.query.ts
│   │   │   └── useShop.ts
│   │   ├── vendor
│   │   │   ├── vendor.api.ts
│   │   │   ├── vendor.mutation.ts
│   │   │   └── vendor.query.ts
│   │   └── api.ts
│   ├── lib
│   │   ├── regex.ts
│   │   └── utils.ts
│   ├── services
│   │   ├── api.ts
│   │   ├── authTest.ts
│   │   └── mockPayments.ts
│   ├── types
│   │   ├── market
│   │   │   ├── dto.ts
│   │   │   ├── request.ts
│   │   │   └── response.ts
│   │   ├── shop
│   │   │   ├── dto.ts
│   │   │   └── request.ts
│   │   ├── user
│   │   │   └── dto.ts
│   │   ├── vendor
│   │   │   ├── dto.ts
│   │   │   └── request.ts
│   │   ├── base.ts
│   │   └── ui.ts
│   ├── .gitignore
│   ├── App.tsx
│   ├── README.md
│   ├── components.json
│   ├── constants.ts
│   ├── index.html
│   ├── index.tsx
│   ├── metadata.json
│   ├── package-lock.json
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── products_bulk_import.csv
│   ├── style.css
│   ├── tsconfig.json
│   ├── types.ts
│   ├── vite-env.d.ts
│   └── vite.config.ts
└── FileTree.json
```

---
