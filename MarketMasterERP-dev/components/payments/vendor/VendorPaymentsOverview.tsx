import React from 'react';
import { AlertTriangle, CheckCircle2, Clock3, CreditCard, FileText, Wallet } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { PaymentAttempt, RentInvoice, UserProfile } from '../../../types';

const activePayableStatuses = ['OPEN', 'PARTIALLY_PAID', 'OVERDUE'];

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
  if (storedUser?.vendorId) {
    return storedUser;
  }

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

export const VendorPaymentsOverview: React.FC = () => {
  const [invoices, setInvoices] = React.useState<RentInvoice[]>([]);
  const [attempts, setAttempts] = React.useState<PaymentAttempt[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    const loadOverview = async () => {
      setLoading(true);
      const user = await resolveVendorContext();
      const vendorId = user?.vendorId || null;

      if (!vendorId) {
        if (!cancelled) {
          setError('Vendor context is missing. Please log in again as a vendor user.');
          setLoading(false);
        }
        return;
      }

      try {
        const [invoiceRes, attemptRes] = await Promise.all([
          ApiService.payments.listVendorInvoices(vendorId),
          ApiService.payments.listVendorPaymentAttempts(vendorId, { limit: 20 }),
        ]);

        if (cancelled) return;

        setInvoices(invoiceRes.data.data || []);
        setAttempts(attemptRes.data.data || []);
        setError(null);
      } catch (requestError: any) {
        if (!cancelled) {
          setError(requestError?.response?.data?.message || 'Failed to load payments overview.');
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

  const payableInvoices = React.useMemo(
    () => invoices.filter((invoice) => activePayableStatuses.includes(invoice.status)),
    [invoices],
  );

  const outstanding = React.useMemo(
    () => payableInvoices.reduce((sum, invoice) => sum + Number(invoice.outstandingAmount || 0), 0),
    [payableInvoices],
  );

  const overdue = React.useMemo(
    () =>
      payableInvoices
        .filter((invoice) => invoice.status === 'OVERDUE')
        .reduce((sum, invoice) => sum + Number(invoice.outstandingAmount || 0), 0),
    [payableInvoices],
  );

  const pendingVerification = React.useMemo(
    () =>
      attempts
        .filter((attempt) => ['INITIATED', 'PENDING_VERIFICATION', 'MISMATCH_REVIEW_REQUIRED'].includes(attempt.status))
        .reduce((sum, attempt) => sum + Number(attempt.confirmedAmount ?? attempt.requestedAmount ?? 0), 0),
    [attempts],
  );

  const paidThisMonth = React.useMemo(() => {
    const now = new Date();
    return attempts
      .filter((attempt) => {
        if (attempt.status !== 'SUCCESSFUL' || !attempt.updatedAt) return false;
        const updatedAt = new Date(attempt.updatedAt);
        return (
          updatedAt.getUTCFullYear() === now.getUTCFullYear() &&
          updatedAt.getUTCMonth() === now.getUTCMonth()
        );
      })
      .reduce((sum, attempt) => sum + Number(attempt.confirmedAmount ?? attempt.requestedAmount ?? 0), 0);
  }, [attempts]);

  const nextInvoice = React.useMemo(
    () =>
      payableInvoices
        .slice()
        .sort((left, right) => new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime())[0] || null,
    [payableInvoices],
  );

  const latestSuccessfulAttempt = React.useMemo(
    () =>
      attempts
        .filter((attempt) => attempt.status === 'SUCCESSFUL')
        .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())[0] || null,
    [attempts],
  );

  const latestPendingAttempt = React.useMemo(
    () =>
      attempts
        .filter((attempt) => ['INITIATED', 'PENDING_VERIFICATION', 'MISMATCH_REVIEW_REQUIRED'].includes(attempt.status))
        .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())[0] || null,
    [attempts],
  );

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading payments overview...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Payments Overview</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Live vendor payment summary showing unpaid invoice exposure, verification workload, and the latest confirmed payment activity.
        </p>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Outstanding" value={outstanding} icon={Wallet} tone="text-blue-600" />
        <StatCard label="Overdue" value={overdue} icon={AlertTriangle} tone="text-rose-600" />
        <StatCard label="Pending Verification" value={pendingVerification} icon={Clock3} tone="text-amber-600" />
        <StatCard label="Paid This Month" value={paidThisMonth} icon={CheckCircle2} tone="text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <h3 className="text-lg font-semibold text-slate-900">Quick Actions</h3>
          <p className="mt-2 text-sm text-slate-500">
            Use these payment surfaces to clear open invoices, review invoice details, or submit fallback proof if an offline payment needs admin review.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <CreditCard className="mb-3 text-indigo-600" size={18} />
              <div className="font-semibold text-slate-900">Pay Outstanding Balance</div>
              <div className="mt-1 text-sm text-slate-500">Start a Flutterwave payment attempt for selected unpaid invoices.</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <FileText className="mb-3 text-sky-600" size={18} />
              <div className="font-semibold text-slate-900">View Invoices</div>
              <div className="mt-1 text-sm text-slate-500">Download invoice PDFs and inspect live billing breakdowns.</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <Wallet className="mb-3 text-amber-600" size={18} />
              <div className="font-semibold text-slate-900">Report Offline Payment</div>
              <div className="mt-1 text-sm text-slate-500">Submit fallback proof for bank transfer or any non-Flutterwave payment.</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Latest Payment Signals</h3>
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Next Invoice To Pay</div>
              {nextInvoice ? (
                <>
                  <div className="mt-2 font-semibold text-slate-900">{nextInvoice.invoiceNumber}</div>
                  <div className="mt-1 text-sm text-slate-500">
                    Due {new Date(nextInvoice.dueDate).toLocaleDateString()} • {formatCurrencyAmount(nextInvoice.outstandingAmount)} UGX remaining
                  </div>
                </>
              ) : (
                <div className="mt-2 text-sm text-slate-500">No open invoice is currently awaiting payment.</div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Latest Successful Payment</div>
              {latestSuccessfulAttempt ? (
                <>
                  <div className="mt-2 font-semibold text-slate-900">{latestSuccessfulAttempt.attemptReference}</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {formatCurrencyAmount(latestSuccessfulAttempt.confirmedAmount ?? latestSuccessfulAttempt.requestedAmount ?? 0)} UGX • {latestSuccessfulAttempt.provider}
                  </div>
                </>
              ) : (
                <div className="mt-2 text-sm text-slate-500">No successful vendor payment has been recorded yet.</div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Latest Pending Verification</div>
              {latestPendingAttempt ? (
                <>
                  <div className="mt-2 font-semibold text-slate-900">{latestPendingAttempt.attemptReference}</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {latestPendingAttempt.mismatchReason || latestPendingAttempt.failureReason || latestPendingAttempt.status.replace(/_/g, ' ')}
                  </div>
                </>
              ) : (
                <div className="mt-2 text-sm text-slate-500">No pending verification item is open right now.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
