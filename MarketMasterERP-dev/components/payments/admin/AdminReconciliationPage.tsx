import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCcw, X } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { WebhookEventRecord } from '../../../types';

const statusBadgeClass = (status: string) => {
  switch (status) {
    case 'PROCESSED':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'PENDING_REVIEW':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'FAILED':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    case 'DUPLICATE':
      return 'border border-slate-200 bg-slate-100 text-slate-700';
    default:
      return 'border border-slate-200 bg-slate-100 text-slate-700';
  }
};

const prettyJson = (value: unknown) => JSON.stringify(value || {}, null, 2);

export const AdminReconciliationPage: React.FC = () => {
  const [events, setEvents] = useState<WebhookEventRecord[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PROCESSED' | 'FAILED' | 'DUPLICATE' | 'PENDING_REVIEW'>('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeEvent, setActiveEvent] = useState<WebhookEventRecord | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadEvents = async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await ApiService.payments.listAdminWebhookEvents({ limit: 50 });
      setEvents(response.data.data || []);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load webhook events.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadEvents();
  }, []);

  const visibleEvents = useMemo(
    () =>
      events
        .filter((event) => (filter === 'ALL' ? true : event.status === filter))
        .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()),
    [events, filter]
  );

  const handleReprocess = async (event: WebhookEventRecord) => {
    setActionLoadingId(event.id);
    try {
      await ApiService.payments.reprocessAdminWebhookEvent(event.id);
      await loadEvents(true);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to reprocess webhook event.');
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading reconciliation events...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Reconciliation / Webhooks</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Inspect real Flutterwave webhook events, review signature state, and reprocess events that are linked to payment attempts but still need reconciliation.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'PROCESSED', 'PENDING_REVIEW', 'FAILED', 'DUPLICATE'] as const).map((value) => (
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

          <button
            type="button"
            onClick={() => void loadEvents(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <RefreshCcw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {visibleEvents.map((event) => (
          <div key={event.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-semibold text-slate-900">{event.eventReference || event.id}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(event.status)}`}>
                    {event.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="text-sm text-slate-500">{event.provider} • {event.eventType}</div>
                <div className="text-sm text-slate-500">
                  Payment reference: {event.paymentReference || 'Not linked yet'}
                </div>
                {event.providerTransactionId && (
                  <div className="text-sm text-slate-500">Provider charge ID: {event.providerTransactionId}</div>
                )}
                <div className="text-sm text-slate-600">{event.notes || 'No processing notes recorded yet.'}</div>
              </div>

              <div className="text-left xl:text-right">
                <div className="font-semibold text-slate-900">{event.vendorName || event.vendorId || 'Unknown vendor'}</div>
                <div className="mt-1 text-sm text-slate-500">{new Date(event.receivedAt).toLocaleString()}</div>
                <div className="mt-1 text-sm text-slate-500">
                  Signature: {event.signatureValid == null ? 'Unknown' : event.signatureValid ? 'Valid' : 'Invalid'}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveEvent(event)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                View payload
              </button>
              {event.paymentAttemptId && ['FAILED', 'PENDING_REVIEW'].includes(event.status) && (
                <button
                  type="button"
                  onClick={() => void handleReprocess(event)}
                  disabled={actionLoadingId === event.id}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
                >
                  <RefreshCcw size={16} className={actionLoadingId === event.id ? 'animate-spin' : ''} />
                  {actionLoadingId === event.id ? 'Reprocessing...' : 'Reprocess'}
                </button>
              )}
            </div>
          </div>
        ))}

        {!visibleEvents.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No real webhook events match this filter yet.
          </div>
        )}
      </div>

      {activeEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Webhook Payload</h3>
                <p className="text-sm text-slate-500">{activeEvent.eventReference || activeEvent.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid max-h-[calc(90vh-80px)] grid-cols-1 gap-0 overflow-auto lg:grid-cols-2">
              <div className="border-b border-slate-200 p-6 lg:border-b-0 lg:border-r">
                <div className="mb-3 text-sm font-semibold text-slate-900">Payload</div>
                <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-100">{prettyJson(activeEvent.payload)}</pre>
              </div>
              <div className="p-6">
                <div className="mb-3 text-sm font-semibold text-slate-900">Headers</div>
                <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-100">{prettyJson(activeEvent.headers)}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
