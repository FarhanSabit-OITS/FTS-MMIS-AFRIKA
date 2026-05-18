import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, RefreshCcw, Search } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { PaymentAttempt, PaymentAttemptStatus } from '../../../types';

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

export const AdminOnlinePaymentsPage: React.FC = () => {
  const [attempts, setAttempts] = useState<PaymentAttempt[]>([]);
  const [filter, setFilter] = useState<'ALL' | PaymentAttemptStatus>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAttempts = async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await ApiService.payments.listAdminOnlinePaymentAttempts({ limit: 50 });
      setAttempts(response.data.data || []);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load online payment attempts.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadAttempts();
  }, []);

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

  const stats = useMemo(
    () => ({
      successful: attempts.filter((attempt) => attempt.status === 'SUCCESSFUL').length,
      pending: attempts.filter((attempt) => attempt.status === 'PENDING_VERIFICATION').length,
      failed: attempts.filter((attempt) =>
        ['FAILED', 'ABANDONED', 'MISMATCH_REVIEW_REQUIRED'].includes(attempt.status)
      ).length,
    }),
    [attempts]
  );

  const handleReverify = async (attempt: PaymentAttempt) => {
    setActionLoadingId(attempt.id);
    try {
      const response = await ApiService.payments.reverifyAdminOnlinePaymentAttempt(attempt.id, {
        providerTransactionId: attempt.providerTransactionId || null,
      });
      const updatedAttempt = response.data.data;
      setAttempts((previous) =>
        previous.map((item) => (item.id === updatedAttempt.id ? updatedAttempt : item))
      );
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to re-verify the payment attempt.');
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading online payments...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Online Payments</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Monitor real Flutterwave payment attempts, see mobile-money authorization states, and manually reverify attempts when provider confirmation is lagging.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <CheckCircle2 className="mb-3 text-emerald-600" size={20} />
          <div className="text-sm text-slate-500">Successful Attempts</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{stats.successful}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <Clock3 className="mb-3 text-amber-600" size={20} />
          <div className="text-sm text-slate-500">Pending Verification</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{stats.pending}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <AlertTriangle className="mb-3 text-rose-600" size={20} />
          <div className="text-sm text-slate-500">Failed / Review Needed</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{stats.failed}</div>
        </div>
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
                placeholder="Search attempt ref, charge ID, invoice..."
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
                  <div className="text-sm text-slate-500">
                    Provider tx ref: {attempt.providerTxRef}
                  </div>
                  {attempt.providerTransactionId && (
                    <div className="text-sm text-slate-500">Provider charge ID: {attempt.providerTransactionId}</div>
                  )}
                  <div className="text-sm text-slate-700">
                    Invoice linkage: {(attempt.invoices || []).map((invoice) => invoice.invoiceNumber).join(', ') || 'No invoice snapshot available'}
                  </div>
                  {nextActionNote && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                      {nextActionNote}
                    </div>
                  )}
                  {attempt.mismatchReason && (
                    <div className="text-sm text-rose-700">{attempt.mismatchReason}</div>
                  )}
                  {attempt.failureReason && !attempt.mismatchReason && (
                    <div className="text-sm text-rose-700">{attempt.failureReason}</div>
                  )}
                </div>

                <div className="text-left xl:text-right">
                  <div className="text-sm text-slate-500">Requested</div>
                  <div className="text-2xl font-bold text-slate-900">{formatCurrencyAmount(attempt.requestedAmount)} UGX</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {attempt.confirmedAmount != null
                      ? `Confirmed ${formatCurrencyAmount(attempt.confirmedAmount)} UGX`
                      : 'Awaiting confirmation'}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {['PENDING_VERIFICATION', 'MISMATCH_REVIEW_REQUIRED', 'INITIATED'].includes(attempt.status) && (
                  <button
                    type="button"
                    onClick={() => void handleReverify(attempt)}
                    disabled={actionLoadingId === attempt.id}
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
                  >
                    {actionLoadingId === attempt.id ? 'Re-verifying...' : 'Re-verify'}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {!visibleAttempts.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No real online payment attempts match this filter yet.
          </div>
        )}
      </div>
    </div>
  );
};
