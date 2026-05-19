market-master-system/  
├── README.md  
├── docker-compose.yml  
├── .gitignore  
├── .env.example  
├── package.json  
├── turbo.json  
├── .eslintrc.js  
├── .prettierrc  
├──   
├── apps/  
│   ├── web/                          \# Next.js Frontend  
│   │   ├── package.json  
│   │   ├── next.config.js  
│   │   ├── tailwind.config.js  
│   │   ├── tsconfig.json  
│   │   ├── .env.local.example  
│   │   ├── public/  
│   │   │   ├── favicon.ico  
│   │   │   ├── logo.png  
│   │   │   ├── manifest.json  
│   │   │   └── images/  
│   │   │       ├── markets/  
│   │   │       ├── products/  
│   │   │       └── banners/  
│   │   ├── src/  
│   │   │   ├── app/  
│   │   │   │   ├── globals.css  
│   │   │   │   ├── layout.tsx  
│   │   │   │   ├── page.tsx  
│   │   │   │   ├── (auth)/  
│   │   │   │   │   ├── login/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── register/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── mfa-verify/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── forgot-password/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   └── layout.tsx  
│   │   │   │   ├── (dashboard)/  
│   │   │   │   │   ├── layout.tsx  
│   │   │   │   │   ├── page.tsx  
│   │   │   │   │   ├── overview/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── users/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── roles/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── markets/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── shops/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   ├── vendors/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── analytics/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   └── types/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── inventory/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── products/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── categories/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── stock/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── entries/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   ├── movements/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── warehouses/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── suppliers/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── barcode/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── gates/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── entries/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── exits/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── tokens/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── vehicles/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── finance/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── vat/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── payments/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── reports/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── revenue/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── transactions/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── analytics/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── rent/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── payments/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── billing/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   └── payments/  
│   │   │   │   │   │       ├── page.tsx  
│   │   │   │   │   │       ├── methods/  
│   │   │   │   │   │       │   └── page.tsx  
│   │   │   │   │   │       └── gateways/  
│   │   │   │   │   │           └── page.tsx  
│   │   │   │   │   ├── pos/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── sales/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── invoices/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── bills/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── refunds/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── orders/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── customers/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── categories/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── discounts/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── categories/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── rules/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── reports/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── financial/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── revenue/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   ├── vat/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── expenses/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── inventory/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── stock/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   ├── movements/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── suppliers/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── compliance/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── health/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   ├── safety/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── violations/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── operations/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── gates/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   ├── entries/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── exits/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   └── analytics/  
│   │   │   │   │   │       ├── page.tsx  
│   │   │   │   │   │       ├── trends/  
│   │   │   │   │   │       │   └── page.tsx  
│   │   │   │   │   │       ├── predictions/  
│   │   │   │   │   │       │   └── page.tsx  
│   │   │   │   │   │       └── insights/  
│   │   │   │   │   │           └── page.tsx  
│   │   │   │   │   ├── compliance/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── inspections/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── schedule/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── reports/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── violations/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   └── health/  
│   │   │   │   │   │       ├── page.tsx  
│   │   │   │   │   │       ├── monitoring/  
│   │   │   │   │   │       │   └── page.tsx  
│   │   │   │   │   │       └── standards/  
│   │   │   │   │   │           └── page.tsx  
│   │   │   │   │   ├── notifications/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── settings/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── history/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── documents/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── upload/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── reports/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── invoices/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── receipts/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── parking/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── spaces/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── vehicles/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── fees/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── hr/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── employees/  
│   │   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   │   ├── payroll/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── attendance/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── performance/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── notices/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── announcements/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── alerts/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── reviews/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── vendors/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── markets/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── services/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── ai/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── chatbot/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── predictions/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── fraud-detection/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── insights/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── surveillance/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── cameras/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── monitoring/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── security/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── iot/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── devices/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── sensors/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── automation/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── business-centers/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── showrooms/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── factories/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── import-houses/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── search/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── products/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── vendors/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── markets/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── transactions/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── settings/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── profile/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── security/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── notifications/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── system/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── integrations/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   └── help/  
│   │   │   │   │       ├── page.tsx  
│   │   │   │   │       ├── documentation/  
│   │   │   │   │       │   └── page.tsx  
│   │   │   │   │       ├── support/  
│   │   │   │   │       │   └── page.tsx  
│   │   │   │   │       └── faq/  
│   │   │   │   │           └── page.tsx  
│   │   │   │   ├── (vendor)/  
│   │   │   │   │   ├── layout.tsx  
│   │   │   │   │   ├── page.tsx  
│   │   │   │   │   ├── dashboard/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── shop/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── inventory/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── orders/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── settings/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── products/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── request/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── payments/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── rent/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   ├── vat/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── history/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── profile/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   └── notifications/  
│   │   │   │   │       └── page.tsx  
│   │   │   │   ├── (supplier)/  
│   │   │   │   │   ├── layout.tsx  
│   │   │   │   │   ├── page.tsx  
│   │   │   │   │   ├── dashboard/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── orders/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── history/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── products/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   └── manage/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── deliveries/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   └── schedule/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── profile/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   └── payments/  
│   │   │   │   │       └── page.tsx  
│   │   │   │   ├── (customer)/  
│   │   │   │   │   ├── layout.tsx  
│   │   │   │   │   ├── page.tsx  
│   │   │   │   │   ├── markets/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── products/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   │   └── search/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── orders/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── payments/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── profile/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   └── reviews/  
│   │   │   │   │       └── page.tsx  
│   │   │   │   ├── (public)/  
│   │   │   │   │   ├── layout.tsx  
│   │   │   │   │   ├── page.tsx  
│   │   │   │   │   ├── about/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   ├── markets/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── vendors/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── products/  
│   │   │   │   │   │   ├── page.tsx  
│   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │       └── page.tsx  
│   │   │   │   │   ├── contact/  
│   │   │   │   │   │   └── page.tsx  
│   │   │   │   │   └── help/  
│   │   │   │   │       └── page.tsx  
│   │   │   │   ├── api/  
│   │   │   │   │   ├── auth/  
│   │   │   │   │   │   ├── login/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── logout/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── register/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── refresh/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── mfa/  
│   │   │   │   │   │   │   ├── setup/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── verify/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   └── profile/  
│   │   │   │   │   │       ├── route.ts  
│   │   │   │   │   │       └── upload/  
│   │   │   │   │   │           └── route.ts  
│   │   │   │   │   ├── users/  
│   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   │   ├── activate/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── deactivate/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   └── roles/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── markets/  
│   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   │   ├── shops/  
│   │   │   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   │   │   └── \[shopId\]/  
│   │   │   │   │   │   │   │       ├── route.ts  
│   │   │   │   │   │   │   │       └── rents/  
│   │   │   │   │   │   │   │           ├── route.ts  
│   │   │   │   │   │   │   │           └── pay/  
│   │   │   │   │   │   │   │               └── route.ts  
│   │   │   │   │   │   │   ├── vendors/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── analytics/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   └── types/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── inventory/  
│   │   │   │   │   │   ├── products/  
│   │   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── categories/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── barcode/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── qr/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── stock/  
│   │   │   │   │   │   │   ├── entries/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── movements/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── warehouses/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   └── suppliers/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── gates/  
│   │   │   │   │   │   ├── entries/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── exits/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── tokens/  
│   │   │   │   │   │   │   ├── generate/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │   │       └── validate/  
│   │   │   │   │   │   │           └── route.ts  
│   │   │   │   │   │   └── vehicles/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── finance/  
│   │   │   │   │   │   ├── vat/  
│   │   │   │   │   │   │   ├── entries/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── payments/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── reports/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── revenue/  
│   │   │   │   │   │   │   ├── transactions/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── analytics/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── rent/  
│   │   │   │   │   │   │   ├── payments/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── billing/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   └── payments/  
│   │   │   │   │   │       ├── methods/  
│   │   │   │   │   │       │   └── route.ts  
│   │   │   │   │   │       ├── process/  
│   │   │   │   │   │       │   └── route.ts  
│   │   │   │   │   │       └── gateways/  
│   │   │   │   │   │           └── route.ts  
│   │   │   │   │   ├── pos/  
│   │   │   │   │   │   ├── sales/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── invoices/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── bills/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── refunds/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── orders/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── customers/  
│   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   ├── \[id\]/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── categories/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── discounts/  
│   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   ├── categories/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── rules/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── reports/  
│   │   │   │   │   │   ├── financial/  
│   │   │   │   │   │   │   ├── revenue/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── vat/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── expenses/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── inventory/  
│   │   │   │   │   │   │   ├── stock/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── movements/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── suppliers/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── compliance/  
│   │   │   │   │   │   │   ├── health/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── safety/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── violations/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── operations/  
│   │   │   │   │   │   │   ├── gates/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   ├── entries/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── exits/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   └── analytics/  
│   │   │   │   │   │       ├── trends/  
│   │   │   │   │   │       │   └── route.ts  
│   │   │   │   │   │       ├── predictions/  
│   │   │   │   │   │       │   └── route.ts  
│   │   │   │   │   │       └── insights/  
│   │   │   │   │   │           └── route.ts  
│   │   │   │   │   ├── compliance/  
│   │   │   │   │   │   ├── inspections/  
│   │   │   │   │   │   │   ├── schedule/  
│   │   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   │   └── reports/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── violations/  
│   │   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   └── health/  
│   │   │   │   │   │       ├── monitoring/  
│   │   │   │   │   │       │   └── route.ts  
│   │   │   │   │   │       └── standards/  
│   │   │   │   │   │           └── route.ts  
│   │   │   │   │   ├── notifications/  
│   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── settings/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── history/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── documents/  
│   │   │   │   │   │   ├── upload/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── reports/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── invoices/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── receipts/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── parking/  
│   │   │   │   │   │   ├── spaces/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── vehicles/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── fees/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── hr/  
│   │   │   │   │   │   ├── employees/  
│   │   │   │   │   │   │   ├── route.ts  
│   │   │   │   │   │   │   └── \[id\]/  
│   │   │   │   │   │   │       └── route.ts  
│   │   │   │   │   │   ├── payroll/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── attendance/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── performance/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── notices/  
│   │   │   │   │   │   ├── create/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── announcements/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── alerts/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── reviews/  
│   │   │   │   │   │   ├── vendors/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── markets/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── services/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── ai/  
│   │   │   │   │   │   ├── chatbot/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── predictions/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── fraud-detection/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── insights/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── surveillance/  
│   │   │   │   │   │   ├── cameras/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── monitoring/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── security/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── iot/  
│   │   │   │   │   │   ├── devices/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── sensors/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── automation/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── business-centers/  
│   │   │   │   │   │   ├── showrooms/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── factories/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── import-houses/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   ├── search/  
│   │   │   │   │   │   ├── products/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── vendors/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   ├── markets/  
│   │   │   │   │   │   │   └── route.ts  
│   │   │   │   │   │   └── transactions/  
│   │   │   │   │   │       └── route.ts  
│   │   │   │   │   └── websocket/  
│   │   │   │   │       └── route.ts  
│   │   │   │   └── components/  
│   │   │   │       ├── ui/  
│   │   │   │       │   ├── button.tsx  
│   │   │   │       │   ├── input.tsx  
│   │   │   │       │   ├── label.tsx  
│   │   │   │       │   ├── select.tsx  
│   │   │   │       │   ├── textarea.tsx  
│   │   │   │       │   ├── checkbox.tsx  
│   │   │   │       │   ├── radio-group.tsx  
│   │   │   │       │   ├── switch.tsx  
│   │   │   │       │   ├── slider.tsx  
│   │   │   │       │   ├── dropdown-menu.tsx  
│   │   │   │       │   ├── popover.tsx  
│   │   │   │       │   ├── toast.tsx  
│   │   │   │       │   ├── dialog.tsx  
│   │   │   │       │   ├── sheet.tsx  
│   │   │   │       │   ├── table.tsx  
│   │   │   │       │   ├── card.tsx  
│   │   │   │       │   ├── badge.tsx  
│   │   │   │       │   ├── avatar.tsx  
│   │   │   │       │   ├── progress.tsx  
│   │   │   │       │   ├── tabs.tsx  
│   │   │   │       │   ├── accordion.tsx  
│   │   │   │       │   ├── alert.tsx  
│   │   │   │       │   ├── alert-dialog.tsx  
│   │   │   │       │   ├── breadcrumb.tsx  
│   │   │   │       │   ├── calendar.tsx  
│   │   │   │       │   ├── chart.tsx  
│   │   │   │       │   ├── command.tsx  
│   │   │   │       │   ├── context-menu.tsx  
│   │   │   │       │   ├── data-table.tsx  
│   │   │   │       │   ├── date-picker.tsx  
│   │   │   │       │   ├── form.tsx  
│   │   │   │       │   ├── hover-card.tsx  
│   │   │   │       │   ├── menubar.tsx  
│   │   │   │       │   ├── navigation-menu.tsx  
│   │   │   │       │   ├── pagination.tsx  
│   │   │   │       │   ├── resizable.tsx  
│   │   │   │       │   ├── scroll-area.tsx  
│   │   │   │       │   ├── separator.tsx  
│   │   │   │       │   ├── skeleton.tsx  
│   │   │   │       │   ├── sonner.tsx  
│   │   │   │       │   ├── switch.tsx  
│   │   │   │       │   ├── tabs.tsx  
│   │   │   │       │   ├── textarea.tsx  
│   │   │   │       │   ├── toggle.tsx  
│   │   │   │       │   ├── toggle-group.tsx  
│   │   │   │       │   └── tooltip.tsx  
│   │   │   │       ├── forms/  
│   │   │   │       │   ├── auth/  
│   │   │   │       │   │   ├── login-form.tsx  
│   │   │   │       │   │   ├── register-form.tsx  
│   │   │   │       │   │   ├── mfa-form.tsx  
│   │   │   │       │   │   └── forgot-password-form.tsx  
│   │   │   │       │   ├── user/  
│   │   │   │       │   │   ├── user-form.tsx  
│   │   │   │       │   │   ├── profile-form.tsx  
│   │   │   │       │   │   └── role-assignment-form.tsx  
│   │   │   │       │   ├── market/  
│   │   │   │       │   │   ├── market-form.tsx  
│   │   │   │       │   │   ├── shop-form.tsx  
│   │   │   │       │   │   └── rent-form.tsx  
│   │   │   │       │   ├── inventory/  
│   │   │   │       │   │   ├── product-form.tsx  
│   │   │   │       │   │   ├── category-form.tsx  
│   │   │   │       │   │   ├── stock-entry-form.tsx  
│   │   │   │       │   │   ├── supplier-form.tsx  
│   │   │   │       │   │   └── warehouse-form.tsx  
│   │   │   │       │   ├── finance/  
│   │   │   │       │   │   ├── vat-form.tsx  
│   │   │   │       │   │   ├── payment-form.tsx  
│   │   │   │       │   │   └── revenue-form.tsx  
│   │   │   │       │   ├── pos/  
│   │   │   │       │   │   ├── sale-form.tsx  
│   │   │   │       │   │   ├── invoice-form.tsx  
│   │   │   │       │   │   └── refund-form.tsx  
│   │   │   │       │   ├── customer/  
│   │   │   │       │   │   ├── customer-form.tsx  
│   │   │   │       │   │   └── category-form.tsx  
│   │   │   │       │   ├── discount/  
│   │   │   │       │   │   ├── discount-form.tsx  
│   │   │   │       │   │   └── category-form.tsx  
│   │   │   │       │   ├── compliance/  
│   │   │   │       │   │   ├── inspection-form.tsx  
│   │   │   │       │   │   └── violation-form.tsx  
│   │   │   │       │   └── search/  
│   │   │   │       │       ├── search-bar.tsx  
│   │   │   │       │       └── advanced-search.tsx  
│   │   │   │       ├── tables/  
│   │   │   │       │   ├── users/  
│   │   │   │       │   │   ├── users-table.tsx  
│   │   │   │       │   │   ├── roles-table.tsx  
│   │   │   │       │   │   └── assignments-table.tsx  
│   │   │   │       │   ├── markets/  
│   │   │   │       │   │   ├── markets-table.tsx  
│   │   │   │       │   │   ├── shops-table.tsx  
│   │   │   │       │   │   └── vendors-table.tsx  
│   │   │   │       │   ├── inventory/  
│   │   │   │       │   │   ├── products-table.tsx  
│   │   │   │       │   │   ├── stock-table.tsx  
│   │   │   │       │   │   ├── suppliers-table.tsx  
│   │   │   │       │   │   └── categories-table.tsx  
│   │   │   │       │   ├── finance/  
│   │   │   │       │   │   ├── vat-table.tsx  
│   │   │   │       │   │   ├── revenue-table.tsx  
│   │   │   │       │   │   └── payments-table.tsx  
│   │   │   │       │   ├── pos/  
│   │   │   │       │   │   ├── sales-table.tsx  
│   │   │   │       │   │   ├── invoices-table.tsx  
│   │   │   │       │   │   └── orders-table.tsx  
│   │   │   │       │   ├── gates/  
│   │   │   │       │   │   ├── entries-table.tsx  
│   │   │   │       │   │   ├── tokens-table.tsx  
│   │   │   │       │   │   └── vehicles-table.tsx  
│   │   │   │       │   ├── compliance/  
│   │   │   │       │   │   ├── inspections-table.tsx  
│   │   │   │       │   │   └── violations-table.tsx  
│   │   │   │       │   └── reports/  
│   │   │   │       │       ├── financial-table.tsx  
│   │   │   │       │       ├── inventory-table.tsx  
│   │   │   │       │       └── compliance-table.tsx  
│   │   │   │       ├── charts/  
│   │   │   │       │   ├── revenue-chart.tsx  
│   │   │   │       │   ├── inventory-chart.tsx  
│   │   │   │       │   ├── compliance-chart.tsx  
│   │   │   │       │   ├── market-performance-chart.tsx  
│   │   │   │       │   ├── trend-chart.tsx  
│   │   │   │       │   └── prediction-chart.tsx  
│   │   │   │       ├── modals/  
│   │   │   │       │   ├── auth-modal.tsx  
│   │   │   │       │   ├── user-modal.tsx  
│   │   │   │       │   ├── market-modal.tsx  
│   │   │   │       │   ├── product-modal.tsx  
│   │   │   │       │   ├── payment-modal.tsx  
│   │   │   │       │   ├── confirmation-modal.tsx  
│   │   │   │       │   └── image-modal.tsx  
│   │   │   │       ├── layouts/  
│   │   │   │       │   ├── dashboard-layout.tsx  
│   │   │   │       │   ├── auth-layout.tsx  
│   │   │   │       │   ├── public-layout.tsx  
│   │   │   │       │   ├── vendor-layout.tsx  
│   │   │   │       │   ├── supplier-layout.tsx  
│   │   │   │       │   └── customer-layout.tsx  
│   │   │   │       ├── navigation/  
│   │   │   │       │   ├── sidebar-nav.tsx  
│   │   │   │       │   ├── top-nav.tsx  
│   │   │   │       │   ├── breadcrumb-nav.tsx  
│   │   │   │       │   └── mobile-nav.tsx  
│   │   │   │       ├── search/  
│   │   │   │       │   ├── global-search.tsx  
│   │   │   │       │   ├── search-results.tsx  
│   │   │   │       │   └── search-filters.tsx  
│   │   │   │       ├── common/  
│   │   │   │       │   ├── loading-spinner.tsx  
│   │   │   │       │   ├── error-boundary.tsx  
│   │   │   │       │   ├── empty-state.tsx  
│   │   │   │       │   ├── page-header.tsx  
│   │   │   │       │   ├── data-card.tsx  
│   │   │   │       │   ├── status-badge.tsx  
│   │   │   │       │   ├── action-buttons.tsx  
│   │   │   │       │   ├── file-upload.tsx  
│   │   │   │       │   ├── image-gallery.tsx  
│   │   │   │       │   ├── qr-scanner.tsx  
│   │   │   │       │   ├── barcode-scanner.tsx  
│   │   │   │       │   └── notification-toast.tsx  
│   │   │   │       └── providers/  
│   │   │   │           ├── session-provider.tsx  
│   │   │   │           ├── theme-provider.tsx  
│   │   │   │           ├── query-provider.tsx  
│   │   │   │           └── websocket-provider.tsx  
│   │   │   ├── lib/  
│   │   │   │   ├── auth/  
│   │   │   │   │   ├── config.ts  
│   │   │   │   │   ├── middleware.ts  
│   │   │   │   │   ├── permissions.ts  
│   │   │   │   │   └── hooks.ts  
│   │   │   │   ├── db/  
│   │   │   │   │   ├── index.ts  
│   │   │   │   │   ├── migrations/  
│   │   │   │   │   └── seeds/  
│   │   │   │   ├── api/  
│   │   │   │   │   ├── client.ts  
│   │   │   │   │   ├── endpoints.ts  
│   │   │   │   │   └── types.ts  
│   │   │   │   ├── utils/  
│   │   │   │   │   ├── cn.ts  
│   │   │   │   │   ├── validations.ts  
│   │   │   │   │   ├── formatters.ts  
│   │   │   │   │   ├── constants.ts  
│   │   │   │   │   ├── helpers.ts  
│   │   │   │   │   └── permissions.ts  
│   │   │   │   ├── hooks/  
│   │   │   │   │   ├── use-auth.ts  
│   │   │   │   │   ├── use-permissions.ts  
│   │   │   │   │   ├── use-websocket.ts  
│   │   │   │   │   ├── use-search.ts  
│   │   │   │   │   ├── use-notifications.ts  
│   │   │   │   │   └── use-local-storage.ts  
│   │   │   │   ├── stores/  
│   │   │   │   │   ├── auth-store.ts  
│   │   │   │   │   ├── market-store.ts  
│   │   │   │   │   ├── inventory-store.ts  
│   │   │   │   │   ├── notification-store.ts  
│   │   │   │   │   └── search-store.ts  
│   │   │   │   ├── types/  
│   │   │   │   │   ├── auth.ts  
│   │   │   │   │   ├── user.ts  
│   │   │   │   │   ├── market.ts  
│   │   │   │   │   ├── inventory.ts  
│   │   │   │   │   ├── finance.ts  
│   │   │   │   │   ├── compliance.ts  
│   │   │   │   │   ├── api.ts  
│   │   │   │   │   └── common.ts  
│   │   │   │   └── constants/  
│   │   │   │       ├── roles.ts  
│   │   │   │       ├── permissions.ts  
│   │   │   │       ├── market-types.ts  
│   │   │   │       ├── product-categories.ts  
│   │   │   │       └── api-endpoints.ts  
│   │   │   └── styles/  
│   │   │       └── globals.css  
│   │   └── docs/  
│   │       ├── README.md  
│   │       ├── API.md  
│   │       ├── DEPLOYMENT.md  
│   │       └── USER\_GUIDE.md  
│   │  
│   ├── api/                           \# Nest.js Backend  
│   │   ├── package.json  
│   │   ├── tsconfig.json  
│   │   ├── nest-cli.json  
│   │   ├── .env.example  
│   │   ├── Dockerfile  
│   │   ├── src/  
│   │   │   ├── main.ts  
│   │   │   ├── app.module.ts  
│   │   │   ├── config/  
│   │   │   │   ├── database.config.ts  
│   │   │   │   ├── auth.config.ts  
│   │   │   │   ├── payment.config.ts  
│   │   │   │   └── app.config.ts  
│   │   │   ├── common/  
│   │   │   │   ├── decorators/  
│   │   │   │   │   ├── roles.decorator.ts  
│   │   │   │   │   ├── permissions.decorator.ts  
│   │   │   │   │   └── public.decorator.ts  
│   │   │   │   ├── guards/  
│   │   │   │   │   ├── auth.guard.ts  
│   │   │   │   │   ├── roles.guard.ts  
│   │   │   │   │   ├── permissions.guard.ts  
│   │   │   │   │   └── throttle.guard.ts  
│   │   │   │   ├── interceptors/  
│   │   │   │   │   ├── logging.interceptor.ts  
│   │   │   │   │   ├── transform.interceptor.ts  
│   │   │   │   │   └── cache.interceptor.ts  
│   │   │   │   ├── pipes/  
│   │   │   │   │   ├── validation.pipe.ts  
│   │   │   │   │   ├── parse-uuid.pipe.ts  
│   │   │   │   │   └── file-upload.pipe.ts  
│   │   │   │   ├── filters/  
│   │   │   │   │   ├── http-exception.filter.ts  
│   │   │   │   │   └── query-exception.filter.ts  
│   │   │   │   ├── middleware/  
│   │   │   │   │   ├── logger.middleware.ts  
│   │   │   │   │   ├── cors.middleware.ts  
│   │   │   │   │   └── rate-limit.middleware.ts  
│   │   │   │   └── utils/  
│   │   │   │       ├── encryption.util.ts  
│   │   │   │       ├── file.util.ts  
│   │   │   │       ├── date.util.ts  
│   │   │   │       ├── validation.util.ts  
│   │   │   │       └── notification.util.ts  
│   │   │   ├── auth/  
│   │   │   │   ├── auth.module.ts  
│   │   │   │   ├── auth.controller.ts  
│   │   │   │   ├── auth.service.ts  
│   │   │   │   ├── strategies/  
│   │   │   │   │   ├── jwt.strategy.ts  
│   │   │   │   │   ├── local.strategy.ts  
│   │   │   │   │   └── mfa.strategy.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── login.dto.ts  
│   │   │   │   │   ├── register.dto.ts  
│   │   │   │   │   ├── mfa.dto.ts  
│   │   │   │   │   └── reset-password.dto.ts  
│   │   │   │   └── entities/  
│   │   │   │       └── auth.entity.ts  
│   │   │   ├── users/  
│   │   │   │   ├── users.module.ts  
│   │   │   │   ├── users.controller.ts  
│   │   │   │   ├── users.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── user.entity.ts  
│   │   │   │   │   ├── role.entity.ts  
│   │   │   │   │   ├── user-profile.entity.ts  
│   │   │   │   │   └── market-assignment.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── create-user.dto.ts  
│   │   │   │   │   ├── update-user.dto.ts  
│   │   │   │   │   ├── user-profile.dto.ts  
│   │   │   │   │   └── role-assignment.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── user.repository.ts  
│   │   │   ├── markets/  
│   │   │   │   ├── markets.module.ts  
│   │   │   │   ├── markets.controller.ts  
│   │   │   │   ├── markets.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── country.entity.ts  
│   │   │   │   │   ├── district.entity.ts  
│   │   │   │   │   ├── city.entity.ts  
│   │   │   │   │   ├── market.entity.ts  
│   │   │   │   │   ├── market-type.entity.ts  
│   │   │   │   │   ├── shop.entity.ts  
│   │   │   │   │   └── business-center.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── create-market.dto.ts  
│   │   │   │   │   ├── update-market.dto.ts  
│   │   │   │   │   ├── create-shop.dto.ts  
│   │   │   │   │   ├── rent-payment.dto.ts  
│   │   │   │   │   └── business-center.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── market.repository.ts  
│   │   │   ├── inventory/  
│   │   │   │   ├── inventory.module.ts  
│   │   │   │   ├── inventory.controller.ts  
│   │   │   │   ├── inventory.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── product-category.entity.ts  
│   │   │   │   │   ├── product.entity.ts  
│   │   │   │   │   ├── supplier.entity.ts  
│   │   │   │   │   ├── stock-entry.entity.ts  
│   │   │   │   │   ├── stock-movement.entity.ts  
│   │   │   │   │   ├── warehouse.entity.ts  
│   │   │   │   │   └── product-request.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── create-product.dto.ts  
│   │   │   │   │   ├── update-product.dto.ts  
│   │   │   │   │   ├── stock-entry.dto.ts  
│   │   │   │   │   ├── stock-movement.dto.ts  
│   │   │   │   │   ├── supplier.dto.ts  
│   │   │   │   │   ├── warehouse.dto.ts  
│   │   │   │   │   └── product-request.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── inventory.repository.ts  
│   │   │   ├── gates/  
│   │   │   │   ├── gates.module.ts  
│   │   │   │   ├── gates.controller.ts  
│   │   │   │   ├── gates.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── gate-entry.entity.ts  
│   │   │   │   │   ├── exit-entry.entity.ts  
│   │   │   │   │   ├── token.entity.ts  
│   │   │   │   │   └── vehicle-type.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── gate-entry.dto.ts  
│   │   │   │   │   ├── exit-entry.dto.ts  
│   │   │   │   │   ├── token.dto.ts  
│   │   │   │   │   └── vehicle-type.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── gate.repository.ts  
│   │   │   ├── finance/  
│   │   │   │   ├── finance.module.ts  
│   │   │   │   ├── finance.controller.ts  
│   │   │   │   ├── finance.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── vat-entry.entity.ts  
│   │   │   │   │   ├── rent-payment.entity.ts  
│   │   │   │   │   ├── revenue-transaction.entity.ts  
│   │   │   │   │   ├── payment-method.entity.ts  
│   │   │   │   │   └── due.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── vat-entry.dto.ts  
│   │   │   │   │   ├── rent-payment.dto.ts  
│   │   │   │   │   ├── revenue-transaction.dto.ts  
│   │   │   │   │   ├── payment.dto.ts  
│   │   │   │   │   └── due.dto.ts  
│   │   │   │   ├── integrations/  
│   │   │   │   │   ├── mobile-money.service.ts  
│   │   │   │   │   ├── bank-payment.service.ts  
│   │   │   │   │   └── payment-gateway.service.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── finance.repository.ts  
│   │   │   ├── pos/  
│   │   │   │   ├── pos.module.ts  
│   │   │   │   ├── pos.controller.ts  
│   │   │   │   ├── pos.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── sale.entity.ts  
│   │   │   │   │   ├── invoice.entity.ts  
│   │   │   │   │   ├── bill.entity.ts  
│   │   │   │   │   ├── order.entity.ts  
│   │   │   │   │   └── refund.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── sale.dto.ts  
│   │   │   │   │   ├── invoice.dto.ts  
│   │   │   │   │   ├── bill.dto.ts  
│   │   │   │   │   ├── order.dto.ts  
│   │   │   │   │   └── refund.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── pos.repository.ts  
│   │   │   ├── customers/  
│   │   │   │   ├── customers.module.ts  
│   │   │   │   ├── customers.controller.ts  
│   │   │   │   ├── customers.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── customer.entity.ts  
│   │   │   │   │   └── customer-category.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── create-customer.dto.ts  
│   │   │   │   │   ├── update-customer.dto.ts  
│   │   │   │   │   └── customer-category.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── customer.repository.ts  
│   │   │   ├── discounts/  
│   │   │   │   ├── discounts.module.ts  
│   │   │   │   ├── discounts.controller.ts  
│   │   │   │   ├── discounts.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── discount.entity.ts  
│   │   │   │   │   ├── discount-category.entity.ts  
│   │   │   │   │   └── discount-rule.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── create-discount.dto.ts  
│   │   │   │   │   ├── update-discount.dto.ts  
│   │   │   │   │   ├── discount-category.dto.ts  
│   │   │   │   │   └── discount-rule.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── discount.repository.ts  
│   │   │   ├── compliance/  
│   │   │   │   ├── compliance.module.ts  
│   │   │   │   ├── compliance.controller.ts  
│   │   │   │   ├── compliance.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── inspection.entity.ts  
│   │   │   │   │   ├── violation.entity.ts  
│   │   │   │   │   ├── health-standard.entity.ts  
│   │   │   │   │   └── compliance-report.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── inspection.dto.ts  
│   │   │   │   │   ├── violation.dto.ts  
│   │   │   │   │   └── health-standard.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── compliance.repository.ts  
│   │   │   ├── notifications/  
│   │   │   │   ├── notifications.module.ts  
│   │   │   │   ├── notifications.controller.ts  
│   │   │   │   ├── notifications.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── notification.entity.ts  
│   │   │   │   │   └── notification-setting.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── create-notification.dto.ts  
│   │   │   │   │   ├── notification-settings.dto.ts  
│   │   │   │   │   └── bulk-notification.dto.ts  
│   │   │   │   ├── services/  
│   │   │   │   │   ├── email.service.ts  
│   │   │   │   │   ├── sms.service.ts  
│   │   │   │   │   └── push-notification.service.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── notification.repository.ts  
│   │   │   ├── documents/  
│   │   │   │   ├── documents.module.ts  
│   │   │   │   ├── documents.controller.ts  
│   │   │   │   ├── documents.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── document.entity.ts  
│   │   │   │   │   ├── document-type.entity.ts  
│   │   │   │   │   └── document-version.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── upload-document.dto.ts  
│   │   │   │   │   ├── document.dto.ts  
│   │   │   │   │   └── document-type.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── document.repository.ts  
│   │   │   ├── reports/  
│   │   │   │   ├── reports.module.ts  
│   │   │   │   ├── reports.controller.ts  
│   │   │   │   ├── reports.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── report.entity.ts  
│   │   │   │   │   ├── report-template.entity.ts  
│   │   │   │   │   └── report-schedule.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── generate-report.dto.ts  
│   │   │   │   │   ├── report-template.dto.ts  
│   │   │   │   │   └── report-schedule.dto.ts  
│   │   │   │   ├── generators/  
│   │   │   │   │   ├── financial-report.generator.ts  
│   │   │   │   │   ├── inventory-report.generator.ts  
│   │   │   │   │   ├── compliance-report.generator.ts  
│   │   │   │   │   └── custom-report.generator.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── report.repository.ts  
│   │   │   ├── search/  
│   │   │   │   ├── search.module.ts  
│   │   │   │   ├── search.controller.ts  
│   │   │   │   ├── search.service.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── search.dto.ts  
│   │   │   │   │   └── advanced-search.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── search.repository.ts  
│   │   │   ├── ai/  
│   │   │   │   ├── ai.module.ts  
│   │   │   │   ├── ai.controller.ts  
│   │   │   │   ├── ai.service.ts  
│   │   │   │   ├── services/  
│   │   │   │   │   ├── chatbot.service.ts  
│   │   │   │   │   ├── prediction.service.ts  
│   │   │   │   │   ├── fraud-detection.service.ts  
│   │   │   │   │   └── insights.service.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── chatbot.dto.ts  
│   │   │   │   │   ├── prediction.dto.ts  
│   │   │   │   │   └── fraud-detection.dto.ts  
│   │   │   │   └── entities/  
│   │   │   │       └── ai-prediction.entity.ts  
│   │   │   ├── surveillance/  
│   │   │   │   ├── surveillance.module.ts  
│   │   │   │   ├── surveillance.controller.ts  
│   │   │   │   ├── surveillance.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── camera.entity.ts  
│   │   │   │   │   ├── surveillance-feed.entity.ts  
│   │   │   │   │   └── security-event.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── camera.dto.ts  
│   │   │   │   │   └── surveillance.dto.ts  
│   │   │   │   └── services/  
│   │   │   │       ├── camera.service.ts  
│   │   │   │       ├── facial-recognition.service.ts  
│   │   │   │       └── security-monitoring.service.ts  
│   │   │   ├── iot/  
│   │   │   │   ├── iot.module.ts  
│   │   │   │   ├── iot.controller.ts  
│   │   │   │   ├── iot.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── iot-device.entity.ts  
│   │   │   │   │   ├── sensor.entity.ts  
│   │   │   │   │   └── automation-rule.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── iot-device.dto.ts  
│   │   │   │   │   ├── sensor.dto.ts  
│   │   │   │   │   └── automation.dto.ts  
│   │   │   │   └── services/  
│   │   │   │       ├── device-management.service.ts  
│   │   │   │       ├── sensor-data.service.ts  
│   │   │   │       └── automation.service.ts  
│   │   │   ├── parking/  
│   │   │   │   ├── parking.module.ts  
│   │   │   │   ├── parking.controller.ts  
│   │   │   │   ├── parking.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── parking-space.entity.ts  
│   │   │   │   │   ├── parked-vehicle.entity.ts  
│   │   │   │   │   └── parking-fee.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── parking-space.dto.ts  
│   │   │   │   │   ├── parked-vehicle.dto.ts  
│   │   │   │   │   └── parking-fee.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── parking.repository.ts  
│   │   │   ├── hr/  
│   │   │   │   ├── hr.module.ts  
│   │   │   │   ├── hr.controller.ts  
│   │   │   │   ├── hr.service.ts  
│   │   │   │   ├── entities/  
│   │   │   │   │   ├── employee.entity.ts  
│   │   │   │   │   ├── payroll.entity.ts  
│   │   │   │   │   ├── attendance.entity.ts  
│   │   │   │   │   └── performance.entity.ts  
│   │   │   │   ├── dto/  
│   │   │   │   │   ├── employee.dto.ts  
│   │   │   │   │   ├── payroll.dto.ts  
│   │   │   │   │   ├── attendance.dto.ts  
│   │   │   │   │   └── performance.dto.ts  
│   │   │   │   └── repositories/  
│   │   │   │       └── hr.repository.ts  
│   │   │   ├── websocket/  
│   │   │   │   ├── websocket.module.ts  
│   │   │   │   ├── websocket.gateway.ts  
│   │   │   │   ├── websocket.service.ts  
│   │   │   │   └── events/  
│   │   │   │       ├── stock-update.event.ts  
│   │   │   │       ├── payment.event.ts  
│   │   │   │       ├── notification.event.ts  
│   │   │   │       └── compliance.event.ts  
│   │   │   └── database/  
│   │   │       ├── migrations/  
│   │   │       ├── seeds/  
│   │   │       └── factories/  
│   │   └── test/  
│   │       ├── unit/  
│   │       ├── integration/  
│   │       └── e2e/  
│   │  
│   └── mobile/                         \# React Native Mobile App  
│       ├── package.json  
│       ├── metro.config.js  
│       ├── react-native.config.js  
│       ├── android/  
│       ├── ios/  
│       ├── src/  
│       │   ├── screens/  
│       │   ├── components/  
│       │   ├── navigation/  
│       │   ├── services/  
│       │   ├── utils/  
│       │   ├── hooks/  
│       │   ├── store/  
│       │   └── types/  
│       └── \_\_tests\_\_/  
│  
├── packages/  
│   ├── shared/                        \# Shared Libraries  
│   │   ├── package.json  
│   │   ├── tsconfig.json  
│   │   ├── src/  
│   │   │   ├── types/  
│   │   │   │   ├── user.types.ts  
│   │   │   │   ├── market.types.ts  
│   │   │   │   ├── inventory.types.ts  
│   │   │   │   ├── finance.types.ts  
│   │   │   │   ├── compliance.types.ts  
│   │   │   │   └── api.types.ts  
│   │   │   ├── utils/  
│   │   │   │   ├── validation.utils.ts  
│   │   │   │   ├── format.utils.ts  
│   │   │   │   ├── date.utils.ts  
│   │   │   │   └── constants.utils.ts  
│   │   │   ├── constants/  
│   │   │   │   ├── roles.constants.ts  
│   │   │   │   ├── permissions.constants.ts  
│   │   │   │   ├── market-types.constants.ts  
│   │   │   │   └── api-endpoints.constants.ts  
│   │   │   └── schemas/  
│   │   │       ├── user.schema.ts  
│   │   │       ├── market.schema.ts  
│   │   │       ├── inventory.schema.ts  
│   │   │       └── finance.schema.ts  
│   │   └── tests/  
│   │  
│   ├── ui/                           \# Shared UI Components  
│   │   ├── package.json  
│   │   ├── tsconfig.json  
│   │   ├── tailwind.config.js  
│   │   ├── src/  
│   │   │   ├── components/  
│   │   │   │   ├── forms/  
│   │   │   │   ├── tables/  
│   │   │   │   ├── charts/  
│   │   │   │   ├── modals/  
│   │   │   │   └── common/  
│   │   │   ├── hooks/  
│   │   │   ├── utils/  
│   │   │   ├── styles/  
│   │   │   └── stories/  
│   │   └── .storybook/  
│   │  
│   └── database/                     \# Database Package  
│       ├── package.json  
│       ├── tsconfig.json  
│       ├── prisma/  
│       │   ├── schema.prisma  
│       │   ├── migrations/  
│       │   ├── seeds/  
│       │   └── factories/  
│       ├── src/  
│       │   ├── client.ts  
│       │   ├── migrations/  
│       │   ├── seeds/  
│       │   └── utils/  
│       └── scripts/  
│  
├── tools/  
│   ├── scripts/  
│   │   ├── build.sh  
│   │   ├── deploy.sh  
│   │   ├── backup.sh  
│   │   ├── seed-db.sh  
│   │   └── migrate.sh  
│   ├── configs/  
│   │   ├── docker/  
│   │   ├── kubernetes/  
│   │   ├── nginx/  
│   │   └── monitoring/  
│   └── generators/  
│       ├── component-generator.js  
│       ├── api-generator.js  
│       └── migration-generator.js  
│  
├── docs/  
│   ├── README.md  
│   ├── CONTRIBUTING.md  
│   ├── DEPLOYMENT.md  
│   ├── API.md  
│   ├── DATABASE.md  
│   ├── SECURITY.md  
│   ├── USER\_GUIDES/  
│   │   ├── ADMIN\_GUIDE.md  
│   │   ├── VENDOR\_GUIDE.md  
│   │   ├── SUPPLIER\_GUIDE.md  
│   │   └── CUSTOMER\_GUIDE.md  
│   ├── DEVELOPMENT/  
│   │   ├── SETUP.md  
│   │   ├── ARCHITECTURE.md  
│   │   ├── TESTING.md  
│   │   └── CONTRIBUTING.md  
│   └── BUSINESS/  
│       ├── REQUIREMENTS.md  
│       ├── WORKFLOW.md  
│       └── COMPLIANCE.md  
│  
└── infrastructure/  
    ├── docker/  
    │   ├── docker-compose.yml  
    │   ├── docker-compose.prod.yml  
    │   ├── Dockerfile.web  
    │   ├── Dockerfile.api  
    │   └── Dockerfile.mobile  
    ├── kubernetes/  
    │   ├── namespace.yaml  
    │   ├── configmap.yaml  
    │   ├── secrets.yaml  
    │   ├── web-deployment.yaml  
    │   ├── api-deployment.yaml  
    │   ├── database-deployment.yaml  
    │   ├── ingress.yaml  
    │   └── service.yaml  
    ├── terraform/  
    │   ├── main.tf  
    │   ├── variables.tf  
    │   ├── outputs.tf  
    │   ├── modules/  
    │   │   ├── vpc/  
    │   │   ├── rds/  
    │   │   ├── eks/  
    │   │   └── s3/  
    │   └── environments/  
    │       ├── dev/  
    │       ├── staging/  
    │       └── prod/  
    └── monitoring/  
        ├── prometheus/  
        ├── grafana/  
        ├── alertmanager/  
        └── logs/

# **🚀 Welcome to Z.ai Code Scaffold**

A modern, production-ready web application scaffold powered by cutting-edge technologies, designed to accelerate your development with [Z.ai](https://chat.z.ai/) 's AI-powered coding assistance.

## **✨ Technology Stack**

This scaffold provides a robust foundation built with:

### **🎯 Core Framework**

* ⚡ Next.js 15 \- The React framework for production with App Router  
* 📘 TypeScript 5 \- Type-safe JavaScript for better developer experience  
* 🎨 Tailwind CSS 4 \- Utility-first CSS framework for rapid UI development

### **🧩 UI Components & Styling**

* 🧩 shadcn/ui \- High-quality, accessible components built on Radix UI  
* 🎯 Lucide React \- Beautiful & consistent icon library  
* 🌈 Framer Motion \- Production-ready motion library for React  
* 🎨 Next Themes \- Perfect dark mode in 2 lines of code

### **📋 Forms & Validation**

* 🎣 React Hook Form \- Performant forms with easy validation  
* ✅ Zod \- TypeScript-first schema validation

### **🔄 State Management & Data Fetching**

* 🐻 Zustand \- Simple, scalable state management  
* 🔄 TanStack Query \- Powerful data synchronization for React  
* 🌐 Axios \- Promise-based HTTP client

### **🗄️ Database & Backend**

* 🗄️ Prisma \- Next-generation Node.js and TypeScript ORM  
* 🔐 NextAuth.js \- Complete open-source authentication solution

### **🎨 Advanced UI Features**

* 📊 TanStack Table \- Headless UI for building tables and datagrids  
* 🖱️ DND Kit \- Modern drag and drop toolkit for React  
* 📊 Recharts \- Redefined chart library built with React and D3  
* 🖼️ Sharp \- High performance image processing

### **🌍 Internationalization & Utilities**

* 🌍 Next Intl \- Internationalization library for Next.js  
* 📅 Date-fns \- Modern JavaScript date utility library  
* 🪝 ReactUse \- Collection of essential React hooks for modern development

## **🎯 Why This Scaffold?**

* 🏎️ Fast Development \- Pre-configured tooling and best practices  
* 🎨 Beautiful UI \- Complete shadcn/ui component library with advanced interactions  
* 🔒 Type Safety \- Full TypeScript configuration with Zod validation  
* 📱 Responsive \- Mobile-first design principles with smooth animations  
* 🗄️ Database Ready \- Prisma ORM configured for rapid backend development  
* 🔐 Auth Included \- NextAuth.js for secure authentication flows  
* 📊 Data Visualization \- Charts, tables, and drag-and-drop functionality  
* 🌍 i18n Ready \- Multi-language support with Next Intl  
* 🚀 Production Ready \- Optimized build and deployment settings  
* 🤖 AI-Friendly \- Structured codebase perfect for AI assistance

## **🚀 Quick Start**

bash  
Line Wrapping

Collapse

Copy

1  
2  
3  
4  
5  
6  
7  
8  
9  
10  
11  
\# Install dependencies  
npm install

\# Start development server  
npm run dev

\# Build for production  
npm run build

\# Start production server  
npm start

Open [http://localhost:3000](http://localhost:3000/) to see your application running.

## **🤖 Powered by Z.ai**

This scaffold is optimized for use with [Z.ai](https://chat.z.ai/) \- your AI assistant for:

* 💻 Code Generation \- Generate components, pages, and features instantly  
* 🎨 UI Development \- Create beautiful interfaces with AI assistance  
* 🔧 Bug Fixing \- Identify and resolve issues with intelligent suggestions  
* 📝 Documentation \- Auto-generate comprehensive documentation  
* 🚀 Optimization \- Performance improvements and best practices

Ready to build something amazing? Start chatting with Z.ai at [chat.z.ai](https://chat.z.ai/) and experience the future of AI-powered development\!

## **📁 Project Structure**

Line Wrapping

Collapse

Copy

1  
2  
3  
4  
5  
6  
src/  
├── app/ \# Next.js App Router pages  
├── components/ \# Reusable React components  
│ └── ui/ \# shadcn/ui components  
├── hooks/ \# Custom React hooks  
└── lib/ \# Utility functions and configurations

## **🎨 Available Features & Components**

This scaffold includes a comprehensive set of modern web development tools:

### **🧩 UI Components (shadcn/ui)**

* Layout: Card, Separator, Aspect Ratio, Resizable Panels  
* Forms: Input, Textarea, Select, Checkbox, Radio Group, Switch  
* Feedback: Alert, Toast (Sonner), Progress, Skeleton  
* Navigation: Breadcrumb, Menubar, Navigation Menu, Pagination  
* Overlay: Dialog, Sheet, Popover, Tooltip, Hover Card  
* Data Display: Badge, Avatar, Calendar

### **📊 Advanced Data Features**

* Tables: Powerful data tables with sorting, filtering, pagination (TanStack Table)  
* Charts: Beautiful visualizations with Recharts  
* Forms: Type-safe forms with React Hook Form \+ Zod validation

### **🎨 Interactive Features**

* Animations: Smooth micro-interactions with Framer Motion  
* Drag & Drop: Modern drag-and-drop functionality with DND Kit  
* Theme Switching: Built-in dark/light mode support

### **🔐 Backend Integration**

* Authentication: Ready-to-use auth flows with NextAuth.js  
* Database: Type-safe database operations with Prisma  
* API Client: HTTP requests with Axios \+ TanStack Query  
* State Management: Simple and scalable with Zustand

### **🌍 Production Features**

* Internationalization: Multi-language support with Next Intl  
* Image Optimization: Automatic image processing with Sharp  
* Type Safety: End-to-end TypeScript with Zod validation  
* Essential Hooks: 100+ useful React hooks with ReactUse for common patterns

I'll analyze the document thoroughly and create a comprehensive System Requirements Definition (SRD) with technical specifications for the Market Master System. Let me first create a todo list to organize this complex task.

Now I'll create a comprehensive System Requirements Definition document based on the detailed analysis of the Market Master System document.

I have successfully created a comprehensive System Requirements Definition (SRD) document for the Market Master System. Here's what I've delivered:

\#\# 📋 Complete System Requirements Definition

\#\#\# \*\*Key Accomplishments:\*\*

1\. \*\*🏗️ Complete System Architecture\*\*  
   \- Defined technology stack: Next.js 15, Nest.js, PostgreSQL, Prisma, Tailwind CSS  
   \- Created modular architecture with clear separation of concerns  
   \- Designed scalable, secure system architecture

2\. \*\*👥 Comprehensive User Role System\*\*  
   \- 8 distinct user roles with hierarchical permissions  
   \- Super Admin → National Admin → District/City Clerks → Market Masters → Pseudo Masters → Vendors → Suppliers → Customers  
   \- Role-based access control (RBAC) implementation

3\. \*\*🗄️ Complete Database Schema\*\*  
   \- 15+ core entities with proper relationships  
   \- Audit trails and compliance tracking  
   \- Optimized for performance and scalability

4\. \*\*🔌 Full API Specification\*\*  
   \- RESTful API endpoints for all modules  
   \- Authentication and authorization flows  
   \- Payment gateway integrations

5\. \*\*📊 9 Core Modules\*\*  
   \- User Management  
   \- Market & Shop Management    
   \- Inventory & Stock Management  
   \- Gate Management  
   \- VAT & Revenue Collection  
   \- Product Management  
   \- Reporting & Analytics  
   \- Communication & Notifications  
   \- Compliance & Security

6\. \*\*🎨 UI/UX Component Architecture\*\*  
   \- Component-based structure with shadcn/ui  
   \- Role-specific dashboard layouts  
   \- Responsive design specifications

7\. \*\*🔒 Security & Compliance\*\*  
   \- Multi-factor authentication  
   \- AES encryption, TLS security  
   \- GDPR compliance  
   \- Comprehensive audit logging

8\. \*\*🤖 Master AI Implementation Prompt\*\*  
   \- Detailed implementation roadmap  
   \- Phase-based development approach  
   \- Technical specifications for AI developers  
   \- Success criteria and testing requirements

\#\# 🎯 Key Features Organized from Document:

\- \*\*Multi-market management\*\* (21 cities, multiple markets)  
\- \*\*Real-time inventory tracking\*\* with barcode/QR generation  
\- \*\*Token-based gate management\*\* with fraud detection  
\- \*\*Integrated payment systems\*\* (Mobile Money, Banks)  
\- \*\*Automated VAT collection\*\* and compliance  
\- \*\*Role-based reporting\*\* and analytics  
\- \*\*AI-powered insights\*\* and predictions  
\- \*\*IoT integration\*\* capabilities  
\- \*\*Mobile responsiveness\*\* across all devices

\#\# 📈 Implementation Phases:

1\. \*\*Phase 1 (0-3 months)\*\*: Core foundation and basic functionality  
2\. \*\*Phase 2 (3-6 months)\*\*: Advanced features and integrations    
3\. \*\*Phase 3 (6-12 months)\*\*: AI, automation, and scalability

The SRD document provides everything needed for AI development teams to implement this complex market management system, with clear technical specifications, database schemas, API endpoints, and implementation guidance. All scattered features from the original document have been organized into a cohesive, comprehensive system specification.  
