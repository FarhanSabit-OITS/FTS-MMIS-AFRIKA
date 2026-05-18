import React, { useEffect, useMemo, useState } from 'react';
import { FileText, RefreshCcw, Search } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { PaymentClaim } from '../../../types';

const statusBadgeClass = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'SUBMITTED':
    case 'UNDER_REVIEW':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'REJECTED':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    default:
      return 'border border-slate-200 bg-slate-100 text-slate-700';
  }
};

export const AdminOfflinePaymentsPage: React.FC = () => {
  const [claims, setClaims] = useState<PaymentClaim[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingClaimId, setProcessingClaimId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fileBaseUrl = useMemo(() => {
    if (import.meta.env.VITE_API_FILE_BASE_URL) {
      return import.meta.env.VITE_API_FILE_BASE_URL as string;
    }
    return import.meta.env.PROD ? window.location.origin : 'http://localhost:5000';
  }, []);

  const loadClaims = async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await ApiService.payments.listAdminPaymentClaims();
      setClaims(response.data.data || []);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load offline payment claims.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadClaims();
  }, []);

  const visibleClaims = useMemo(() => {
    return claims
      .filter((claim) => (filter === 'ALL' ? true : claim.status === filter))
      .filter((claim) => {
        if (!search.trim()) return true;
        const haystack = [
          claim.claimReference,
          claim.paymentMethod,
          claim.externalReference,
          claim.claimedForInvoice?.invoiceNumber,
          claim.vendorId,
        ].filter(Boolean).join(' ').toLowerCase();
        return haystack.includes(search.trim().toLowerCase());
      });
  }, [claims, filter, search]);

  const handleApprove = async (claim: PaymentClaim) => {
    setError(null);
    setMessage(null);

    const optionalInvoiceId = window.prompt(
      `Approve ${claim.claimReference}.\n\nIf you want to force allocation to a specific invoice, enter the invoice ID below. Otherwise leave it blank and MMIS will use its normal allocation logic.`,
      claim.claimedForInvoice?.id || '',
    );

    try {
      setProcessingClaimId(claim.id);
      await ApiService.payments.approvePaymentClaim(claim.id, {
        invoiceId: optionalInvoiceId?.trim() || undefined,
      });
      setMessage(`Approved ${claim.claimReference} successfully.`);
      await loadClaims(true);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to approve offline payment claim.');
    } finally {
      setProcessingClaimId(null);
    }
  };

  const handleReject = async (claim: PaymentClaim) => {
    setError(null);
    setMessage(null);

    const reason = window.prompt(`Reject ${claim.claimReference}.\n\nEnter a rejection reason:`, 'Rejected by administrator');
    if (!reason || !reason.trim()) return;

    try {
      setProcessingClaimId(claim.id);
      await ApiService.payments.rejectPaymentClaim(claim.id, { reason: reason.trim() });
      setMessage(`Rejected ${claim.claimReference}.`);
      await loadClaims(true);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to reject offline payment claim.');
    } finally {
      setProcessingClaimId(null);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading offline payments...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Offline Payments</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Review live vendor fallback payment proofs, inspect the attached evidence, and approve or reject each claim.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === value
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
              >
                {value.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          <div className="flex w-full max-w-2xl gap-3">
            <label className="relative block flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference, method, external ref..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <button
              type="button"
              onClick={() => void loadClaims(true)}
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

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <div className="space-y-4">
        {visibleClaims.map((claim) => (
          <div key={claim.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-semibold text-slate-900">{claim.claimReference}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(claim.status)}`}>
                    {claim.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="text-sm text-slate-500">
                  {claim.paymentMethod} - {new Date(claim.paymentDate).toLocaleDateString()} - {claim.claimedForBillingMonth || 'No specific month'}
                </div>
                {claim.claimedForInvoice && (
                  <div className="text-sm text-slate-500">Invoice: {claim.claimedForInvoice.invoiceNumber}</div>
                )}
                {(claim.notes || claim.externalReference) && (
                  <div className="text-sm text-slate-600">
                    {claim.externalReference && <div>Reference: {claim.externalReference}</div>}
                    {claim.notes && <div>Notes: {claim.notes}</div>}
                  </div>
                )}
              </div>

              <div className="text-left xl:text-right">
                <div className="text-2xl font-bold text-slate-900">{formatCurrencyAmount(claim.amount)} UGX</div>
                <div className="mt-1 text-sm text-slate-500">{claim.proofDocument?.fileName || 'No proof file linked'}</div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {claim.proofDocument?.fileUrl && (
                <a
                  href={`${fileBaseUrl}${claim.proofDocument.fileUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <FileText size={16} />
                  View Proof
                </a>
              )}
              {['SUBMITTED', 'UNDER_REVIEW'].includes(claim.status) && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleApprove(claim)}
                    disabled={processingClaimId === claim.id}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {processingClaimId === claim.id ? 'Processing...' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReject(claim)}
                    disabled={processingClaimId === claim.id}
                    className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {processingClaimId === claim.id ? 'Processing...' : 'Reject'}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}

        {!visibleClaims.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No offline proof submissions match this filter right now.
          </div>
        )}
      </div>
    </div>
  );
};
