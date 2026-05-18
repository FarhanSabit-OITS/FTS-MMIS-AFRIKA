import React from 'react';
import { AlertTriangle, CheckCircle2, Clock3, FileText, Receipt, Wallet } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { AdminPaymentCollections, PaymentAttempt, PaymentClaim } from '../../../types';

const StatCard = ({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: any;
  tone: string;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <Icon className={`mb-3 ${tone}`} size={20} />
    <div className="text-sm text-slate-500">{label}</div>
    <div className="mt-1 text-2xl font-bold text-slate-900">{formatCurrencyAmount(value)} UGX</div>
  </div>
);

export const AdminBillingOverviewPage: React.FC = () => {
  const [overview, setOverview] = React.useState<AdminPaymentCollections | null>(null);
  const [pendingAttempt, setPendingAttempt] = React.useState<PaymentAttempt | null>(null);
  const [pendingOffline, setPendingOffline] = React.useState<PaymentClaim | null>(null);
  const [onlineAttempts, setOnlineAttempts] = React.useState<PaymentAttempt[]>([]);
  const [offlineClaims, setOfflineClaims] = React.useState<PaymentClaim[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    const loadOverview = async () => {
      setLoading(true);
      try {
        const [overviewRes, onlineRes, offlineRes] = await Promise.all([
          ApiService.payments.getAdminCollections(),
          ApiService.payments.listAdminOnlinePaymentAttempts({ limit: 50 }),
          ApiService.payments.listAdminPaymentClaims(),
        ]);

        if (cancelled) return;

        const liveOverview = overviewRes.data.data;
        const liveOnlineAttempts = onlineRes.data.data || [];
        const liveOfflineClaims = offlineRes.data.data || [];

        setOverview(liveOverview);
        setOnlineAttempts(liveOnlineAttempts);
        setOfflineClaims(liveOfflineClaims);
        setPendingAttempt(
          liveOnlineAttempts.find((attempt) => ['INITIATED', 'PENDING_VERIFICATION', 'MISMATCH_REVIEW_REQUIRED'].includes(attempt.status)) || null,
        );
        setPendingOffline(
          liveOfflineClaims.find((claim) => ['SUBMITTED', 'UNDER_REVIEW'].includes(claim.status)) || null,
        );
        setError(null);
      } catch (requestError: any) {
        if (!cancelled) {
          setError(requestError?.response?.data?.message || 'Failed to load billing overview.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadOverview();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading billing overview...</div>;
  }

  if (!overview) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">Billing & Payments Overview</h2>
          <p className="mt-2 max-w-3xl text-slate-600">The overview could not be loaded.</p>
        </div>
        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
      </div>
    );
  }

  const pendingVerificationValue = onlineAttempts
    .filter((attempt) => ['INITIATED', 'PENDING_VERIFICATION', 'MISMATCH_REVIEW_REQUIRED'].includes(attempt.status))
    .reduce((sum, attempt) => sum + Number(attempt.confirmedAmount ?? attempt.requestedAmount ?? 0), 0);

  const failedAttemptsValue = onlineAttempts
    .filter((attempt) => ['FAILED', 'ABANDONED', 'CANCELLED', 'EXPIRED'].includes(attempt.status))
    .reduce((sum, attempt) => sum + Number(attempt.requestedAmount || 0), 0);

  const offlineQueueValue = offlineClaims
    .filter((claim) => ['SUBMITTED', 'UNDER_REVIEW'].includes(claim.status))
    .reduce((sum, claim) => sum + Number(claim.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Billing & Payments Overview</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Live operational summary of collected revenue, overdue balances, online verification workload, and offline review queue.
        </p>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Collected" value={overview.totalRevenue} icon={CheckCircle2} tone="text-emerald-600" />
        <StatCard label="Collected This Month" value={overview.monthlyRevenue} icon={Wallet} tone="text-indigo-600" />
        <StatCard label="Overdue Amount" value={overview.overduePayments} icon={AlertTriangle} tone="text-rose-600" />
        <StatCard label="Pending Verification" value={pendingVerificationValue} icon={Clock3} tone="text-amber-600" />
        <StatCard label="Failed / Abandoned Snapshot" value={failedAttemptsValue} icon={Wallet} tone="text-slate-700" />
        <StatCard label="Offline Review Queue" value={offlineQueueValue} icon={Receipt} tone="text-sky-600" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Latest Online Review Item</h3>
          {pendingAttempt ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-semibold text-slate-900">{pendingAttempt.attemptReference}</div>
              <div className="mt-1 text-sm text-slate-500">
                {pendingAttempt.provider} - {new Date(pendingAttempt.createdAt).toLocaleString()}
              </div>
              <div className="mt-2 text-sm text-slate-600">
                Status: {pendingAttempt.status.replace(/_/g, ' ')}
              </div>
              {pendingAttempt.mismatchReason && (
                <div className="mt-2 text-sm text-rose-700">{pendingAttempt.mismatchReason}</div>
              )}
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">Requested amount</span>
                <span className="font-semibold text-slate-900">{formatCurrencyAmount(pendingAttempt.requestedAmount)} UGX</span>
              </div>
            </div>
          ) : (
            <div className="mt-4 text-sm text-slate-500">No online payment review item is pending right now.</div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Offline Review Queue Snapshot</h3>
          {pendingOffline ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-semibold text-slate-900">{pendingOffline.claimReference}</div>
              <div className="mt-1 text-sm text-slate-500">
                {pendingOffline.paymentMethod} - {new Date(pendingOffline.paymentDate).toLocaleDateString()}
              </div>
              <div className="mt-2 text-sm text-slate-600">{pendingOffline.notes || 'No notes provided.'}</div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">Reported amount</span>
                <span className="font-semibold text-slate-900">{formatCurrencyAmount(pendingOffline.amount)} UGX</span>
              </div>
            </div>
          ) : (
            <div className="mt-4 text-sm text-slate-500">No offline review item is pending right now.</div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Recent Confirmed Collections</h3>
        <div className="mt-4 space-y-3">
          {(overview.recentPayments || []).slice(0, 5).map((payment) => (
            <div key={payment.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="font-semibold text-slate-900">{payment.description}</div>
                <div className="mt-1 text-sm text-slate-500">
                  {payment.method} - {new Date(payment.paymentDate).toLocaleDateString()} - {payment.reference}
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-slate-900">{formatCurrencyAmount(payment.amount)} UGX</div>
                <div className="text-sm text-slate-500">{payment.status}</div>
              </div>
            </div>
          ))}
          {!(overview.recentPayments || []).length && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              No confirmed collections are available yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
