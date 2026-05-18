import React, { useEffect, useMemo, useState } from 'react';
import { Download, RefreshCcw, Search } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { PaymentAttempt, PaymentAttemptStatus, UserProfile } from '../../../types';

const statusBadgeClass = (status: PaymentAttemptStatus) => {
  switch (status) {
    case 'SUCCESSFUL':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'PENDING_VERIFICATION':
    case 'REDIRECTED':
    case 'INITIATED':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'FAILED':
    case 'ABANDONED':
    case 'CANCELLED':
    case 'EXPIRED':
    case 'MISMATCH_REVIEW_REQUIRED':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    default:
      return 'border border-slate-200 bg-slate-100 text-slate-700';
  }
};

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

const humanizeAttemptStatus = (status: string) => {
  switch (status) {
    case 'PENDING_VERIFICATION':
      return 'Pending Verification';
    case 'MISMATCH_REVIEW_REQUIRED':
      return 'Mismatch Review Required';
    default:
      return status.replace(/_/g, ' ');
  }
};

const downloadPdfFromArrayBuffer = (data: ArrayBuffer, filename: string) => {
  const blob = new Blob([data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const VendorPaymentHistoryPage: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | PaymentAttemptStatus>('ALL');
  const [search, setSearch] = useState('');
  const [attempts, setAttempts] = useState<PaymentAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingAttemptId, setDownloadingAttemptId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getStoredUser());

  const vendorId = currentUser?.vendorId || null;

  const loadAttempts = async (showRefreshSpinner = false) => {
    if (!vendorId) return;
    if (showRefreshSpinner) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await ApiService.payments.listVendorPaymentAttempts(vendorId, { limit: 50 });
      setAttempts(response.data.data || []);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load payment attempts.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const resolvedUser = await resolveVendorContext();
      if (cancelled) return;
      setCurrentUser(resolvedUser);

      if (!resolvedUser?.vendorId) {
        setError('Vendor context is missing. Please log in again as a vendor user.');
        setLoading(false);
        return;
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!vendorId) return;
    void loadAttempts();
  }, [vendorId]);

  const visibleAttempts = useMemo(() => {
    return attempts
      .filter((attempt) => (filter === 'ALL' ? true : attempt.status === filter))
      .filter((attempt) => {
        if (!search.trim()) return true;
        const haystack = [
          attempt.attemptReference,
          attempt.providerTxRef,
          attempt.providerTransactionId,
          ...(attempt.invoices || []).map((invoice) => invoice.invoiceNumber),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(search.trim().toLowerCase());
      })
      .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
  }, [attempts, filter, search]);

  const handleDownloadReceipt = async (attempt: PaymentAttempt) => {
    const receiptPaymentId = attempt.invoicePaymentId || attempt.invoicePayment?.id || null;
    if (!vendorId || !receiptPaymentId) return;
    setDownloadingAttemptId(attempt.id);
    try {
      const response = await ApiService.payments.downloadVendorPaymentReceiptPdf(vendorId, receiptPaymentId);
      downloadPdfFromArrayBuffer(response.data, `${attempt.attemptReference}-receipt.pdf`);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to download receipt PDF.');
    } finally {
      setDownloadingAttemptId(null);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading payment history...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Payment History</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Track real Flutterwave payment attempts, watch pending authorizations move toward verification, and download receipts for confirmed payments.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'SUCCESSFUL', 'PENDING_VERIFICATION', 'FAILED', 'ABANDONED', 'MISMATCH_REVIEW_REQUIRED'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === value
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
              >
                {humanizeAttemptStatus(value)}
              </button>
            ))}
          </div>

          <div className="flex w-full max-w-2xl gap-3">
            <label className="relative block flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search attempt reference, charge ID, invoice..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <button
              type="button"
              onClick={() => void loadAttempts(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <RefreshCcw size={16} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {visibleAttempts.map((attempt) => {
          const nextActionNote =
            attempt.metadata?.flutterwaveNextAction?.payment_instruction?.note || null;
          const receiptPaymentId = attempt.invoicePaymentId || attempt.invoicePayment?.id || null;

          return (
            <div key={attempt.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-semibold text-slate-900">{attempt.attemptReference}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(attempt.status)}`}>
                      {humanizeAttemptStatus(attempt.status)}
                    </span>
                  </div>
                  <div className="text-sm text-slate-500">
                    {attempt.provider} • {new Date(attempt.createdAt).toLocaleString()}
                  </div>
                  {attempt.providerTransactionId && (
                    <div className="text-sm text-slate-500">Provider charge ID: {attempt.providerTransactionId}</div>
                  )}
                  {attempt.mismatchReason && (
                    <div className="text-sm text-rose-700">{attempt.mismatchReason}</div>
                  )}
                  {attempt.failureReason && !attempt.mismatchReason && (
                    <div className="text-sm text-rose-700">{attempt.failureReason}</div>
                  )}
                  {nextActionNote && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                      {nextActionNote}
                    </div>
                  )}
                  <div className="pt-1 text-sm text-slate-700">
                    Invoices: {(attempt.invoices || []).map((invoice) => invoice.invoiceNumber).join(', ') || 'No invoice snapshot available'}
                  </div>
                </div>

                <div className="text-left xl:text-right">
                  <div className="text-sm text-slate-500">Requested</div>
                  <div className="text-2xl font-bold text-slate-900">{formatCurrencyAmount(attempt.requestedAmount)} UGX</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {attempt.confirmedAmount != null
                      ? `Confirmed ${formatCurrencyAmount(attempt.confirmedAmount)} UGX`
                      : 'Confirmation pending'}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {attempt.status === 'SUCCESSFUL' && receiptPaymentId && (
                  <button
                    type="button"
                    onClick={() => void handleDownloadReceipt(attempt)}
                    disabled={downloadingAttemptId === attempt.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Download size={16} />
                    {downloadingAttemptId === attempt.id ? 'Downloading...' : 'Download Receipt'}
                  </button>
                )}

                {attempt.status === 'PENDING_VERIFICATION' && (
                  <button
                    type="button"
                    onClick={() => void loadAttempts(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                  >
                    <RefreshCcw size={16} className={refreshing ? 'animate-spin' : ''} />
                    Check Status Again
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {!visibleAttempts.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No real payment attempts match this filter yet.
          </div>
        )}
      </div>
    </div>
  );
};
