import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  FileUp,
  Loader2,
  RefreshCcw,
  Search,
  Wallet,
} from 'lucide-react';
import { ApiService } from '../services/api';
import {
  AdminPaymentCollections,
  AdminVendorPaymentRow,
  InvoiceGenerationRun,
  OutstandingPayment,
  PaymentClaim,
  PaymentMethod,
  PaymentSummary,
  RentInvoice,
  RentPayment,
} from '../types';
import { LegacyPagination } from '../types/base';

const initialPagination: LegacyPagination = {
  currentPage: 1,
  totalPages: 1,
  totalCount: 0,
  limit: 10,
  hasNext: false,
  hasPrev: false,
};

const inputClassName = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100';
const formatCurrencyAmount = (value: number | string | null | undefined) => {
  const numericValue = Number(value || 0);
  if (!Number.isFinite(numericValue) || Math.abs(numericValue) < 0.000001) {
    return '0';
  }

  return new Intl.NumberFormat('en-UG', {
    minimumFractionDigits: Number.isInteger(numericValue) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(numericValue);
};
const monthOptions = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

const statusBadgeClassName = (status?: string) => {
  switch (status) {
    case 'PAID':
    case 'APPROVED':
    case 'COMPLETED':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'PARTIALLY_PAID':
    case 'SUBMITTED':
    case 'UNDER_REVIEW':
    case 'PENDING':
    case 'OPEN':
    case 'RUNNING':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'OVERDUE':
    case 'REJECTED':
    case 'FAILED':
    case 'PARTIAL_FAILURE':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    case 'SUPERSEDED':
    case 'VOID':
    case 'CANCELLED':
    case 'SKIPPED_ALREADY_EXISTS':
      return 'border border-slate-200 bg-slate-100 text-slate-700';
    default:
      return 'border border-indigo-200 bg-indigo-100 text-indigo-700';
  }
};

export const AdminPaymentDashboard: React.FC = () => {
  const [collections, setCollections] = useState<AdminPaymentCollections | null>(null);
  const [outstandingPayments, setOutstandingPayments] = useState<OutstandingPayment[]>([]);
  const [outstandingPagination, setOutstandingPagination] = useState<LegacyPagination>(initialPagination);
  const [vendors, setVendors] = useState<AdminVendorPaymentRow[]>([]);
  const [pagination, setPagination] = useState<LegacyPagination>(initialPagination);
  const [search, setSearch] = useState('');
  const [outstandingSearch, setOutstandingSearch] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [vendorSummary, setVendorSummary] = useState<PaymentSummary | null>(null);
  const [vendorLedger, setVendorLedger] = useState<RentPayment[]>([]);
  const [vendorInvoices, setVendorInvoices] = useState<RentInvoice[]>([]);
  const [generationRuns, setGenerationRuns] = useState<InvoiceGenerationRun[]>([]);
  const [claims, setClaims] = useState<PaymentClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [outstandingLoading, setOutstandingLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [claimActionState, setClaimActionState] = useState<{ claimId: string; action: 'approve' | 'reject' } | null>(null);
  const [expandedRunIds, setExpandedRunIds] = useState<Record<string, boolean>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [runState, setRunState] = useState<'idle' | 'running'>('idle');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    rentPaymentId: '',
    amount: '',
    paymentMethod: PaymentMethod.CASH,
    paymentDate: '',
    transactionId: '',
    notes: '',
    periodMonth: '',
  });
  const [generationForm, setGenerationForm] = useState({
    targetMonth: new Date().getMonth() + 1,
    targetYear: new Date().getFullYear(),
    scopeType: 'ALL',
    mode: 'MANUAL',
    reason: '',
  });

  const selectedVendor = useMemo(
    () => vendors.find((item) => item.vendorId === selectedVendorId) || null,
    [vendors, selectedVendorId]
  );

  const fileBaseUrl = useMemo(() => {
    if (import.meta.env.VITE_API_FILE_BASE_URL) {
      return import.meta.env.VITE_API_FILE_BASE_URL as string;
    }
    return import.meta.env.PROD ? window.location.origin : 'http://localhost:5000';
  }, []);

  const selectedVendorInvoiceTotals = useMemo(() => {
    const activeInvoices = vendorInvoices.filter((invoice) => !['SUPERSEDED', 'VOID'].includes(invoice.status));
    return activeInvoices.reduce(
      (acc, invoice) => {
        acc.outstanding += invoice.outstandingAmount || 0;
        if (invoice.status === 'OVERDUE') acc.overdue += invoice.outstandingAmount || 0;
        if (['OPEN', 'PARTIALLY_PAID'].includes(invoice.status)) acc.pending += invoice.outstandingAmount || 0;
        return acc;
      },
      { outstanding: 0, overdue: 0, pending: 0 }
    );
  }, [vendorInvoices]);

  const formatRangeText = (itemsCount: number, state: LegacyPagination) => {
    const start = itemsCount ? ((state.currentPage - 1) * state.limit) + 1 : 0;
    const end = Math.min(state.currentPage * state.limit, state.totalCount);
    return `Showing ${start} to ${end} of ${state.totalCount}`;
  };

  const getMonthLabel = (month: number) =>
    monthOptions.find((option) => option.value === month)?.label || `Month ${month}`;

  const toggleRunItems = (runId: string) => {
    setExpandedRunIds((prev) => ({
      ...prev,
      [runId]: !prev[runId],
    }));
  };

  const loadVendorLedger = async (vendorId: string) => {
    const [summaryRes, rentRes, invoiceRes] = await Promise.allSettled([
      ApiService.payments.getVendorSummary(vendorId),
      ApiService.payments.getVendorRentPayments(vendorId),
      ApiService.payments.listVendorInvoices(vendorId),
    ]);

    setVendorSummary(summaryRes.status === 'fulfilled' ? summaryRes.value.data.data : null);
    setVendorLedger(rentRes.status === 'fulfilled' ? (rentRes.value.data.data.payments || []) : []);
    setVendorInvoices(invoiceRes.status === 'fulfilled' ? (invoiceRes.value.data.data || []) : []);
    setForm((prev) => ({ ...prev, rentPaymentId: '' }));
  };

  const loadOutstandingPayments = async (
    page = outstandingPagination.currentPage,
    nextSearch = outstandingSearch,
    showSpinner = true
  ) => {
    if (showSpinner) setOutstandingLoading(true);
    try {
      const response = await ApiService.payments.getOutstandingPayments({
        page,
        limit: outstandingPagination.limit,
        search: nextSearch || undefined,
      });
      setOutstandingPayments(response.data.data.rows || []);
      setOutstandingPagination(response.data.data.pagination || initialPagination);
    } catch (error: any) {
      setLoadError(error?.response?.data?.message || error?.message || 'Failed to load outstanding items.');
    } finally {
      if (showSpinner) setOutstandingLoading(false);
    }
  };

  const loadBillingSidePanels = async () => {
    const [runsRes, claimsRes] = await Promise.allSettled([
      ApiService.payments.listInvoiceGenerationRuns(),
      ApiService.payments.listAdminPaymentClaims({ status: 'SUBMITTED' }),
    ]);
    setGenerationRuns(runsRes.status === 'fulfilled' ? (runsRes.value.data.data || []) : []);
    setClaims(claimsRes.status === 'fulfilled' ? (claimsRes.value.data.data || []) : []);
  };

  const loadDashboard = async (page = pagination.currentPage, nextSearch = search, preserveVendorId?: string) => {
    if (!loading) setTableLoading(true);
    setLoadError(null);

    try {
      const [collectionsRes, vendorListRes] = await Promise.allSettled([
        ApiService.payments.getAdminCollections(),
        ApiService.payments.getVendorsWithPayments({ page, limit: pagination.limit, search: nextSearch || undefined }),
      ]);

      if (collectionsRes.status === 'fulfilled') setCollections(collectionsRes.value.data.data);

      if (vendorListRes.status !== 'fulfilled') {
        throw vendorListRes.reason;
      }

      const rows = vendorListRes.value.data.data.rows || [];
      const nextPagination = vendorListRes.value.data.data.pagination || initialPagination;
      setVendors(rows);
      setPagination(nextPagination);

      const visibleSelectedVendorId = rows.some((item: AdminVendorPaymentRow) => item.vendorId === selectedVendorId)
        ? selectedVendorId
        : '';
      const nextVendorId = preserveVendorId || visibleSelectedVendorId || rows[0]?.vendorId || '';
      if (nextVendorId) {
        setSelectedVendorId(nextVendorId);
        void loadVendorLedger(nextVendorId);
      } else {
        setSelectedVendorId('');
        setVendorSummary(null);
        setVendorLedger([]);
        setVendorInvoices([]);
      }

      await Promise.all([
        loadOutstandingPayments(1, outstandingSearch, false),
        loadBillingSidePanels(),
      ]);
    } catch (error: any) {
      setLoadError(error?.response?.data?.message || error?.message || 'Failed to load payment administration data.');
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard(1, '');
  }, []);

  const handleVendorChange = async (vendorId: string) => {
    setSelectedVendorId(vendorId);
    await loadVendorLedger(vendorId);
  };

  const handleSearchSubmit = async () => {
    await loadDashboard(1, search, '');
  };

  const handleRecordPayment = async () => {
    setSaveError(null);
    setSaveSuccess(null);

    if (!selectedVendorId) {
      setSaveError('Select a vendor first.');
      return;
    }
    if (!evidenceFile) {
      setSaveError('Upload the receipt or payment evidence first.');
      return;
    }
    if (!form.amount || Number(form.amount) <= 0) {
      setSaveError('Enter a valid payment amount.');
      return;
    }
    if (!form.periodMonth) {
      setSaveError('Select the rent month first.');
      return;
    }

    try {
      setSaving(true);
      const evidence = await ApiService.payments.uploadEvidence(selectedVendorId, evidenceFile);
      await ApiService.payments.recordRentPayment({
        vendorId: selectedVendorId,
        rentPaymentId: form.rentPaymentId || undefined,
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
        paymentDate: form.paymentDate || undefined,
        transactionId: form.transactionId || undefined,
        notes: form.notes || undefined,
        documentId: evidence.data.data.id,
        periodMonth: form.periodMonth,
      });
      setEvidenceFile(null);
      setForm({
        rentPaymentId: '',
        amount: '',
        paymentMethod: PaymentMethod.CASH,
        paymentDate: '',
        transactionId: '',
        notes: '',
        periodMonth: '',
      });
      setSaveSuccess('Payment saved successfully.');
      await loadDashboard(pagination.currentPage, search, selectedVendorId);
    } catch (error: any) {
      setSaveError(error?.response?.data?.message || error?.message || 'Failed to save payment.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateInvoices = async () => {
    setSaveError(null);
    setSaveSuccess(null);
    try {
      setRunState('running');
      await ApiService.payments.createInvoiceGenerationRun({
        targetMonth: generationForm.targetMonth,
        targetYear: generationForm.targetYear,
        scopeType: generationForm.scopeType,
        mode: generationForm.mode,
        reason: generationForm.reason || undefined,
        ...(generationForm.scopeType === 'VENDOR' && selectedVendorId ? { scopeId: selectedVendorId } : {}),
        ...(generationForm.scopeType === 'MARKET' && selectedVendor?.marketId ? { scopeId: selectedVendor.marketId } : {}),
      });
      setSaveSuccess('Invoice generation run started successfully.');
      await loadBillingSidePanels();
      if (selectedVendorId) {
        await loadVendorLedger(selectedVendorId);
      }
    } catch (error: any) {
      setSaveError(error?.response?.data?.message || error?.message || 'Failed to start invoice generation.');
    } finally {
      setRunState('idle');
    }
  };

  const handleApproveClaim = async (claimId: string, invoiceId?: string | null) => {
    try {
      setClaimActionState({ claimId, action: 'approve' });
      await ApiService.payments.approvePaymentClaim(claimId, invoiceId ? { invoiceId } : {});
      setSaveSuccess('Payment claim approved successfully.');
      await loadDashboard(pagination.currentPage, search, selectedVendorId);
    } catch (error: any) {
      setSaveError(error?.response?.data?.message || error?.message || 'Failed to approve payment claim.');
    } finally {
      setClaimActionState(null);
    }
  };

  const handleRejectClaim = async (claimId: string) => {
    try {
      setClaimActionState({ claimId, action: 'reject' });
      await ApiService.payments.rejectPaymentClaim(claimId, { reason: 'Rejected from admin billing dashboard.' });
      setSaveSuccess('Payment claim rejected.');
      await loadBillingSidePanels();
    } catch (error: any) {
      setSaveError(error?.response?.data?.message || error?.message || 'Failed to reject payment claim.');
    } finally {
      setClaimActionState(null);
    }
  };

  const handleDownloadInvoice = async (invoiceId: string) => {
    try {
      setDownloadingInvoiceId(invoiceId);
      const response = await ApiService.payments.downloadAdminInvoicePdf(invoiceId);
      const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
      // if (!pdfBlob.size) {
      //   throw new Error('The downloaded invoice PDF is empty.');
      // }
      const blobUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${invoiceId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 5000);
    } catch (error: any) {
      setSaveError(error?.response?.data?.message || error?.message || 'Failed to download invoice PDF.');
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-slate-600">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="font-medium">Loading payment administration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-white p-6">
        <h2 className="text-2xl font-bold text-slate-900">Payment Administration</h2>
        <p className="text-slate-600">Super admins see all markets. Market admins are automatically limited to their own market. This page now includes invoice generation and payment-claim review.</p>
      </div>

      {loadError && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">{loadError}</div>}
      {saveError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{saveError}</div>}
      {saveSuccess && <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">{saveSuccess}</div>}

      {collections && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-xl border bg-white p-5"><Wallet className="mb-2 text-blue-600" /><div className="text-sm text-slate-500">Total Revenue</div><div className="text-2xl font-bold">{collections.totalRevenue.toLocaleString()} UGX</div></div>
          <div className="rounded-xl border bg-white p-5"><CheckCircle2 className="mb-2 text-green-600" /><div className="text-sm text-slate-500">This Month</div><div className="text-2xl font-bold">{collections.monthlyRevenue.toLocaleString()} UGX</div></div>
          <div className="rounded-xl border bg-white p-5"><Loader2 className="mb-2 text-amber-600" /><div className="text-sm text-slate-500">Pending</div><div className="text-2xl font-bold">{collections.pendingPayments.toLocaleString()} UGX</div></div>
          <div className="rounded-xl border bg-white p-5"><AlertTriangle className="mb-2 text-red-600" /><div className="text-sm text-slate-500">Overdue</div><div className="text-2xl font-bold">{collections.overduePayments.toLocaleString()} UGX</div></div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Monthly Invoice Generation</h3>
              <p className="text-sm text-slate-500">Trigger invoice generation manually if automation fails. Forced regeneration keeps the full audit trail.</p>
            </div>
            <RefreshCcw className="text-indigo-600" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Target month</span>
              <select className={inputClassName} value={generationForm.targetMonth} onChange={(e) => setGenerationForm({ ...generationForm, targetMonth: Number(e.target.value) })}>
                {monthOptions.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Target year</span>
              <input className={inputClassName} type="number" min="2024" value={generationForm.targetYear} onChange={(e) => setGenerationForm({ ...generationForm, targetYear: Number(e.target.value) })} />
            </label>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Scope</span>
              <select className={inputClassName} value={generationForm.scopeType} onChange={(e) => setGenerationForm({ ...generationForm, scopeType: e.target.value })}>
                <option value="ALL">ALL</option>
                <option value="MARKET">MARKET</option>
                <option value="VENDOR">VENDOR</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Mode</span>
              <select className={inputClassName} value={generationForm.mode} onChange={(e) => setGenerationForm({ ...generationForm, mode: e.target.value })}>
                <option value="MANUAL">MANUAL</option>
                <option value="FORCE_REGENERATION">FORCE_REGENERATION</option>
              </select>
            </label>
          </div>
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Reason</span>
            <textarea className={inputClassName} rows={3} value={generationForm.reason} onChange={(e) => setGenerationForm({ ...generationForm, reason: e.target.value })} />
          </label>
          <button onClick={handleGenerateInvoices} disabled={runState === 'running' || (generationForm.scopeType === 'VENDOR' && !selectedVendorId)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60">
            {runState === 'running' && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{runState === 'running' ? 'Generating Invoices...' : 'Generate Invoices'}</span>
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="border-b p-6">
            <h3 className="text-lg font-semibold">Invoice Generation History</h3>
            <p className="text-sm text-slate-500">Latest manual, automatic, and forced regeneration runs.</p>
          </div>
          <div className="max-h-[360px] divide-y overflow-y-auto">
            {generationRuns.map((run) => (
              <div key={run.id} className="flex items-start justify-between gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                    <span>{run.triggerType}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(run.status)}`}>{run.status.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="text-sm text-slate-500">{getMonthLabel(run.runMonth)} {run.runYear} • {run.scopeType}{run.scopeId ? ` • ${run.scopeId}` : ''}</div>
                  <div className="mt-1 text-xs text-slate-400">{run.reason || 'No reason captured'}</div>
                  {!!run.items?.filter((item) => item.result === 'CREATED' || item.result === 'REGENERATED').length && (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => toggleRunItems(run.id)}
                        className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left transition hover:bg-slate-100"
                      >
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Run item details</div>
                          <div className="mt-1 text-xs text-slate-500">
                            {run.items.filter((item) => item.result === 'CREATED' || item.result === 'REGENERATED').length} item(s)
                          </div>
                        </div>
                        <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${expandedRunIds[run.id] ? 'rotate-180' : ''}`} />
                      </button>
                      {expandedRunIds[run.id] && (
                        <div className="space-y-2 border-t border-slate-200 px-3 py-3">
                          {run.items
                            .filter((item) => item.result === 'CREATED' || item.result === 'REGENERATED')
                            .slice(0, 6)
                            .map((item) => (
                              <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-600">
                                <div className="font-medium text-slate-800">
                                  {item.result === 'CREATED' ? 'Invoice created' : 'Invoice regenerated'}
                                </div>
                                {item.invoiceId && <div>Invoice ID: {item.invoiceId}</div>}
                                {item.vendorId && <div>Vendor ID: {item.vendorId}</div>}
                                {item.rentContractId && <div>Contract ID: {item.rentContractId}</div>}
                                {item.reason && <div>Note: {item.reason}</div>}
                              </div>
                            ))}
                          {run.items.filter((item) => item.result === 'CREATED' || item.result === 'REGENERATED').length > 6 && (
                            <div className="text-xs text-slate-500">
                              +{run.items.filter((item) => item.result === 'CREATED' || item.result === 'REGENERATED').length - 6} more item(s)
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="text-right text-sm text-slate-500">
                  <div>{run.summaryJson?.created || 0} invoice{(run.summaryJson?.created || 0) === 1 ? '' : 's'} created</div>
                  <div>{run.summaryJson?.regenerated || 0} invoice{(run.summaryJson?.regenerated || 0) === 1 ? '' : 's'} regenerated</div>
                  <div>{run.summaryJson?.failed || 0} failed</div>
                </div>
              </div>
            ))}
            {!generationRuns.length && <div className="p-5 text-sm text-slate-500">No generation runs found yet.</div>}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="flex flex-col gap-4 border-b p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold">Vendor Payment Overview</h3>
            <p className="text-sm text-slate-500">Showing 10 vendors per page. More rows load only when you move between pages.</p>
          </div>
          <div className="flex w-full gap-2 md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" placeholder="Search vendor name, code, email" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()} />
            </div>
            <button className="rounded-xl bg-indigo-600 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-indigo-700" onClick={handleSearchSubmit}>Search</button>
          </div>
        </div>
        <div className="relative overflow-x-auto">
          {tableLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          )}
          <div className="max-h-[500px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-[1] bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left">Vendor</th>
                  <th className="px-4 py-3 text-left">Market</th>
                  <th className="px-4 py-3 text-left">Shops</th>
                  <th className="px-4 py-3 text-right">Outstanding</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {vendors.map((vendor) => (
                  <tr key={vendor.vendorId} className={`cursor-pointer transition hover:bg-slate-50 ${selectedVendorId === vendor.vendorId ? 'bg-blue-50' : ''}`} onClick={() => handleVendorChange(vendor.vendorId)}>
                    <td className="px-4 py-3"><div className="font-medium">{vendor.vendorName}</div><div className="text-xs text-slate-500">{vendor.vendorCode}</div></td>
                    <td className="px-4 py-3">{vendor.marketName}</td>
                    <td className="px-4 py-3">{vendor.shopNumbers.join(', ') || 'N/A'}</td>
                    <td className="px-4 py-3 text-right">{vendor.totalOutstanding.toLocaleString()} UGX</td>
                    <td className="px-4 py-3 text-right">{vendor.totalPaid.toLocaleString()} UGX</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(vendor.paymentStatus)}`}>{vendor.paymentStatus}</span>
                    </td>
                  </tr>
                ))}
                {!vendors.length && <tr><td className="px-4 py-6 text-slate-500" colSpan={6}>No vendors found for this page/filter.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex items-center justify-between border-t bg-slate-50 px-6 py-4">
          <div className="text-sm text-slate-600">{formatRangeText(vendors.length, pagination)} vendors</div>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border bg-white px-3 py-2 disabled:opacity-50" disabled={!pagination.hasPrev || tableLoading} onClick={() => loadDashboard(pagination.currentPage - 1, search)}><ChevronLeft size={16} /></button>
            <div className="rounded-lg border bg-white px-4 py-2 text-sm">Page {pagination.currentPage} of {pagination.totalPages}</div>
            <button className="rounded-lg border bg-white px-3 py-2 disabled:opacity-50" disabled={!pagination.hasNext || tableLoading} onClick={() => loadDashboard(pagination.currentPage + 1, search)}><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-semibold">Record Or Update Rent Payment</h3>
            <p className="text-sm text-slate-500">Legacy admin recording remains available, and now also syncs invoice balances automatically.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Vendor</span>
              <select className={inputClassName} value={selectedVendorId} onChange={(e) => handleVendorChange(e.target.value)}>
                <option value="">Select vendor</option>
                {vendors.map((vendor) => <option key={vendor.vendorId} value={vendor.vendorId}>{vendor.vendorName} • {vendor.marketName}</option>)}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Rent month</span>
              <input className={inputClassName} type="month" value={form.periodMonth} onChange={(e) => setForm({ ...form, periodMonth: e.target.value })} />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Due row</span>
            <select className={inputClassName} value={form.rentPaymentId} onChange={(e) => setForm({ ...form, rentPaymentId: e.target.value })}>
              <option value="">Match by month / create if missing</option>
              {vendorLedger.map((item) => <option key={item.id} value={item.id}>{item.periodLabel} • Shop {item.shopNumber} • Due {item.outstandingAmount?.toLocaleString()} UGX</option>)}
            </select>
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Amount paid</span>
              <input className={inputClassName} type="number" min="0" step="0.01" placeholder="Enter paid amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment date</span>
              <input className={inputClassName} type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment method</span>
              <select className={inputClassName} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })}>
                {Object.values(PaymentMethod).map((method) => <option key={method} value={method}>{method}</option>)}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Reference / transaction ID</span>
              <input className={inputClassName} placeholder="Optional payment reference" value={form.transactionId} onChange={(e) => setForm({ ...form, transactionId: e.target.value })} />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Notes</span>
            <textarea className={inputClassName} rows={3} placeholder="Optional notes about this receipt or installment" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:bg-slate-100">
            <FileUp size={18} />
            <span className="text-sm text-slate-600">{evidenceFile ? evidenceFile.name : 'Upload receipt / evidence document'}</span>
            <input type="file" className="hidden" onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)} />
          </label>

          <button onClick={handleRecordPayment} disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{saving ? 'Saving Payment...' : 'Save Payment'}</span>
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="border-b p-6">
            <h3 className="text-lg font-semibold">Selected Vendor Billing View</h3>
            <p className="text-sm text-slate-500">{selectedVendor ? `${selectedVendor.vendorName} • ${selectedVendor.marketName}` : 'Select a vendor'}</p>
          </div>
          {(vendorSummary || vendorInvoices.length > 0) && (
            <div className="grid grid-cols-3 gap-4 border-b bg-slate-50 p-6">
              <div><div className="text-xs uppercase text-slate-500">Outstanding</div><div className="text-xl font-bold">{formatCurrencyAmount(selectedVendorInvoiceTotals.outstanding)} UGX</div></div>
              <div><div className="text-xs uppercase text-slate-500">Overdue</div><div className="text-xl font-bold">{formatCurrencyAmount(selectedVendorInvoiceTotals.overdue)} UGX</div></div>
              <div><div className="text-xs uppercase text-slate-500">Pending</div><div className="text-xl font-bold">{formatCurrencyAmount(selectedVendorInvoiceTotals.pending)} UGX</div></div>
            </div>
          )}
          <div className="max-h-[520px] divide-y overflow-y-auto">
            {vendorInvoices.map((invoice) => (
              <div key={invoice.id} className="space-y-3 p-5">
                <div className="flex justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-medium">
                      <span>{invoice.invoiceNumber || `${invoice.billingYear}-${String(invoice.billingMonth).padStart(2, '0')}`}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(invoice.status)}`}>{invoice.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="text-sm text-slate-500">Billed from {new Date(invoice.billingStartDate).toLocaleDateString()} • Due {new Date(invoice.dueDate).toLocaleDateString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatCurrencyAmount(invoice.outstandingAmount)} UGX due</div>
                    <div className="text-sm text-slate-500">{formatCurrencyAmount(invoice.paidAmount)} / {formatCurrencyAmount(invoice.totalAmount)} UGX paid</div>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDownloadInvoice(invoice.id)}
                    disabled={downloadingInvoiceId === invoice.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {downloadingInvoiceId === invoice.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    {downloadingInvoiceId === invoice.id ? 'Downloading...' : 'Download PDF'}
                  </button>
                </div>
              </div>
            ))}
            {!vendorInvoices.length && (
              vendorLedger.map((item) => (
                <div key={item.id} className="space-y-2 p-5">
                  <div className="flex justify-between gap-3">
                    <div>
                      <div className="font-medium">{item.periodLabel} • Shop {item.shopNumber}</div>
                      <div className="text-sm text-slate-500">Due {new Date(item.dueDate).toLocaleDateString()} {item.daysOverdue ? `• ${item.daysOverdue} days overdue` : ''}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrencyAmount(item.outstandingAmount || 0)} UGX due</div>
                      <div className="text-sm text-slate-500">{formatCurrencyAmount(item.paidAmount || 0)} / {formatCurrencyAmount(item.amount)} UGX paid</div>
                    </div>
                  </div>
                </div>
              ))
            )}
            {!vendorInvoices.length && !vendorLedger.length && <div className="p-5 text-sm text-slate-500">No billing entries found for the selected vendor.</div>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="border-b p-6">
            <h3 className="text-lg font-semibold">Payment Claim Review Queue</h3>
            <p className="text-sm text-slate-500">Approve or reject vendor-submitted payment proof before money is applied to invoices.</p>
          </div>
          <div className="max-h-[520px] divide-y overflow-y-auto">
            {claims.map((claim) => (
              <div key={claim.id} className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                      <span>{claim.claimReference}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(claim.status)}`}>{claim.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="text-sm text-slate-500">{claim.claimedForBillingMonth || 'No specific month selected'} • {claim.paymentMethod}</div>
                    {claim.claimedForInvoice && (
                      <div className="mt-1 text-sm text-slate-500">Invoice: {claim.claimedForInvoice.invoiceNumber || `${claim.claimedForInvoice.billingYear}-${String(claim.claimedForInvoice.billingMonth).padStart(2, '0')}`}</div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatCurrencyAmount(claim.amount)} UGX</div>
                    <div className="text-sm text-slate-500">{new Date(claim.paymentDate).toLocaleDateString()}</div>
                  </div>
                </div>

                {(claim.notes || claim.externalReference) && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                    {claim.externalReference && <div>Reference: {claim.externalReference}</div>}
                    {claim.notes && <div className="mt-1">Notes: {claim.notes}</div>}
                  </div>
                )}

                {claim.proofDocument && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                        <FileText className="h-4 w-4" />
                        <span>{claim.proofDocument.fileName}</span>
                      </div>
                      <a
                        href={`${fileBaseUrl}${claim.proofDocument.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Eye className="h-4 w-4" />
                        View file
                      </a>
                    </div>
                    {claim.proofDocument.mimeType?.startsWith('image/') ? (
                      <a href={`${fileBaseUrl}${claim.proofDocument.fileUrl}`} target="_blank" rel="noreferrer">
                        <img
                          src={`${fileBaseUrl}${claim.proofDocument.fileUrl}`}
                          alt={claim.proofDocument.fileName}
                          className="max-h-56 w-full rounded-lg object-contain"
                        />
                      </a>
                    ) : (
                      <div className="flex items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">
                        <FileText className="h-5 w-5 text-indigo-600" />
                        <span>Preview not available inline for this file type. Use “View file” to open it.</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    disabled={claimActionState?.claimId === claim.id}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={() => handleApproveClaim(claim.id, claim.claimedForInvoiceId)}
                  >
                    {claimActionState?.claimId === claim.id && claimActionState.action === 'approve' ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Approving...
                      </span>
                    ) : (
                      'Approve'
                    )}
                  </button>
                  <button
                    disabled={claimActionState?.claimId === claim.id}
                    className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-60"
                    onClick={() => handleRejectClaim(claim.id)}
                  >
                    {claimActionState?.claimId === claim.id && claimActionState.action === 'reject' ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Rejecting...
                      </span>
                    ) : (
                      'Reject'
                    )}
                  </button>
                </div>
              </div>
            ))}
            {!claims.length && <div className="p-5 text-sm text-slate-500">No submitted payment claims waiting for review.</div>}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="flex flex-col gap-4 border-b p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-lg font-semibold">Outstanding Items</h3>
              <p className="text-sm text-slate-500">Showing 10 rows per page with on-demand loading and a scrollable list.</p>
            </div>
            <div className="flex w-full gap-2 md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100" placeholder="Search vendor, shop, month" value={outstandingSearch} onChange={(e) => setOutstandingSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadOutstandingPayments(1, outstandingSearch)} />
              </div>
              <button className="rounded-xl bg-indigo-600 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-indigo-700" onClick={() => loadOutstandingPayments(1, outstandingSearch)}>Search</button>
            </div>
          </div>
          <div className="relative">
            {outstandingLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              </div>
            )}
            <div className="max-h-[420px] divide-y overflow-y-auto">
              {outstandingPayments.map((payment) => (
                <div key={`${payment.vendorId}-${payment.shopNumber}-${payment.periodLabel}`} className="flex items-center justify-between gap-4 p-4 transition hover:bg-slate-50">
                  <div className="min-w-0">
                    <div className="font-medium">{payment.vendorName}</div>
                    <div className="text-sm text-slate-500">Shop {payment.shopNumber} • {payment.periodLabel}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-semibold">{payment.amountDue.toLocaleString()} UGX</div>
                    <div className="mt-1">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(payment.status)}`}>{String(payment.status || 'UNKNOWN')}</span>
                    </div>
                    <div className="mt-2 text-sm text-slate-500">due {new Date(payment.dueDate).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
              {!outstandingPayments.length && <div className="p-5 text-sm text-slate-500">No outstanding items found for this page/filter.</div>}
            </div>
          </div>
          <div className="flex items-center justify-between border-t bg-slate-50 px-6 py-4">
            <div className="text-sm text-slate-600">{formatRangeText(outstandingPayments.length, outstandingPagination)} outstanding items</div>
            <div className="flex items-center gap-2">
              <button className="rounded-lg border bg-white px-3 py-2 disabled:opacity-50" disabled={!outstandingPagination.hasPrev || outstandingLoading} onClick={() => loadOutstandingPayments(outstandingPagination.currentPage - 1, outstandingSearch)}><ChevronLeft size={16} /></button>
              <div className="rounded-lg border bg-white px-4 py-2 text-sm">Page {outstandingPagination.currentPage} of {outstandingPagination.totalPages}</div>
              <button className="rounded-lg border bg-white px-3 py-2 disabled:opacity-50" disabled={!outstandingPagination.hasNext || outstandingLoading} onClick={() => loadOutstandingPayments(outstandingPagination.currentPage + 1, outstandingSearch)}><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
