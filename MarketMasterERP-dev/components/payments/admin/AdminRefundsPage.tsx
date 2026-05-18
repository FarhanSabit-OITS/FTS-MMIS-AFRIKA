import React, { useEffect, useMemo, useState } from 'react';
import { PlusCircle, RefreshCcw } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { AdminRefundRecord } from '../../../types';

const statusBadgeClass = (status: string) => {
  switch (status) {
    case 'PROCESSED':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'REQUESTED':
    case 'APPROVED':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'REJECTED':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    default:
      return 'border border-slate-200 bg-slate-100 text-slate-700';
  }
};

export const AdminRefundsPage: React.FC = () => {
  const [refunds, setRefunds] = useState<AdminRefundRecord[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'REQUESTED' | 'APPROVED' | 'PROCESSED' | 'REJECTED'>('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [invoicePaymentId, setInvoicePaymentId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [creating, setCreating] = useState(false);

  const loadRefunds = async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await ApiService.payments.listAdminRefundRecords({ limit: 50 });
      setRefunds(response.data.data || []);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load refund records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadRefunds();
  }, []);

  const visibleRefunds = useMemo(
    () =>
      refunds
        .filter((refund) => (filter === 'ALL' ? true : refund.status === filter))
        .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()),
    [filter, refunds]
  );

  const handleCreate = async () => {
    setError(null);
    if (!invoicePaymentId.trim()) {
      setError('Invoice payment ID is required to create a refund record.');
      return;
    }
    if (!/^\d+$/.test(amount) || Number(amount) <= 0) {
      setError('Refund amount must be a whole-number UGX value greater than zero.');
      return;
    }
    if (!reason.trim()) {
      setError('Refund reason is required.');
      return;
    }

    setCreating(true);
    try {
      const response = await ApiService.payments.createAdminRefundRecord({
        invoicePaymentId: invoicePaymentId.trim(),
        amount: Number(amount),
        reason: reason.trim(),
        notes: notes.trim() || undefined,
      });
      setRefunds((previous) => [response.data.data, ...previous]);
      setInvoicePaymentId('');
      setAmount('');
      setReason('');
      setNotes('');
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to create refund record.');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusUpdate = async (
    refund: AdminRefundRecord,
    status: 'APPROVED' | 'PROCESSED' | 'REJECTED',
  ) => {
    setActionLoadingId(refund.id);
    try {
      const response = await ApiService.payments.updateAdminRefundStatus(refund.id, { status });
      const updated = response.data.data;
      setRefunds((previous) => previous.map((item) => (item.id === updated.id ? updated : item)));
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to update refund status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading refunds...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Refunds</h2>
            <p className="mt-2 max-w-3xl text-slate-600">
              Track real MMIS refund records, update their manual processing state, and create new refund records against confirmed invoice payments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadRefunds(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <RefreshCcw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <PlusCircle size={18} />
          New Refund Record
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Invoice Payment ID</span>
            <input
              value={invoicePaymentId}
              onChange={(e) => setInvoicePaymentId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              placeholder="paste confirmed invoicePayment id"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Amount (UGX)</span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              placeholder="5000"
            />
          </label>
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-slate-700">Reason</span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              placeholder="Why is this refund being tracked?"
            />
          </label>
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-slate-700">Notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              placeholder="Optional internal notes"
            />
          </label>
        </div>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={creating}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            <PlusCircle size={16} />
            {creating ? 'Creating...' : 'Create Refund Record'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'REQUESTED', 'APPROVED', 'PROCESSED', 'REJECTED'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === value
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {visibleRefunds.map((refund) => (
          <div key={refund.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-semibold text-slate-900">{refund.paymentReference}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(refund.status)}`}>
                    {refund.status}
                  </span>
                </div>
                <div className="text-sm text-slate-500">{refund.vendorName}</div>
                <div className="text-sm text-slate-500">
                  Invoices: {refund.invoiceNumbers.length ? refund.invoiceNumbers.join(', ') : 'Not captured'}
                </div>
                <div className="text-sm text-slate-600">{refund.notes || 'No notes recorded.'}</div>
              </div>

              <div className="text-left xl:text-right">
                <div className="text-2xl font-bold text-slate-900">{formatCurrencyAmount(refund.amount)} {refund.currencyCode}</div>
                <div className="mt-1 text-sm text-slate-500">
                  Requested {new Date(refund.requestedAt).toLocaleDateString()}
                </div>
                {refund.processedAt && (
                  <div className="mt-1 text-sm text-slate-500">
                    Processed {new Date(refund.processedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              {refund.status === 'REQUESTED' && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleStatusUpdate(refund, 'APPROVED')}
                    disabled={actionLoadingId === refund.id}
                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
                  >
                    {actionLoadingId === refund.id ? 'Updating...' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStatusUpdate(refund, 'REJECTED')}
                    disabled={actionLoadingId === refund.id}
                    className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Reject
                  </button>
                </>
              )}

              {refund.status === 'APPROVED' && (
                <button
                  type="button"
                  onClick={() => void handleStatusUpdate(refund, 'PROCESSED')}
                  disabled={actionLoadingId === refund.id}
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                >
                  {actionLoadingId === refund.id ? 'Updating...' : 'Mark Processed'}
                </button>
              )}
            </div>
          </div>
        ))}

        {!visibleRefunds.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No real refund records match this filter yet.
          </div>
        )}
      </div>
    </div>
  );
};
