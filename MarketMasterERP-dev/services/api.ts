import axios from "axios";
import {
  GateToken,
  PaymentAttempt,
  PaymentClaim,
  UserProfile,
  Vendor,
  PaymentMethod,
  PaymentType,
  Market,
  AdminRefundRecord,
  WebhookEventRecord,
  RentInvoice,
  InvoiceGenerationRun,
  AdminVendorPaymentRow,
} from "../types";
import { MARKETS } from "../constants";
import {
  buildAllocationPreview,
  getMockAdminBillingOverview,
  getMockVendorPaymentOverview,
  mockAdminInvoiceGenerationRuns,
  mockAdminPaymentClaims,
  mockAdminRefunds,
  mockAdminVendorRows,
  mockOfflinePaymentSubmissions,
  mockPaymentAttempts,
  mockVendorInvoices,
  mockWebhookEvents,
} from "./mockPayments";

// Initialize the API Client
// In development: uses Vite proxy (requests to /api are forwarded to backend)
// In production: uses the full API URL from env
const API_URL = import.meta.env.PROD
  ? import.meta.env.VITE_API_BASE_URL || "/api"
  : "/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("mmis_token");
    console.log(
      "🔐 Request Interceptor - Token from storage:",
      token ? "✅ Found" : "❌ Not found",
    );
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(
        "🔐 Authorization header set:",
        (config.headers.Authorization as string).substring(0, 20) + "...",
      );
    } else {
      console.warn("⚠️ No token in localStorage");
    }
    console.log("📤 Request URL:", config.url);
    console.log("📤 Full URL:", (config.baseURL || "") + (config.url || ""));
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.response.data?.message === "Unauthorized: Token has expired. Please log in again."
    ) {
      localStorage.removeItem("mmis_token");
      localStorage.removeItem("mmis_user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  },
);

// Real API response type from backend
interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    needsOnboarding: boolean;
      user: {
      id: string;
      email: string;
      role: string;
      status: string;
      emailVerified: boolean;
      requiresAccountClaim?: boolean;
      vendorId?: string;
      hasActiveShop?: boolean;
      kycStatus?: string;
      stalls?: any[];
    };
  };
}

const resolveMockResponse = <T,>(data: T) =>
  Promise.resolve({
    data: {
      success: true,
      data,
    },
  });

const normalizePaymentAttempt = (attempt: any): PaymentAttempt => {
  const invoiceRefs = Array.isArray(attempt?.invoices)
    ? attempt.invoices
    : Array.isArray(attempt?.invoiceSelectionSnapshot)
      ? attempt.invoiceSelectionSnapshot.map((invoice: any) => ({
          invoiceId: invoice.invoiceId,
          invoiceNumber: invoice.invoiceNumber || invoice.invoiceId,
          billingLabel: invoice.dueDate
            ? new Date(invoice.dueDate).toLocaleDateString()
            : '',
          outstandingAmount: Number(invoice.outstandingAmount || 0),
          status: invoice.status || 'UNKNOWN',
        }))
      : Array.isArray(attempt?.selectedInvoices)
        ? attempt.selectedInvoices.map((invoice: any) => ({
            invoiceId: invoice.invoiceId,
            invoiceNumber: invoice.invoiceNumberSnapshot || invoice.invoiceId,
            billingLabel: '',
            outstandingAmount: Number(invoice.invoiceOutstandingSnapshot || 0),
            status: 'UNKNOWN',
          }))
        : [];

  return {
    ...attempt,
    requestedAmount: Number(attempt?.requestedAmount || 0),
    confirmedAmount:
      attempt?.confirmedAmount == null ? null : Number(attempt.confirmedAmount),
    invoices: invoiceRefs,
    invoicePaymentId: attempt?.invoicePaymentId || attempt?.invoicePayment?.id || null,
    invoicePayment: attempt?.invoicePayment
      ? {
          ...attempt.invoicePayment,
          amount: Number(attempt.invoicePayment.amount || 0),
        }
      : null,
  };
};

const normalizeWebhookEvent = (event: any): WebhookEventRecord => ({
  id: event.id,
  provider: event.provider,
  eventType: event.eventType || 'UNKNOWN',
  eventReference: event.eventReference || null,
  status: event.status,
  receivedAt: event.receivedAt,
  processedAt: event.processedAt || null,
  paymentAttemptId: event.paymentAttemptId || null,
  invoicePaymentId: event.invoicePaymentId || null,
  providerTransactionId: event.providerTransactionId || null,
  providerTxRef: event.providerTxRef || null,
  signatureValid: typeof event.signatureValid === 'boolean' ? event.signatureValid : null,
  paymentReference: event.providerTxRef || event.paymentReference || null,
  vendorName: event.vendorName || null,
  vendorId: event.vendorId || null,
  marketId: event.marketId || null,
  notes: event.processingNotes || event.notes || null,
  payload: event.payload || null,
  headers: event.headers || null,
});

const normalizeRefundRecord = (refund: any): AdminRefundRecord => ({
  id: refund.id,
  paymentId: refund.invoicePaymentId,
  paymentReference:
    refund.internalReference ||
    refund.invoicePayment?.providerReference ||
    refund.invoicePaymentId,
  vendorName: refund.vendor?.businessName || refund.vendorName || 'Unknown vendor',
  invoiceNumbers:
    refund.invoicePayment?.metadata?.invoiceNumbers ||
    refund.invoiceNumbers ||
    [],
  amount: Number(refund.amount || 0),
  currencyCode: refund.currencyCode || 'UGX',
  status: refund.status,
  requestedAt: refund.requestedAt,
  processedAt: refund.processedAt || null,
  notes: refund.notes || refund.reason || null,
});

export const ApiService = {
  // --- Auth ---
  auth: {
    login: async (credentials: { email: string; password: string }) => {
      try {
        console.log("🔐 Attempting login with:", { email: credentials.email });

        const response = await api.post<LoginResponse>(
          "/auth/login",
          credentials,
        );

        console.log("✅ Login successful, response:", response.data);

        // Extract token and user from real API response
        const { accessToken, user } = response.data.data;

        // Store token
        if (accessToken) {
          localStorage.setItem("mmis_token", accessToken);
          console.log("✅ Token stored");
        }

        // Transform API user to UserProfile and store
        if (user) {
          const userProfile: UserProfile = {
            id: user.id,
            name: user.email.split("@")[0], // Use email prefix as name for now
            email: user.email,
            role: user.role as any,
            avatarUrl: undefined,
            kycStatus: user.kycStatus as any,
            isVerified: user.emailVerified,
            vendorId: user.vendorId,
            hasActiveShop: user.hasActiveShop,
            stalls: user.stalls,
            requiresAccountClaim: user.requiresAccountClaim,
            isVendor: user.role === "Vendor",
          };
          localStorage.setItem("mmis_user", JSON.stringify(userProfile));
          console.log("✅ User stored:", userProfile);
        }

        console.log("✅ Transformed user for return:", {
          id: user.id,
          role: user.role,
          stallsCount: user.stalls?.length || 0,
          isVerified: user.emailVerified,
        });

        // Return transformed response for backward compatibility
        return {
          data: {
            user: {
              id: user.id,
              name: user.email.split("@")[0],
              email: user.email,
              role: user.role,
              isVerified: user.emailVerified,
              kycStatus: user.kycStatus,
              vendorId: user.vendorId,
              hasActiveShop: user.hasActiveShop,
              stalls: user.stalls || [],
              requiresAccountClaim: user.requiresAccountClaim,
            },
            token: accessToken,
            needsOnboarding: response.data.data.needsOnboarding,
          },
        } as any;
      } catch (error: any) {
        console.error("❌ Login API Error:", {
          status: error.response?.status,
          statusText: error.response?.statusText,
          message: error.message,
          responseData: error.response?.data,
          config: {
            url: error.config?.url,
            method: error.config?.method,
            baseURL: error.config?.baseURL,
          },
        });
        throw error;
      }
    },

    register: (data: any) => api.post("/auth/register", data),

    registerSupplier: (data: any) => api.post("/auth/register-supplier", data),

    verifyEmail: (token: string) => api.post("/auth/verify-email", { token }),

    requestKabaleClaimEmail: (newEmail: string) =>
      api.post("/auth/kabale-claim/request-email", { newEmail }),

    verifyKabaleClaimEmail: (token: string) =>
      api.post("/auth/kabale-claim/verify-email", { token }),

    setKabaleClaimPassword: (password: string, confirmPassword: string) =>
      api.post("/auth/kabale-claim/set-password", { password, confirmPassword }),

    verifyVendorEmail: (token: string) =>
      api.get("/auth/verify-vendor-email", { params: { token } }),

    setVendorPassword: (token: string, password: string) =>
      api.post("/auth/set-vendor-password", { token, password }),
    verifyMarketMasterEmail: (token: string) =>
      api.get("/auth/verify-marketmaster-email", { params: { token } }),
    setMarketMasterPassword: (
      token: string,
      password: string,
      confirmPassword: string,
    ) => api.post("/auth/set-marketmaster-password", { token, password, confirmPassword }),

    verifyGateCounterEmail: (token: string) =>
      api.get("/auth/verify-gate-counter-email", { params: { token } }),
    setGateCounterPassword: (token: string, password: string) =>
      api.post("/auth/set-gate-counter-password", { token, password }),

    getMarkets: () => api.get("/auth/markets"),

    forgotPassword: (email: string) =>
      api.post("/auth/forgot-password", { email }),

    resetPassword: (token: string, password: any) =>
      api.post("/auth/reset-password", { token, password }),

    logout: () => {
      localStorage.removeItem("mmis_token");
      localStorage.removeItem("mmis_user");
      window.location.href = "/";
    },

    getMe: () => api.get("/auth/me"),
    updateProfile: (name: string) => api.post("/auth/update-profile", { name }),
    changePassword: (data: any) => api.post("/auth/change-password", data),
  },

  // --- User Applications (Role Access) ---
  applications: {
    submit: (formData: FormData) =>
      api.post("/applications/role-access", formData, {
        headers: { "Content-Type": "multipart/form-data" }, // Critical for file upload
      }),
    getMyApplications: () => api.get("/applications/me"),
  },

  // --- Gate & Financials ---
  gate: {
    // Backend should calculate VAT and Total based on category
    getFeeStructure: (category: string) =>
      api.get<{ base: number; vat: number; total: number }>(
        `/gate/fees?category=${category}`,
      ),

    // Generate the actual token after payment
    createEntryToken: (data: {
      plate: string;
      category: string;
      paymentRef: string;
    }) => api.post<GateToken>("/gate/entry", data),

    // Check exit status (calculates overstay)
    scanForExit: (tokenCode: string) =>
      api.post<{ token: GateToken; overstayFee: number; duration: number }>(
        "/gate/scan-exit",
        { tokenCode },
      ),

    // Finalize exit
    processExit: (tokenCode: string) => api.post("/gate/exit", { tokenCode }),

    getLogs: () => api.get<GateToken[]>("/gate/logs"),
  },

  financials: {
    processPayment: (data: {
      amount: number;
      method: string;
      description: string;
      taxAmount?: number;
    }) => api.post<{ txId: string }>("/financials/pay", data),
  },

  // --- Payment Module ---
  payments: {
    // Vendor payment endpoints
    getVendorSummary: (vendorId: string) =>
      api.get<{ success: boolean; data: import("../types").PaymentSummary }>(
        `/vendors/${vendorId}/payments/summary`,
      ),
    getVendorRentPayments: (vendorId: string) =>
      api.get<{
        success: boolean;
        data: {
          payments: import("../types").RentPayment[];
          total: number;
          count: number;
        };
      }>(`/vendors/${vendorId}/payments/rent`),
    getVendorTaxPayments: (vendorId: string) =>
      api.get<{ success: boolean; data: import("../types").TaxPayment[] }>(
        `/vendors/${vendorId}/payments/tax`,
      ),
    getVendorPaymentHistory: (vendorId: string) =>
      api.get<{ success: boolean; data: import("../types").PaymentHistory[] }>(
        `/vendors/${vendorId}/payments/history`,
      ),

    // Payment processing
    uploadEvidence: (vendorId: string, file: File) => {
      const formData = new FormData();
      formData.append("vendorId", vendorId);
      formData.append("file", file);
      return api.post<{ success: boolean; data: any }>(
        "/payments/evidence",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
    },
    recordRentPayment: (data: {
      vendorId: string;
      contractId?: string;
      rentPaymentId?: string;
      amount: number;
      paymentMethod: PaymentMethod | string;
      paymentDate?: string;
      transactionId?: string;
      notes?: string;
      documentId: string;
      periodMonth?: string;
    }) =>
      api.post<{ success: boolean; data: any }>("/payments/rent/record", data),
    processRentPayment: (data: {
      contractId: string;
      amount: number;
      method: PaymentMethod;
      phoneNumber?: string;
    }) =>
      // Wired to the real admin-recording endpoint — same data, kept for call-site compatibility
      api.post<{ success: boolean; data: any }>("/payments/rent/record", {
        contractId: data.contractId,
        amount: data.amount,
        paymentMethod: data.method,
        ...(data.phoneNumber ? { transactionId: data.phoneNumber } : {}),
      }),
    processTaxPayment: (data: {
      vendorId: string;
      amount: number;
      taxType: PaymentType;
      method: PaymentMethod;
      phoneNumber?: string;
    }) => {
      // Calls the new backend stub for EFRIS tax payment endpoints
      return api.post<{
        success: boolean;
        message: string;
        data: any;
      }>("/payment-ops/tax", {
        vendorId: data.vendorId,
        amount: data.amount,
        taxType: data.taxType,
        method: data.method,
        ...(data.phoneNumber ? { phoneNumber: data.phoneNumber } : {}),
      });
    },

    // Admin payment endpoints
    getAdminCollections: () =>
      api.get<{
        success: boolean;
        data: import("../types").AdminPaymentCollections;
      }>("/admin/payments/collections"),
    getOutstandingPayments: (filters?: {
      page?: number;
      limit?: number;
      search?: string;
    }) =>
      api.get<{
        success: boolean;
        data: import("../types").OutstandingPaymentListResponse;
      }>("/admin/payments/outstanding", { params: filters }),
    getVendorsWithPayments: (filters?: {
      page?: number;
      limit?: number;
      search?: string;
    }) =>
      api.get<{
        success: boolean;
        data: import("../types").AdminVendorPaymentListResponse;
      }>("/admin/payments/vendors", { params: filters }),
    sendPaymentReminder: (data: {
      vendorId: string;
      paymentType: PaymentType;
      amount: number;
    }) =>
      api.post<{ success: boolean; message: string }>(
        "/admin/payments/send-reminder",
        data,
      ),
    createInvoiceGenerationRun: (data: {
      scopeType?: string;
      scopeId?: string;
      targetMonth: number;
      targetYear: number;
      mode?: string;
      reason?: string;
    }) =>
      api.post<{ success: boolean; data: import("../types").InvoiceGenerationRun }>(
        "/admin/invoices/generation-runs",
        data,
      ),
    listInvoiceGenerationRuns: (filters?: {
      year?: number;
      month?: number;
      scopeType?: string;
      status?: string;
    }) =>
      api.get<{ success: boolean; data: import("../types").InvoiceGenerationRun[] }>(
        "/admin/invoices/generation-runs",
        { params: filters },
      ),
    getInvoiceGenerationRun: (id: string) =>
      api.get<{ success: boolean; data: import("../types").InvoiceGenerationRun }>(
        `/admin/invoices/generation-runs/${id}`,
      ),
    listAdminInvoices: (filters?: {
      vendorId?: string;
      marketId?: string;
      status?: string;
      year?: number;
      month?: number;
    }) =>
      api.get<{ success: boolean; data: import("../types").RentInvoice[] }>(
        "/admin/invoices",
        { params: filters },
      ),
    getAdminInvoice: (invoiceId: string) =>
      api.get<{ success: boolean; data: import("../types").RentInvoice }>(
        `/admin/invoices/${invoiceId}`,
      ),
    downloadAdminInvoicePdf: (invoiceId: string) =>
      api.get(`/admin/invoices/${invoiceId}/pdf`, { responseType: "arraybuffer" }),
    submitVendorPaymentClaim: (
      vendorId: string,
      data: {
        amount: number;
        paymentDate: string;
        paymentMethod: string;
        invoiceId?: string;
        claimedForBillingMonth?: string;
        reference?: string;
        notes?: string;
      },
      file?: File | null,
    ) => {
      const formData = new FormData();
      formData.append("amount", String(data.amount));
      formData.append("paymentDate", data.paymentDate);
      formData.append("paymentMethod", data.paymentMethod);
      if (data.invoiceId) formData.append("invoiceId", data.invoiceId);
      if (data.claimedForBillingMonth) formData.append("claimedForBillingMonth", data.claimedForBillingMonth);
      if (data.reference) formData.append("reference", data.reference);
      if (data.notes) formData.append("notes", data.notes);
      if (file) formData.append("file", file);
      return api.post<{ success: boolean; data: import("../types").PaymentClaim }>(
        `/vendors/${vendorId}/payment-claims`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
    },
    listVendorPaymentClaims: (vendorId: string, filters?: { status?: string }) =>
      api.get<{ success: boolean; data: import("../types").PaymentClaim[] }>(
        `/vendors/${vendorId}/payment-claims`,
        { params: filters },
      ),
    listAdminPaymentClaims: (filters?: { marketId?: string; status?: string }) =>
      api.get<{ success: boolean; data: import("../types").PaymentClaim[] }>(
        "/admin/payment-claims",
        { params: filters },
      ),
    getAdminPaymentClaim: (id: string) =>
      api.get<{ success: boolean; data: import("../types").PaymentClaim }>(
        `/admin/payment-claims/${id}`,
      ),
    approvePaymentClaim: (id: string, data?: { notes?: string; invoiceId?: string }) =>
      api.post<{ success: boolean; data: any }>(
        `/admin/payment-claims/${id}/approve`,
        data || {},
      ),
    rejectPaymentClaim: (id: string, data: { reason: string }) =>
      api.post<{ success: boolean; data: import("../types").PaymentClaim }>(
        `/admin/payment-claims/${id}/reject`,
        data,
      ),
    listVendorInvoices: (vendorId: string, filters?: { status?: string; year?: number; month?: number }) =>
      api.get<{ success: boolean; data: import("../types").RentInvoice[] }>(
        `/vendors/${vendorId}/invoices`,
        { params: filters },
      ),
    getVendorInvoice: (vendorId: string, invoiceId: string) =>
      api.get<{ success: boolean; data: import("../types").RentInvoice }>(
        `/vendors/${vendorId}/invoices/${invoiceId}`,
      ),
    downloadVendorInvoicePdf: (vendorId: string, invoiceId: string) =>
      api.get(`/vendors/${vendorId}/invoices/${invoiceId}/pdf`, { responseType: "arraybuffer" }),
    createVendorPaymentAttempt: (
      vendorId: string,
      data: {
        invoiceIds: string[];
        selectionMode: import("../types").PaymentAttemptSelectionMode;
        amount?: number;
        paymentMethod: {
          type: string;
          country_code?: string;
          phone_number?: string;
          network?: string;
        };
        customer?: {
          email: string;
          name?: {
            first?: string;
            last?: string;
          };
          phone?: {
            country_code?: string;
            number?: string;
          };
        };
        sandboxScenario?: string;
      },
    ) =>
      api
        .post<{ success: boolean; data: import("../types").PaymentAttempt }>(
          `/vendors/${vendorId}/payments/attempts`,
          data,
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: normalizePaymentAttempt(response.data.data),
          },
        })),
    listVendorPaymentAttempts: (
      vendorId: string,
      filters?: { status?: string; limit?: number },
    ) =>
      api
        .get<{ success: boolean; data: import("../types").PaymentAttempt[] }>(
          `/vendors/${vendorId}/payments/attempts`,
          { params: filters },
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: (response.data.data || []).map((attempt) =>
              normalizePaymentAttempt(attempt),
            ),
          },
        })),
    getVendorPaymentAttemptStatus: (vendorId: string, attemptId: string) =>
      api
        .get<{ success: boolean; data: import("../types").PaymentAttempt }>(
          `/vendors/${vendorId}/payments/attempts/${attemptId}/status`,
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: normalizePaymentAttempt(response.data.data),
          },
        })),
    refreshVendorPaymentAttempt: (vendorId: string, attemptId: string) =>
      api
        .post<{ success: boolean; data: import("../types").PaymentAttempt }>(
          `/vendors/${vendorId}/payments/attempts/${attemptId}/refresh`,
          {},
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: normalizePaymentAttempt(response.data.data),
          },
        })),
    downloadVendorPaymentReceiptPdf: (vendorId: string, paymentId: string) =>
      api.get(`/vendors/${vendorId}/payments/receipts/${paymentId}/pdf`, {
        responseType: "arraybuffer",
      }),
    listAdminOnlinePaymentAttempts: (filters?: {
      marketId?: string;
      status?: string;
      search?: string;
      limit?: number;
    }) =>
      api
        .get<{ success: boolean; data: import("../types").PaymentAttempt[] }>(
          '/admin/payments/online',
          { params: filters },
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: (response.data.data || []).map((attempt) =>
              normalizePaymentAttempt(attempt),
            ),
          },
        })),
    getAdminOnlinePaymentAttemptDetail: (attemptId: string) =>
      api
        .get<{ success: boolean; data: import("../types").PaymentAttempt }>(
          `/admin/payments/online/${attemptId}`,
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: normalizePaymentAttempt(response.data.data),
          },
        })),
    reverifyAdminOnlinePaymentAttempt: (
      attemptId: string,
      data?: { providerTransactionId?: string | null },
    ) =>
      api
        .post<{ success: boolean; data: import("../types").PaymentAttempt }>(
          `/admin/payments/online/${attemptId}/reverify`,
          data || {},
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: normalizePaymentAttempt(response.data.data),
          },
        })),
    listAdminWebhookEvents: (filters?: { status?: string; limit?: number }) =>
      api
        .get<{ success: boolean; data: import("../types").WebhookEventRecord[] }>(
          '/admin/payments/webhooks',
          { params: filters },
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: (response.data.data || []).map((event) =>
              normalizeWebhookEvent(event),
            ),
          },
        })),
    reprocessAdminWebhookEvent: (eventId: string) =>
      api.post<{ success: boolean; data: any }>(
        `/admin/payments/webhooks/${eventId}/reprocess`,
        {},
      ),
    listAdminRefundRecords: (filters?: {
      marketId?: string;
      status?: string;
      vendorId?: string;
      limit?: number;
    }) =>
      api
        .get<{ success: boolean; data: import("../types").AdminRefundRecord[] }>(
          '/admin/refunds',
          { params: filters },
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: (response.data.data || []).map((refund) =>
              normalizeRefundRecord(refund),
            ),
          },
        })),
    createAdminRefundRecord: (data: {
      invoicePaymentId: string;
      amount: number;
      reason: string;
      notes?: string;
    }) =>
      api
        .post<{ success: boolean; data: import("../types").AdminRefundRecord }>(
          '/admin/refunds',
          data,
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: normalizeRefundRecord(response.data.data),
          },
        })),
    updateAdminRefundStatus: (
      refundId: string,
      data: { status: 'REQUESTED' | 'APPROVED' | 'PROCESSED' | 'REJECTED'; notes?: string },
    ) =>
      api
        .post<{ success: boolean; data: import("../types").AdminRefundRecord }>(
          `/admin/refunds/${refundId}/status`,
          data,
        )
        .then((response) => ({
          ...response,
          data: {
            ...response.data,
            data: normalizeRefundRecord(response.data.data),
          },
        })),
    getMockVendorPaymentsOverview: (_vendorId: string) =>
      resolveMockResponse(getMockVendorPaymentOverview()),
    listMockVendorPayableInvoices: (_vendorId: string) =>
      resolveMockResponse(mockVendorInvoices.filter((invoice) => ['OPEN', 'PARTIALLY_PAID', 'OVERDUE', 'PAID'].includes(invoice.status))),
    listMockVendorPaymentAttempts: (_vendorId: string) =>
      resolveMockResponse(mockPaymentAttempts),
    listMockVendorOfflinePaymentSubmissions: (_vendorId: string) =>
      resolveMockResponse(mockOfflinePaymentSubmissions),
    previewMockPaymentAllocation: (_vendorId: string, invoiceIds: string[], amount: number) =>
      resolveMockResponse(buildAllocationPreview(invoiceIds, amount)),
    createMockVendorPaymentAttempt: (
      _vendorId: string,
      data: {
        invoiceIds: string[];
        selectionMode: import("../types").PaymentAttemptSelectionMode;
        amount: number;
      },
    ) => {
      const firstInvoice = mockVendorInvoices.find((invoice) => invoice.id === data.invoiceIds[0]);
      const attempt: PaymentAttempt = {
        id: `pat-mock-created-${Date.now()}`,
        vendorId: _vendorId,
        attemptReference: `PAT-MOCK-${Date.now()}`,
        provider: 'FLUTTERWAVE',
        providerTxRef: `MMIS-MOCK-${Date.now()}`,
        status: 'REDIRECTED',
        selectionMode: data.selectionMode,
        requestedAmount: data.amount,
        confirmedAmount: null,
        currencyCode: 'UGX',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null,
        paymentMethodHint: 'MOBILE_MONEY',
        checkoutUrl: 'https://checkout.flutterwave.com/mock-created',
        statusMessage: 'Mock attempt created. Redirect would start here in the real integration.',
        invoices: data.invoiceIds.map((invoiceId) => {
          const invoice = mockVendorInvoices.find((item) => item.id === invoiceId) || firstInvoice!;
          return {
            invoiceId: invoice.id,
            invoiceNumber: invoice.invoiceNumber || invoice.id,
            billingLabel: `${invoice.billingYear}-${String(invoice.billingMonth).padStart(2, "0")}`,
            outstandingAmount: invoice.outstandingAmount,
            status: invoice.status,
          };
        }),
      };
      return resolveMockResponse(attempt);
    },
    getMockAdminBillingOverview: () =>
      resolveMockResponse(getMockAdminBillingOverview()),
    listMockAdminInvoiceGenerationRuns: () =>
      resolveMockResponse(mockAdminInvoiceGenerationRuns as InvoiceGenerationRun[]),
    listMockAdminInvoices: () =>
      resolveMockResponse(mockVendorInvoices as RentInvoice[]),
    listMockAdminVendorBillingRows: () =>
      resolveMockResponse(mockAdminVendorRows as AdminVendorPaymentRow[]),
    listMockAdminOnlinePayments: () =>
      resolveMockResponse(mockPaymentAttempts as PaymentAttempt[]),
    listMockAdminOfflinePayments: () =>
      resolveMockResponse(mockAdminPaymentClaims as PaymentClaim[]),
    listMockAdminRefunds: () =>
      resolveMockResponse(mockAdminRefunds as AdminRefundRecord[]),
    listMockAdminWebhookEvents: () =>
      resolveMockResponse(mockWebhookEvents as WebhookEventRecord[]),
  },

  // --- Vendors & General ---
  vendors: {
    getById: (id: string) => api.get<Vendor>(`/vendors/${id}`),
    setupShop: (data: {
      marketId: string;
      shopName: string;
      taxIdNumber: string;
      tinDocument: File;
      stallNumber?: string;
      monthlyRent?: number;
      levelId?: string;             // Optional: floor/level UUID from market.levels[]
      bankName?: string;
      bankAccountNumber?: string;
      mobileMoneyNumber?: string;
      mobileMoneyNetwork?: string;
    }) => {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) formData.append(key, value as any);
      });
      return api.post("/vendors/setup-shop", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    setupSupplier: (data: {
      businessName: string;
      businessType: string;
      taxIdNumber: string;
      tinDocument: File;
      bankName?: string;
      bankAccountNumber?: string;
      mobileMoneyNumber?: string;
      mobileMoneyNetwork?: string;
    }) => {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) formData.append(key, value as any);
      });
      return api.post("/suppliers/setup-profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },

    // setupFacility — backward-compatible alias for setupShop using old parameter names
    setupFacility: (data: {
      marketId: string;
      facilityName: string;          // maps → shopName
      taxIdNumber: string;
      tinDocument: File;
      unitNumber?: string;           // maps → stallNumber
      monthlyRent?: number;
      levelId?: string;             // Optional: floor/level UUID from market.levels[]
      mobileMoneyNumber?: string;
      mobileMoneyNetwork?: string;
    }) => {
      const formData = new FormData();
      formData.append("marketId", data.marketId);
      formData.append("shopName", data.facilityName);
      formData.append("taxIdNumber", data.taxIdNumber);
      formData.append("tinDocument", data.tinDocument);
      if (data.unitNumber)         formData.append("stallNumber", data.unitNumber);
      if (data.levelId)            formData.append("levelId", data.levelId);
      if (data.monthlyRent)        formData.append("monthlyRent", String(data.monthlyRent));
      if (data.mobileMoneyNumber)  formData.append("mobileMoneyNumber", data.mobileMoneyNumber);
      if (data.mobileMoneyNetwork) formData.append("mobileMoneyNetwork", data.mobileMoneyNetwork);
      return api.post("/vendors/setup-shop", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
  },

  // --- Products ---
  products: {
    // Create product
    create: (vendorId: string, productData: any) =>
      api.post(`/vendors/${vendorId}/products`, productData),

    // List products by vendor with optional filtering
    listByVendor: (vendorId: string, filters?: any) => {
      const params = new URLSearchParams();
      if (filters?.category) params.append("category", filters.category);
      if (filters?.page) params.append("page", filters.page);
      if (filters?.limit) params.append("limit", filters.limit);

      const queryString = params.toString();
      return api.get<any>(
        `/vendors/${vendorId}/products${queryString ? "?" + queryString : ""}`,
      );
    },

    // Get product details
    getById: (productId: string) => api.get<any>(`/products/${productId}`),

    // Update product
    update: (productId: string, productData: any) =>
      api.patch(`/products/${productId}`, productData),

    // Delete/Archive product
    delete: (productId: string, reason?: string) =>
      api.delete(`/products/${productId}`, {
        data: { reason: reason || "Discontinued" },
      }),

    // Bulk upload
    bulkUpload: (vendorId: string, file: File, dryRun?: boolean) => {
      const formData = new FormData();
      formData.append("file", file);
      if (dryRun) formData.append("dryRun", "true");

      return api.post<any>(
        `/vendors/${vendorId}/products/bulk-upload`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
    },
  },

  // --- SuperAdmin ---
  superadmin: {
    // Create a new vendor
    createVendor: (vendorData: any) =>
      api.post("/superadmin/vendors", vendorData),

    // Delete a vendor
    deleteVendor: (id: string) => api.delete(`/superadmin/vendors/${id}`),

    // Approve a vendor registration
    approveVendor: (id: string) =>
      api.post(`/superadmin/vendors/${id}/approve`),

    // Reject a vendor registration
    rejectVendor: (id: string) => api.post(`/superadmin/vendors/${id}/reject`),

    // Get all markets — now uses real API instead of mock constant
    getMarkets: () =>
      api.get<{ success: boolean; data: Market[] }>("/markets").then(
        (res) => res.data.data
      ),
    inviteMarketMaster: (payload: { email: string; marketId: string }) =>
      api.post("/auth/invite-marketmaster", payload),
  },

  // --- Market Info (for prefilling onboarding forms) ---
  markets: {
    // Full market detail: name, averageRent, levels, sections, gates
    getDetails: (marketId: string) =>
      api.get<{ success: boolean; data: any }>(`/markets/${marketId}`).then(
        (res) => res.data.data
      ),

    // Convenience: just the levels array for the Level dropdown
    getLevels: (marketId: string) =>
      api.get<{ success: boolean; data: any }>(`/markets/${marketId}`).then(
        (res) => (res.data.data?.levels ?? []) as { id: string; levelNumber: number; levelName?: string }[]
      ),

    // List all markets (same as superadmin.getMarkets but namespaced clearly)
    list: () => api.get<{ success: boolean; data: Market[] }>("/markets").then((res) => res.data.data),
  },

  notifications: {
    getAll: () => api.get<any>("/notifications"),
    markAsRead: (id: string) => api.patch<any>(`/notifications/${id}/read`),
  },

  // --- AI ---
  ai: {
    chat: (message: string) => api.post("/ai/chat", { message }),
    summarize: (text: string) => api.post("/ai/summarize", { text }),
  },

  // --- Tickets ---
  tickets: {
    createTicket: (data: any) => api.post("/tickets", data),
    getTickets: (params?: any) => api.get("/tickets", { params }),
    getTicketById: (id: string) => api.get(`/tickets/${id}`),
    updateStatus: (id: string, status: string) => api.patch(`/tickets/${id}/status`, { status }),
    assignTicket: (id: string, assignedToId: string) => api.post(`/tickets/${id}/assign`, { assignedToId }),
  },

  // --- Market Staff ---
  staff: {
    getGateCounters: () => api.get("/market/staff/gate-counters"),
    createGateCounter: (data: any) =>
      api.post("/market/staff/gate-counters", data),
    deleteGateCounter: (id: string) =>
      api.delete(`/market/staff/gate-counters/${id}`),
  },
  tokens: {
    generateEntry: (data: any) => api.post("/market/tokens/entry", data),
    getDetails: (code: string) => api.get(`/market/tokens/${code}`),
    recordDispatch: (data: any) => api.post("/market/tokens/dispatch", data),
    recordExit: (data: any) => api.post("/market/tokens/exit", data),
    getVehicleHistory: (plateNumber: string) => api.get(`/market/tokens/vehicle/${plateNumber}`),
  },
};

export default api;
