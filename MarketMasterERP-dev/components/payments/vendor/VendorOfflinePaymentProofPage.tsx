import React, { useEffect, useMemo, useState } from 'react';
import { FileText, FileUp, Loader2, ShieldAlert } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { PaymentClaim, RentInvoice, UserProfile } from '../../../types';

const inputClassName = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100';

const getStoredUser = (): UserProfile | null => {
  try {
    const raw = localStorage.getItem('mmis_user');
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
};

const resolveVendorContext = async (): Promise<UserProfile | null> => {
  const storedUser = getStoredUser();
  if (storedUser?.vendorId) return storedUser;

  try {
    const response = await ApiService.auth.getMe();
    const apiUser = response.data.data;
    const freshUser: UserProfile = {
      id: apiUser.id,
      name: apiUser.name,
      email: apiUser.email,
      role: apiUser.role,
      marketId: apiUser.marketId,
      isVerified: true,
      kycStatus: apiUser.kycStatus,
      vendorId: apiUser.vendorId,
      stalls: apiUser.stalls || [],
      requiresAccountClaim: apiUser.requiresAccountClaim,
      isVendor: apiUser.role === 'Vendor' || apiUser.role === 'VENDOR',
    };
    localStorage.setItem('mmis_user', JSON.stringify(freshUser));
    return freshUser;
  } catch {
    return storedUser;
  }
};

const statusBadgeClassName = (status?: string) => {
  switch (status) {
    case 'APPROVED':
    case 'COMPLETED':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'SUBMITTED':
    case 'UNDER_REVIEW':
    case 'PENDING':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'REJECTED':
    case 'FAILED':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    default:
      return 'border border-slate-200 bg-slate-100 text-slate-700';
  }
};

export const VendorOfflinePaymentProofPage: React.FC = () => {
  const [payableInvoices, setPayableInvoices] = useState<RentInvoice[]>([]);
  const [submissions, setSubmissions] = useState<PaymentClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getStoredUser());

  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const vendorId = currentUser?.vendorId || null;

  const fileBaseUrl = useMemo(() => {
    if (import.meta.env.VITE_API_FILE_BASE_URL) {
      return import.meta.env.VITE_API_FILE_BASE_URL as string;
    }
    return import.meta.env.PROD ? window.location.origin : 'http://localhost:5000';
  }, []);

  const loadPage = async (resolvedVendorId: string) => {
    const [invoiceRes, submissionRes] = await Promise.all([
      ApiService.payments.listVendorInvoices(resolvedVendorId),
      ApiService.payments.listVendorPaymentClaims(resolvedVendorId),
    ]);

    const livePayableInvoices = (invoiceRes.data.data || []).filter((invoice: RentInvoice) =>
      ['OPEN', 'PARTIALLY_PAID', 'OVERDUE'].includes(invoice.status),
    );

    setPayableInvoices(livePayableInvoices);
    setSubmissions(submissionRes.data.data || []);
    setSelectedInvoiceId((previous) => {
      if (previous && livePayableInvoices.some((invoice: RentInvoice) => invoice.id === previous)) {
        return previous;
      }
      return livePayableInvoices[0]?.id || '';
    });
  };

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      setLoading(true);
      const resolvedUser = await resolveVendorContext();
      if (cancelled) return;

      setCurrentUser(resolvedUser);
      const resolvedVendorId = resolvedUser?.vendorId || null;
      if (!resolvedVendorId) {
        setError('Vendor context is missing. Please log in again as a vendor user.');
        setLoading(false);
        return;
      }

      try {
        await loadPage(resolvedVendorId);
        if (!cancelled) {
          setError(null);
        }
      } catch (requestError: any) {
        if (!cancelled) {
          setError(requestError?.response?.data?.message || 'Failed to load offline payment proof data.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedInvoice = payableInvoices.find((invoice) => invoice.id === selectedInvoiceId) || null;

  const handleAmountChange = (value: string) => {
    if (!/^\d*$/.test(value)) return;
    setAmount(value);
  };

  const handleSubmit = async () => {
    setError(null);
    setMessage(null);

    if (!vendorId) {
      setError('Vendor context is missing. Please log in again as a vendor user.');
      return;
    }
    if (!selectedInvoiceId) {
      setError('Select the invoice this offline payment belongs to.');
      return;
    }
    if (!amount || !/^\d+$/.test(amount) || Number(amount) <= 0) {
      setError('Only whole UGX amounts greater than zero are allowed.');
      return;
    }

    try {
      setSubmitting(true);
      await ApiService.payments.submitVendorPaymentClaim(
        vendorId,
        {
          amount: Number(amount),
          paymentDate,
          paymentMethod,
          invoiceId: selectedInvoiceId,
          claimedForBillingMonth: selectedInvoice
            ? `${selectedInvoice.billingYear}-${String(selectedInvoice.billingMonth).padStart(2, '0')}`
            : undefined,
          reference: reference.trim() || undefined,
          notes: notes.trim() || undefined,
        },
        proofFile,
      );

      setAmount('');
      setReference('');
      setNotes('');
      setProofFile(null);
      setMessage('Offline payment proof submitted successfully. An administrator will review it before any invoice balance changes.');
      await loadPage(vendorId);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to submit offline payment proof.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading offline payment proof...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Offline Payment Proof</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          This page is intentionally separate from the main online payment flow. Use it only for fallback cases such as bank transfer,
          cash deposit, or other offline proof submission that still requires admin review.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <ShieldAlert size={18} className="mt-0.5" />
            <div>
              Use this only when the vendor did not pay through MMIS online checkout. Each fallback submission should be attached to a specific invoice and will remain pending until admin review.
            </div>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Invoice</span>
            <select className={inputClassName} value={selectedInvoiceId} onChange={(e) => setSelectedInvoiceId(e.target.value)}>
              {payableInvoices.map((invoice) => (
                <option key={invoice.id} value={invoice.id}>
                  {invoice.invoiceNumber} - {formatCurrencyAmount(invoice.outstandingAmount)} UGX outstanding
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Amount (UGX)</span>
              <input
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                inputMode="numeric"
                placeholder="150000"
                className={inputClassName}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment date</span>
              <input className={inputClassName} type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment method</span>
              <select className={inputClassName} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                <option value="CASH_DEPOSIT">CASH_DEPOSIT</option>
                <option value="OTHER_OFFLINE">OTHER_OFFLINE</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Reference</span>
              <input className={inputClassName} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Optional bank or deposit reference" />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Notes</span>
            <input className={inputClassName} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional context" />
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:bg-slate-100">
            <FileUp size={18} />
            <span className="text-sm text-slate-600">{proofFile?.name || 'Upload offline payment proof (optional but recommended)'}</span>
            <input type="file" className="hidden" onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
          </label>

          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
          {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting || !payableInvoices.length}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Offline Payment Proof
          </button>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Selected Invoice</h3>
            {selectedInvoice ? (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="font-semibold text-slate-900">{selectedInvoice.invoiceNumber}</div>
                <div className="mt-2 text-sm text-slate-500">Due {new Date(selectedInvoice.dueDate).toLocaleDateString()}</div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{formatCurrencyAmount(selectedInvoice.outstandingAmount)} UGX</div>
                <div className="mt-1 text-sm text-slate-500">{selectedInvoice.status.replace(/_/g, ' ')}</div>
              </div>
            ) : (
              <div className="mt-4 text-sm text-slate-500">No invoice selected.</div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Recent Offline Submissions</h3>
            <div className="mt-4 space-y-3">
              {submissions.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="font-semibold text-slate-900">{item.claimReference}</div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClassName(item.status)}`}>
                      {item.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-slate-500">
                    {item.paymentMethod} - {new Date(item.paymentDate).toLocaleDateString()}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-slate-500">{item.claimedForBillingMonth || 'Allocation on approval'}</span>
                    <span className="font-semibold text-slate-900">{formatCurrencyAmount(item.amount)} UGX</span>
                  </div>
                  {item.proofDocument && (
                    <a
                      href={`${fileBaseUrl}${item.proofDocument.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
                    >
                      <FileText className="h-4 w-4" />
                      View attached proof
                    </a>
                  )}
                </div>
              ))}
              {!submissions.length && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                  No offline payment submissions yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
