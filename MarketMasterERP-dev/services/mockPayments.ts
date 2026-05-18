import { AdminRefundRecord, AdminVendorPaymentRow, InvoiceGenerationRun, PaymentAttempt, PaymentClaim, RentInvoice, WebhookEventRecord } from "../types";

const now = new Date("2026-04-23T12:00:00Z");

export const formatCurrencyAmount = (value: number | string | null | undefined) => {
  const numericValue = Number(value || 0);
  if (!Number.isFinite(numericValue) || Math.abs(numericValue) < 0.000001) {
    return "0";
  }

  return new Intl.NumberFormat("en-UG", {
    minimumFractionDigits: Number.isInteger(numericValue) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(numericValue);
};

export const mockVendorInvoices: RentInvoice[] = [
  {
    id: "inv-apr-2026",
    invoiceNumber: "INV-202604-MOCK-1001",
    vendorId: "mock-vendor-1",
    marketId: "market-kabale",
    rentContractId: "ctr-001",
    shopId: "shop-de56",
    rentPaymentId: "rp-001",
    billingYear: 2026,
    billingMonth: 4,
    invoiceVersion: 1,
    periodStart: "2026-04-01T00:00:00.000Z",
    periodEnd: "2026-04-30T23:59:59.999Z",
    billingStartDate: "2026-04-22T00:00:00.000Z",
    issueDate: "2026-04-22T00:00:00.000Z",
    dueDate: "2026-04-22T00:00:00.000Z",
    currencyCode: "UGX",
    baseRentAmount: 150000,
    proratedAmount: 45000,
    arrearsAmount: 0,
    creditAppliedAmount: 0,
    totalAmount: 45000,
    paidAmount: 45000,
    outstandingAmount: 0,
    creditedForwardAmount: 0,
    status: "PAID",
    generationMode: "MANUAL",
    isForcedRegeneration: false,
    notes: "Prorated first month invoice",
    metadata: null,
    lineItems: [
      {
        id: "line-apr-1",
        lineType: "PRORATED_RENT",
        description: "Prorated rent for SHOP-DE56 billed from 2026-04-22",
        periodStart: "2026-04-01T00:00:00.000Z",
        periodEnd: "2026-04-30T23:59:59.999Z",
        quantity: 1,
        unitAmount: 45000,
        lineAmount: 45000,
        sortOrder: 1,
        metadata: { billableDays: 9, daysInMonth: 30 },
      },
    ],
  },
  {
    id: "inv-may-2026",
    invoiceNumber: "INV-202605-MOCK-1002",
    vendorId: "mock-vendor-1",
    marketId: "market-kabale",
    rentContractId: "ctr-001",
    shopId: "shop-de56",
    rentPaymentId: "rp-002",
    billingYear: 2026,
    billingMonth: 5,
    invoiceVersion: 1,
    periodStart: "2026-05-01T00:00:00.000Z",
    periodEnd: "2026-05-31T23:59:59.999Z",
    billingStartDate: "2026-05-01T00:00:00.000Z",
    issueDate: "2026-05-01T00:00:00.000Z",
    dueDate: "2026-05-10T23:59:59.999Z",
    currencyCode: "UGX",
    baseRentAmount: 150000,
    proratedAmount: 150000,
    arrearsAmount: 0,
    creditAppliedAmount: 0,
    totalAmount: 150000,
    paidAmount: 0,
    outstandingAmount: 150000,
    creditedForwardAmount: 0,
    status: "OPEN",
    generationMode: "AUTOMATIC",
    isForcedRegeneration: false,
    notes: null,
    metadata: null,
    lineItems: [
      {
        id: "line-may-1",
        lineType: "MONTHLY_RENT",
        description: "Monthly rent for SHOP-DE56",
        periodStart: "2026-05-01T00:00:00.000Z",
        periodEnd: "2026-05-31T23:59:59.999Z",
        quantity: 1,
        unitAmount: 150000,
        lineAmount: 150000,
        sortOrder: 1,
        metadata: null,
      },
    ],
  },
  {
    id: "inv-jun-2026",
    invoiceNumber: "INV-202606-MOCK-1003",
    vendorId: "mock-vendor-1",
    marketId: "market-kabale",
    rentContractId: "ctr-001",
    shopId: "shop-de56",
    rentPaymentId: "rp-003",
    billingYear: 2026,
    billingMonth: 6,
    invoiceVersion: 1,
    periodStart: "2026-06-01T00:00:00.000Z",
    periodEnd: "2026-06-30T23:59:59.999Z",
    billingStartDate: "2026-06-01T00:00:00.000Z",
    issueDate: "2026-06-01T00:00:00.000Z",
    dueDate: "2026-06-10T23:59:59.999Z",
    currencyCode: "UGX",
    baseRentAmount: 150000,
    proratedAmount: 150000,
    arrearsAmount: 0,
    creditAppliedAmount: 0,
    totalAmount: 150000,
    paidAmount: 60000,
    outstandingAmount: 90000,
    creditedForwardAmount: 0,
    status: "PARTIALLY_PAID",
    generationMode: "AUTOMATIC",
    isForcedRegeneration: false,
    notes: null,
    metadata: null,
    lineItems: [
      {
        id: "line-jun-1",
        lineType: "MONTHLY_RENT",
        description: "Monthly rent for SHOP-DE56",
        periodStart: "2026-06-01T00:00:00.000Z",
        periodEnd: "2026-06-30T23:59:59.999Z",
        quantity: 1,
        unitAmount: 150000,
        lineAmount: 150000,
        sortOrder: 1,
        metadata: null,
      },
    ],
  },
];

export const mockPaymentAttempts: PaymentAttempt[] = [
  {
    id: "pat-001",
    vendorId: "mock-vendor-1",
    attemptReference: "PAT-MOCK-001",
    provider: "FLUTTERWAVE",
    providerTxRef: "MMIS-RENT-MAY-001",
    status: "PENDING_VERIFICATION",
    selectionMode: "FULL_SELECTED",
    requestedAmount: 150000,
    confirmedAmount: null,
    currencyCode: "UGX",
    createdAt: "2026-05-10T08:30:00.000Z",
    updatedAt: "2026-05-10T08:31:30.000Z",
    completedAt: null,
    paymentMethodHint: "MOBILE_MONEY",
    checkoutUrl: "https://checkout.flutterwave.com/mock/001",
    statusMessage: "Customer completed checkout. Waiting for webhook verification.",
    invoices: [
      {
        invoiceId: "inv-may-2026",
        invoiceNumber: "INV-202605-MOCK-1002",
        billingLabel: "May 2026",
        outstandingAmount: 150000,
        status: "OPEN",
      },
    ],
  },
  {
    id: "pat-002",
    vendorId: "mock-vendor-1",
    attemptReference: "PAT-MOCK-002",
    provider: "FLUTTERWAVE",
    providerTxRef: "MMIS-RENT-APR-001",
    status: "SUCCESSFUL",
    selectionMode: "FULL_SELECTED",
    requestedAmount: 45000,
    confirmedAmount: 45000,
    currencyCode: "UGX",
    createdAt: "2026-04-22T10:00:00.000Z",
    updatedAt: "2026-04-22T10:03:00.000Z",
    completedAt: "2026-04-22T10:03:00.000Z",
    paymentMethodHint: "MOBILE_MONEY",
    checkoutUrl: "https://checkout.flutterwave.com/mock/002",
    statusMessage: "Payment confirmed successfully.",
    invoices: [
      {
        invoiceId: "inv-apr-2026",
        invoiceNumber: "INV-202604-MOCK-1001",
        billingLabel: "April 2026",
        outstandingAmount: 0,
        status: "PAID",
      },
    ],
  },
  {
    id: "pat-003",
    vendorId: "mock-vendor-1",
    attemptReference: "PAT-MOCK-003",
    provider: "FLUTTERWAVE",
    providerTxRef: "MMIS-RENT-JUN-001",
    status: "FAILED",
    selectionMode: "PARTIAL_SELECTED",
    requestedAmount: 50000,
    confirmedAmount: null,
    currencyCode: "UGX",
    createdAt: "2026-06-12T14:40:00.000Z",
    updatedAt: "2026-06-12T14:43:00.000Z",
    completedAt: "2026-06-12T14:43:00.000Z",
    paymentMethodHint: "CARD",
    checkoutUrl: "https://checkout.flutterwave.com/mock/003",
    statusMessage: "Provider declined the payment.",
    invoices: [
      {
        invoiceId: "inv-jun-2026",
        invoiceNumber: "INV-202606-MOCK-1003",
        billingLabel: "June 2026",
        outstandingAmount: 90000,
        status: "PARTIALLY_PAID",
      },
    ],
  },
  {
    id: "pat-004",
    vendorId: "mock-vendor-1",
    attemptReference: "PAT-MOCK-004",
    provider: "FLUTTERWAVE",
    providerTxRef: "MMIS-RENT-JUN-002",
    status: "ABANDONED",
    selectionMode: "PARTIAL_SELECTED",
    requestedAmount: 30000,
    confirmedAmount: null,
    currencyCode: "UGX",
    createdAt: "2026-06-13T09:20:00.000Z",
    updatedAt: "2026-06-13T09:27:00.000Z",
    completedAt: "2026-06-13T09:27:00.000Z",
    paymentMethodHint: "MOBILE_MONEY",
    checkoutUrl: "https://checkout.flutterwave.com/mock/004",
    statusMessage: "Checkout was opened but payment was not completed.",
    invoices: [
      {
        invoiceId: "inv-jun-2026",
        invoiceNumber: "INV-202606-MOCK-1003",
        billingLabel: "June 2026",
        outstandingAmount: 90000,
        status: "PARTIALLY_PAID",
      },
    ],
  },
];

export const getMockVendorPaymentOverview = () => {
  const activeInvoices = mockVendorInvoices.filter((invoice) => !["SUPERSEDED", "VOID"].includes(invoice.status));
  const outstanding = activeInvoices.reduce((sum, invoice) => sum + (invoice.outstandingAmount || 0), 0);
  const overdue = activeInvoices
    .filter((invoice) => invoice.status === "OVERDUE")
    .reduce((sum, invoice) => sum + (invoice.outstandingAmount || 0), 0);
  const pendingVerification = mockPaymentAttempts
    .filter((attempt) => attempt.status === "PENDING_VERIFICATION")
    .reduce((sum, attempt) => sum + attempt.requestedAmount, 0);
  const paidThisMonth = activeInvoices
    .filter((invoice) => invoice.billingYear === now.getUTCFullYear() && invoice.billingMonth === now.getUTCMonth() + 1)
    .reduce((sum, invoice) => sum + (invoice.paidAmount || 0), 0);

  return {
    outstanding,
    overdue,
    pendingVerification,
    paidThisMonth,
    nextInvoice: activeInvoices.find((invoice) => invoice.outstandingAmount > 0) || null,
    latestSuccessfulAttempt: mockPaymentAttempts.find((attempt) => attempt.status === "SUCCESSFUL") || null,
    latestPendingAttempt: mockPaymentAttempts.find((attempt) => attempt.status === "PENDING_VERIFICATION") || null,
  };
};

export const buildAllocationPreview = (invoiceIds: string[], amount: number) => {
  let remaining = amount;
  const orderedInvoices = mockVendorInvoices
    .filter((invoice) => invoiceIds.includes(invoice.id))
    .sort((a, b) => {
      const statusRank = (status: string) => (status === "OVERDUE" ? 0 : 1);
      const statusDelta = statusRank(a.status) - statusRank(b.status);
      if (statusDelta !== 0) return statusDelta;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

  return orderedInvoices.map((invoice) => {
    const allocatedAmount = Math.min(remaining, invoice.outstandingAmount);
    remaining -= allocatedAmount;

    return {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber || `${invoice.billingYear}-${String(invoice.billingMonth).padStart(2, "0")}`,
      dueDate: invoice.dueDate,
      outstandingAmount: invoice.outstandingAmount,
      allocatedAmount,
      remainingAfterAllocation: Math.max(invoice.outstandingAmount - allocatedAmount, 0),
    };
  });
};

export const mockOfflinePaymentSubmissions = [
  {
    id: 'off-001',
    reference: 'OFF-PROOF-APR-001',
    status: 'UNDER_REVIEW',
    amount: 150000,
    paymentMethod: 'BANK_TRANSFER',
    paymentDate: '2026-05-11T09:00:00.000Z',
    invoiceIds: ['inv-may-2026'],
    proofName: 'bank-slip-may.pdf',
    notes: 'Submitted after branch transfer.',
  },
  {
    id: 'off-002',
    reference: 'OFF-PROOF-MAR-001',
    status: 'APPROVED',
    amount: 45000,
    paymentMethod: 'CASH_DEPOSIT',
    paymentDate: '2026-04-22T15:00:00.000Z',
    invoiceIds: ['inv-apr-2026'],
    proofName: 'cash-deposit-slip-apr.jpg',
    notes: 'Approved mock fallback example.',
  },
];

export const mockAdminInvoiceGenerationRuns: InvoiceGenerationRun[] = [
  {
    id: 'run-001',
    runMonth: 4,
    runYear: 2026,
    scopeType: 'ALL',
    scopeId: null,
    triggerType: 'MANUAL',
    status: 'COMPLETED',
    reason: 'April billing run',
    startedAt: '2026-04-22T07:00:00.000Z',
    completedAt: '2026-04-22T07:03:00.000Z',
    summaryJson: { created: 3, regenerated: 0, failed: 0 },
    items: [
      { id: 'run-item-1', vendorId: 'mock-vendor-1', rentContractId: 'ctr-001', invoiceId: 'inv-apr-2026', result: 'CREATED', reason: null },
    ],
  },
  {
    id: 'run-002',
    runMonth: 5,
    runYear: 2026,
    scopeType: 'ALL',
    scopeId: null,
    triggerType: 'AUTOMATIC',
    status: 'COMPLETED',
    reason: null,
    startedAt: '2026-05-01T00:00:00.000Z',
    completedAt: '2026-05-01T00:02:00.000Z',
    summaryJson: { created: 6, regenerated: 0, failed: 0 },
    items: [
      { id: 'run-item-2', vendorId: 'mock-vendor-1', rentContractId: 'ctr-001', invoiceId: 'inv-may-2026', result: 'CREATED', reason: null },
    ],
  },
];

export const mockAdminVendorRows: AdminVendorPaymentRow[] = [
  {
    vendorId: 'mock-vendor-1',
    vendorCode: 'VND-KBL-0102',
    vendorName: 'ARINEITWE OBADIA',
    marketId: 'market-kabale',
    marketName: 'Kabale Central Market',
    shopNumbers: ['SHOP-DE56'],
    totalOutstanding: 240000,
    totalPaid: 105000,
    overdueAmount: 0,
    pendingAmount: 240000,
    paymentStatus: 'PENDING',
  },
  {
    vendorId: 'mock-vendor-2',
    vendorCode: 'VND-KBL-0141',
    vendorName: 'AKELLO SARAH',
    marketId: 'market-kabale',
    marketName: 'Kabale Central Market',
    shopNumbers: ['SHOP-BA22'],
    totalOutstanding: 180000,
    totalPaid: 0,
    overdueAmount: 180000,
    pendingAmount: 0,
    paymentStatus: 'OVERDUE',
  },
];

export const mockAdminPaymentClaims: PaymentClaim[] = [
  {
    id: 'claim-001',
    vendorId: 'mock-vendor-1',
    marketId: 'market-kabale',
    claimReference: 'PCL-MOCK-001',
    amount: 150000,
    currencyCode: 'UGX',
    paymentDate: '2026-05-11T09:00:00.000Z',
    paymentMethod: 'BANK_TRANSFER',
    claimedForInvoiceId: 'inv-may-2026',
    claimedForBillingMonth: '2026-05',
    externalReference: 'BANK-SLIP-44321',
    notes: 'Awaiting admin review',
    proofDocumentId: 'doc-001',
    status: 'SUBMITTED',
    submittedByUserId: 'user-vendor-1',
    reviewedByUserId: null,
    reviewedAt: null,
    rejectionReason: null,
    proofDocument: {
      id: 'doc-001',
      fileName: 'bank-slip-may.pdf',
      fileUrl: '/uploads/mock/bank-slip-may.pdf',
      mimeType: 'application/pdf',
    },
    claimedForInvoice: mockVendorInvoices.find((invoice) => invoice.id === 'inv-may-2026') || null,
  },
  {
    id: 'claim-002',
    vendorId: 'mock-vendor-2',
    marketId: 'market-kabale',
    claimReference: 'PCL-MOCK-002',
    amount: 90000,
    currencyCode: 'UGX',
    paymentDate: '2026-06-13T10:15:00.000Z',
    paymentMethod: 'CASH_DEPOSIT',
    claimedForInvoiceId: null,
    claimedForBillingMonth: '2026-06',
    externalReference: 'DEP-7781',
    notes: 'Needs confirmation against market cashbook',
    proofDocumentId: 'doc-002',
    status: 'UNDER_REVIEW',
    submittedByUserId: 'user-vendor-2',
    reviewedByUserId: null,
    reviewedAt: null,
    rejectionReason: null,
    proofDocument: {
      id: 'doc-002',
      fileName: 'deposit-slip-june.jpg',
      fileUrl: '/uploads/mock/deposit-slip-june.jpg',
      mimeType: 'image/jpeg',
    },
    claimedForInvoice: null,
  },
];

export const getMockAdminBillingOverview = () => {
  const totalBilled = mockVendorInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  const totalCollected = mockVendorInvoices.reduce((sum, invoice) => sum + invoice.paidAmount, 0);
  const overdueAmount = mockVendorInvoices
    .filter((invoice) => invoice.status === 'OVERDUE')
    .reduce((sum, invoice) => sum + invoice.outstandingAmount, 0);
  const pendingVerificationAmount = mockPaymentAttempts
    .filter((attempt) => attempt.status === 'PENDING_VERIFICATION')
    .reduce((sum, attempt) => sum + attempt.requestedAmount, 0);
  const failedAttemptsCount = mockPaymentAttempts.filter((attempt) => ['FAILED', 'ABANDONED'].includes(attempt.status)).length;
  const offlineQueueCount = mockAdminPaymentClaims.filter((claim) => ['SUBMITTED', 'UNDER_REVIEW'].includes(claim.status)).length;

  return {
    totalBilled,
    totalCollected,
    overdueAmount,
    pendingVerificationAmount,
    failedAttemptsCount,
    offlineQueueCount,
  };
};

export const mockAdminRefunds: AdminRefundRecord[] = [
  {
    id: 'refund-001',
    paymentId: 'pat-002',
    paymentReference: 'PAT-MOCK-002',
    vendorName: 'ARINEITWE OBADIA',
    invoiceNumbers: ['INV-202604-MOCK-1001'],
    amount: 10000,
    currencyCode: 'UGX',
    status: 'REQUESTED',
    requestedAt: '2026-04-24T08:30:00.000Z',
    processedAt: null,
    notes: 'Customer reported duplicate offline settlement.',
  },
  {
    id: 'refund-002',
    paymentId: 'pat-002',
    paymentReference: 'PAT-MOCK-002',
    vendorName: 'ARINEITWE OBADIA',
    invoiceNumbers: ['INV-202604-MOCK-1001'],
    amount: 5000,
    currencyCode: 'UGX',
    status: 'PROCESSED',
    requestedAt: '2026-04-25T09:00:00.000Z',
    processedAt: '2026-04-26T10:30:00.000Z',
    notes: 'Processed manually via finance desk.',
  },
];

export const mockWebhookEvents: WebhookEventRecord[] = [
  {
    id: 'wh-001',
    provider: 'FLUTTERWAVE',
    eventType: 'charge.completed',
    eventReference: 'EVT-FLW-001',
    status: 'PROCESSED',
    receivedAt: '2026-05-10T08:31:45.000Z',
    paymentReference: 'PAT-MOCK-001',
    vendorName: 'ARINEITWE OBADIA',
    notes: 'Verified and reconciled successfully.',
  },
  {
    id: 'wh-002',
    provider: 'FLUTTERWAVE',
    eventType: 'charge.completed',
    eventReference: 'EVT-FLW-002',
    status: 'FAILED',
    receivedAt: '2026-06-12T14:44:00.000Z',
    paymentReference: 'PAT-MOCK-003',
    vendorName: 'ARINEITWE OBADIA',
    notes: 'Amount mismatch during verification.',
  },
  {
    id: 'wh-003',
    provider: 'FLUTTERWAVE',
    eventType: 'charge.completed',
    eventReference: 'EVT-FLW-001',
    status: 'DUPLICATE',
    receivedAt: '2026-05-10T08:32:15.000Z',
    paymentReference: 'PAT-MOCK-001',
    vendorName: 'ARINEITWE OBADIA',
    notes: 'Second delivery ignored by idempotency guard.',
  },
];
