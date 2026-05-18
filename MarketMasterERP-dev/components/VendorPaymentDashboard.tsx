import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Clock3,
  Download,
  FileText,
  FileUp,
  Loader2,
  Receipt,
  Wallet,
} from 'lucide-react';
import { ApiService } from '../services/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { PaymentClaim, PaymentHistory, PaymentSummary, RentInvoice, RentPayment } from '../types';

interface VendorPaymentDashboardProps {
  vendorId: string;
  vendorName: string;
}

const inputClassName = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100';

const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('en-UG') : 'N/A';

const formatDateTime = (value?: string | null) =>
  value ? new Date(value).toLocaleString('en-UG') : 'N/A';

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
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'OVERDUE':
    case 'REJECTED':
    case 'FAILED':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    case 'SUPERSEDED':
    case 'VOID':
    case 'CANCELLED':
      return 'border border-slate-200 bg-slate-100 text-slate-700';
    default:
      return 'border border-indigo-200 bg-indigo-100 text-indigo-700';
  }
};

export const VendorPaymentDashboard: React.FC<VendorPaymentDashboardProps> = ({ vendorId, vendorName }) => {
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [rentPayments, setRentPayments] = useState<RentPayment[]>([]);
  const [history, setHistory] = useState<PaymentHistory[]>([]);
  const [invoices, setInvoices] = useState<RentInvoice[]>([]);
  const [claims, setClaims] = useState<PaymentClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimFile, setClaimFile] = useState<File | null>(null);
  const [selectedLedgerPayment, setSelectedLedgerPayment] = useState<RentPayment | null>(null);
  const [claimForm, setClaimForm] = useState({
    invoiceId: '',
    amount: '',
    paymentDate: '',
    paymentMethod: 'CASH',
    reference: '',
    notes: '',
  });

  const selectedInvoice = useMemo(
    () => invoices.find((invoice) => invoice.id === claimForm.invoiceId) || null,
    [invoices, claimForm.invoiceId]
  );

  const fileBaseUrl = useMemo(() => {
    if (import.meta.env.VITE_API_FILE_BASE_URL) {
      return import.meta.env.VITE_API_FILE_BASE_URL as string;
    }
    return import.meta.env.PROD ? window.location.origin : 'http://localhost:5000';
  }, []);

  const invoiceTotals = useMemo(() => {
    const activeInvoices = invoices.filter((invoice) => !['SUPERSEDED', 'VOID'].includes(invoice.status));
    const now = new Date();

    return activeInvoices.reduce(
      (acc, invoice) => {
        acc.outstanding += invoice.outstandingAmount || 0;
        if (invoice.status === 'OVERDUE') acc.overdue += invoice.outstandingAmount || 0;
        if (['OPEN', 'PARTIALLY_PAID'].includes(invoice.status)) acc.pending += invoice.outstandingAmount || 0;
        if (invoice.billingYear === now.getFullYear() && invoice.billingMonth === now.getMonth() + 1) {
          acc.paidThisMonth += invoice.paidAmount || 0;
        }
        return acc;
      },
      { outstanding: 0, overdue: 0, pending: 0, paidThisMonth: 0 }
    );
  }, [invoices]);

  const selectedLedgerClaims = useMemo(() => {
    if (!selectedLedgerPayment?.periodStart) return [];
    const periodDate = new Date(selectedLedgerPayment.periodStart);
    const periodKey = `${periodDate.getUTCFullYear()}-${String(periodDate.getUTCMonth() + 1).padStart(2, '0')}`;
    return claims.filter((claim) => claim.claimedForBillingMonth === periodKey);
  }, [claims, selectedLedgerPayment]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [summaryRes, rentRes, historyRes, invoicesRes, claimsRes] = await Promise.all([
        ApiService.payments.getVendorSummary(vendorId),
        ApiService.payments.getVendorRentPayments(vendorId),
        ApiService.payments.getVendorPaymentHistory(vendorId),
        ApiService.payments.listVendorInvoices(vendorId),
        ApiService.payments.listVendorPaymentClaims(vendorId),
      ]);
      setSummary(summaryRes.data.data);
      setRentPayments(rentRes.data.data.payments || []);
      setHistory(historyRes.data.data || []);
      setInvoices(invoicesRes.data.data || []);
      setClaims(claimsRes.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [vendorId]);

  const handleSubmitClaim = async () => {
    setClaimError(null);
    setClaimSuccess(null);
    if (!claimForm.amount || Number(claimForm.amount) <= 0) {
      setClaimError('Enter a valid payment amount.');
      return;
    }
    if (!claimForm.paymentDate) {
      setClaimError('Select the payment date.');
      return;
    }

    try {
      setClaiming(true);
      await ApiService.payments.submitVendorPaymentClaim(
        vendorId,
        {
          amount: Number(claimForm.amount),
          paymentDate: claimForm.paymentDate,
          paymentMethod: claimForm.paymentMethod,
          invoiceId: claimForm.invoiceId || undefined,
          claimedForBillingMonth: selectedInvoice
            ? `${selectedInvoice.billingYear}-${String(selectedInvoice.billingMonth).padStart(2, '0')}`
            : undefined,
          reference: claimForm.reference || undefined,
          notes: claimForm.notes || undefined,
        },
        claimFile
      );
      setClaimForm({
        invoiceId: '',
        amount: '',
        paymentDate: '',
        paymentMethod: 'CASH',
        reference: '',
        notes: '',
      });
      setClaimFile(null);
      setClaimSuccess('Payment claim submitted successfully. An administrator will review it.');
      await loadAll();
    } catch (error: any) {
      setClaimError(error?.response?.data?.message || error?.message || 'Failed to submit payment claim.');
    } finally {
      setClaiming(false);
    }
  };

  const handleDownloadInvoice = async (invoice: RentInvoice) => {
    try {
      setDownloadingInvoiceId(invoice.id);
      const response = await ApiService.payments.downloadVendorInvoicePdf(vendorId, invoice.id);
      const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
      // if (!pdfBlob.size) {
      //   throw new Error('The downloaded invoice PDF is empty.');
      // }
      const blobUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${invoice.invoiceNumber || `invoice-${invoice.billingYear}-${String(invoice.billingMonth).padStart(2, '0')}`}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
      }, 5000);
    } catch (error: any) {
      setClaimError(error?.response?.data?.message || error?.message || 'Failed to download invoice PDF.');
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading payments...</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-2xl font-bold text-slate-900">Payments</h2>
        <p className="text-slate-600">Rent status, dues, invoices, and payment history for {summary?.vendor?.name || vendorName}</p>
      </div>

      {summary && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-xl border bg-white p-5"><Wallet className="mb-2 text-blue-600" /><div className="text-sm text-slate-500">Outstanding</div><div className="text-2xl font-bold">{formatCurrencyAmount(invoiceTotals.outstanding)} UGX</div></div>
          <div className="rounded-xl border bg-white p-5"><AlertTriangle className="mb-2 text-red-600" /><div className="text-sm text-slate-500">Overdue</div><div className="text-2xl font-bold">{formatCurrencyAmount(invoiceTotals.overdue)} UGX</div></div>
          <div className="rounded-xl border bg-white p-5"><Clock3 className="mb-2 text-amber-600" /><div className="text-sm text-slate-500">Pending</div><div className="text-2xl font-bold">{formatCurrencyAmount(invoiceTotals.pending)} UGX</div></div>
          <div className="rounded-xl border bg-white p-5"><CheckCircle2 className="mb-2 text-green-600" /><div className="text-sm text-slate-500">Paid This Month</div><div className="text-2xl font-bold">{formatCurrencyAmount(invoiceTotals.paidThisMonth)} UGX</div></div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b p-6">
            <h3 className="text-lg font-semibold">My Monthly Invoices</h3>
            <p className="text-sm text-slate-500">Each invoice is tied to one shop/contract and updates as payments are approved.</p>
          </div>
          <div className="max-h-[520px] divide-y overflow-y-auto">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                      <span>{invoice.invoiceNumber || `${invoice.billingYear}-${String(invoice.billingMonth).padStart(2, '0')}`}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(invoice.status)}`}>{invoice.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="text-sm text-slate-500">
                      Billed from {new Date(invoice.billingStartDate).toLocaleDateString()} • Due {new Date(invoice.dueDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900">{formatCurrencyAmount(invoice.outstandingAmount)} UGX due</div>
                    <div className="text-sm text-slate-500">{formatCurrencyAmount(invoice.paidAmount)} / {formatCurrencyAmount(invoice.totalAmount)} UGX paid</div>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDownloadInvoice(invoice)}
                    disabled={downloadingInvoiceId === invoice.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {downloadingInvoiceId === invoice.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    {downloadingInvoiceId === invoice.id ? 'Downloading...' : 'Download PDF'}
                  </button>
                </div>
                {!!invoice.lineItems?.length && (
                  <div className="space-y-2 rounded-lg border bg-slate-50 p-3">
                    {invoice.lineItems.map((line) => (
                      <div key={line.id} className="flex items-center justify-between text-sm">
                        <span>{line.description}</span>
                        <span>{formatCurrencyAmount(line.lineAmount)} UGX</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {!invoices.length && <div className="p-6 text-sm text-slate-500">No invoices generated for this vendor yet.</div>}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-semibold">Submit Payment Claim</h3>
            <p className="text-sm text-slate-500">Use this until live payment gateway integration is added. Claims are reviewed by administrators.</p>
          </div>

          {claimError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{claimError}</div>}
          {claimSuccess && <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">{claimSuccess}</div>}

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Invoice</span>
            <select className={inputClassName} value={claimForm.invoiceId} onChange={(e) => setClaimForm({ ...claimForm, invoiceId: e.target.value })}>
              <option value="">Leave blank to allocate by oldest outstanding first</option>
              {invoices.filter((invoice) => invoice.outstandingAmount > 0).map((invoice) => (
                <option key={invoice.id} value={invoice.id}>
                  {(invoice.invoiceNumber || `${invoice.billingYear}-${String(invoice.billingMonth).padStart(2, '0')}`)} • {formatCurrencyAmount(invoice.outstandingAmount)} UGX due
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Amount</span>
              <input className={inputClassName} type="number" min="0" step="0.01" value={claimForm.amount} onChange={(e) => setClaimForm({ ...claimForm, amount: e.target.value })} />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment date</span>
              <input className={inputClassName} type="date" value={claimForm.paymentDate} onChange={(e) => setClaimForm({ ...claimForm, paymentDate: e.target.value })} />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment method</span>
              <select className={inputClassName} value={claimForm.paymentMethod} onChange={(e) => setClaimForm({ ...claimForm, paymentMethod: e.target.value })}>
                <option value="CASH">CASH</option>
                <option value="BANK">BANK</option>
                <option value="MOBILE_MONEY">MOBILE_MONEY</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Reference</span>
              <input className={inputClassName} value={claimForm.reference} onChange={(e) => setClaimForm({ ...claimForm, reference: e.target.value })} />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Notes</span>
            <textarea className={inputClassName} rows={3} value={claimForm.notes} onChange={(e) => setClaimForm({ ...claimForm, notes: e.target.value })} />
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:bg-slate-100">
            <FileUp size={18} />
            <span className="text-sm text-slate-600">{claimFile ? claimFile.name : 'Upload payment proof (optional but recommended)'}</span>
            <input type="file" className="hidden" onChange={(e) => setClaimFile(e.target.files?.[0] || null)} />
          </label>

          <button onClick={handleSubmitClaim} disabled={claiming} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60">
            {claiming && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{claiming ? 'Submitting Claim...' : 'Submit Payment Claim'}</span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b p-6"><h3 className="text-lg font-semibold">Payment Claims</h3></div>
        <div className="divide-y">
          {claims.map((claim) => (
            <div key={claim.id} className="flex items-center justify-between gap-4 p-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                  <span>{claim.claimReference}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(claim.status)}`}>{claim.status.replace(/_/g, ' ')}</span>
                </div>
                <div className="text-sm text-slate-500">{claim.paymentMethod} • {new Date(claim.paymentDate).toLocaleDateString()}</div>
                {claim.proofDocument && (
                  <a
                    href={`${fileBaseUrl}${claim.proofDocument.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
                  >
                    <FileText className="h-4 w-4" />
                    View attached proof
                  </a>
                )}
              </div>
              <div className="text-right">
                <div className="font-semibold text-slate-900">{formatCurrencyAmount(claim.amount)} UGX</div>
                <div className="text-sm text-slate-500">{claim.claimedForBillingMonth || 'Allocation on approval'}</div>
              </div>
            </div>
          ))}
          {!claims.length && <div className="p-6 text-sm text-slate-500">No payment claims submitted yet.</div>}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b p-6"><h3 className="text-lg font-semibold">Rent Ledger</h3><p className="text-sm text-slate-500">Existing installment-aware ledger remains available for compatibility and detailed due tracking.</p></div>
        <div className="divide-y">
          {rentPayments.map((payment) => (
            <div key={payment.id} className="space-y-3 p-6">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="font-semibold text-slate-900">{payment.periodLabel} • Shop {payment.shopNumber}</div>
                  <div className="text-sm text-slate-500">Due {new Date(payment.dueDate).toLocaleDateString()} {payment.daysOverdue ? `• ${payment.daysOverdue} days overdue` : ''}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900">{formatCurrencyAmount(payment.outstandingAmount || 0)} UGX due</div>
                  <div className="text-sm text-slate-500">{formatCurrencyAmount(payment.paidAmount || 0)} / {formatCurrencyAmount(payment.amount)} UGX paid</div>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedLedgerPayment(payment)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Eye className="h-4 w-4" />
                  View breakdown
                </button>
              </div>
              {!!payment.installments?.length && (
                <div className="rounded-lg border bg-slate-50 p-4">
                  <div className="mb-2 text-sm font-medium">Installments</div>
                  <div className="space-y-2">
                    {payment.installments.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span>{new Date(item.paymentDate).toLocaleDateString()} • {item.method}</span>
                        <span className="font-medium">{formatCurrencyAmount(item.amount)} UGX</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          {!rentPayments.length && <div className="p-6 text-sm text-slate-500">No rent ledger entries found.</div>}
        </div>
      </div>

      <Dialog open={!!selectedLedgerPayment} onOpenChange={(open) => !open && setSelectedLedgerPayment(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          {selectedLedgerPayment && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selectedLedgerPayment.periodLabel} rent breakdown
                </DialogTitle>
                <DialogDescription>
                  Shop {selectedLedgerPayment.shopNumber} with a full view of billed amount, payments received, and remaining balance.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Original rent</div>
                    <div className="mt-2 text-2xl font-bold text-slate-900">{formatCurrencyAmount(selectedLedgerPayment.amount)} UGX</div>
                  </div>
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Paid so far</div>
                    <div className="mt-2 text-2xl font-bold text-emerald-700">{formatCurrencyAmount(selectedLedgerPayment.paidAmount || 0)} UGX</div>
                  </div>
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Remaining</div>
                    <div className="mt-2 text-2xl font-bold text-rose-700">{formatCurrencyAmount(selectedLedgerPayment.outstandingAmount || 0)} UGX</div>
                  </div>
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</div>
                    <div className="mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-inset ring-slate-200">
                      {selectedLedgerPayment.status.replace(/_/g, ' ')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Billing month</div>
                      <div className="mt-1 font-semibold text-slate-900">{selectedLedgerPayment.periodLabel}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Billing period</div>
                      <div className="mt-1 text-sm text-slate-700">
                        {formatDate(selectedLedgerPayment.periodStart)} to {formatDate(selectedLedgerPayment.periodEnd)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Due date</div>
                      <div className="mt-1 text-sm text-slate-700">
                        {formatDate(selectedLedgerPayment.dueDate)}
                        {selectedLedgerPayment.daysOverdue ? ` • ${selectedLedgerPayment.daysOverdue} days overdue` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Shop</div>
                      <div className="mt-1 font-semibold text-slate-900">{selectedLedgerPayment.shopNumber}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Grace period</div>
                      <div className="mt-1 text-sm text-slate-700">{selectedLedgerPayment.gracePeriodDays || 0} day(s)</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Late fee tracked</div>
                      <div className="mt-1 text-sm text-slate-700">{formatCurrencyAmount(selectedLedgerPayment.lateFee || 0)} UGX</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 p-5">
                    <h4 className="text-base font-semibold text-slate-900">Payment timeline</h4>
                    <p className="text-sm text-slate-500">Each approved installment recorded against this month appears below with exact date and reference.</p>
                  </div>
                  <div className="divide-y">
                    {selectedLedgerPayment.installments?.length ? (
                      selectedLedgerPayment.installments.map((item) => (
                        <div key={item.id} className="flex flex-col gap-2 p-4 md:flex-row md:items-center md:justify-between">
                          <div>
                            <div className="font-medium text-slate-900">{formatDateTime(item.paymentDate)}</div>
                            <div className="text-sm text-slate-500">
                              {item.method || 'Unknown method'} • Ref {item.reference}
                            </div>
                          </div>
                          <div className="font-semibold text-slate-900">{formatCurrencyAmount(item.amount)} UGX</div>
                        </div>
                      ))
                    ) : (
                      <div className="p-5 text-sm text-slate-500">No approved installments have been recorded for this billing month yet.</div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 p-5">
                    <h4 className="text-base font-semibold text-slate-900">Submitted claims for this month</h4>
                    <p className="text-sm text-slate-500">This helps explain payments that may be submitted or rejected before they affect the approved ledger.</p>
                  </div>
                  <div className="divide-y">
                    {selectedLedgerClaims.length ? (
                      selectedLedgerClaims.map((claim) => (
                        <div key={claim.id} className="flex flex-col gap-2 p-4 md:flex-row md:items-center md:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-slate-900">{claim.claimReference}</span>
                              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(claim.status)}`}>
                                {claim.status.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <div className="text-sm text-slate-500">
                              {claim.paymentMethod} • {formatDate(claim.paymentDate)}
                            </div>
                          </div>
                          <div className="font-semibold text-slate-900">{formatCurrencyAmount(claim.amount)} UGX</div>
                        </div>
                      ))
                    ) : (
                      <div className="p-5 text-sm text-slate-500">No payment claims were submitted specifically for this billing month.</div>
                    )}
                  </div>
                </div>

                {selectedLedgerPayment.notes && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Notes</div>
                    <div className="mt-2 text-sm text-slate-700">{selectedLedgerPayment.notes}</div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b p-6"><h3 className="text-lg font-semibold">Payment History</h3></div>
        <div className="divide-y">
          {history.map((payment) => (
            <div key={payment.id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Receipt className="text-slate-400" size={18} />
                <div>
                  <div className="font-medium text-slate-900">{payment.description}</div>
                  <div className="text-sm text-slate-500">{payment.method} • {payment.reference}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-slate-900">{formatCurrencyAmount(payment.amount)} UGX</div>
                <div className="text-sm text-slate-500">{new Date(payment.paymentDate).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
          {!history.length && <div className="p-6 text-sm text-slate-500">No payment history yet.</div>}
        </div>
      </div>
    </div>
  );
};
