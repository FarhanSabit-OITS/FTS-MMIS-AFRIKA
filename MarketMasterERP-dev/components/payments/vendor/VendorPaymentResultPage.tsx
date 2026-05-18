import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, ExternalLink, RefreshCcw, Smartphone } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { PaymentAttempt, UserProfile } from '../../../types';

const getAttemptRefFromUrl = () => new URLSearchParams(window.location.search).get('attemptRef');

const getStoredUser = (): UserProfile | null => {
  try {
    const raw = localStorage.getItem('mmis_user');
    return raw ? JSON.parse(raw) as UserProfile : null;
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
    case 'SUCCESSFUL':
      return 'Successful';
    case 'INITIATED':
      return 'Initiated';
    case 'FAILED':
      return 'Failed';
    case 'ABANDONED':
      return 'Abandoned';
    case 'CANCELLED':
      return 'Cancelled';
    case 'EXPIRED':
      return 'Expired';
    default:
      return status.replace(/_/g, ' ');
  }
};

interface VendorPaymentResultPageProps {
  onGoToPayRent: () => void;
  onGoToHistory: () => void;
}

export const VendorPaymentResultPage: React.FC<VendorPaymentResultPageProps> = ({
  onGoToPayRent,
  onGoToHistory,
}) => {
  const [attempt, setAttempt] = useState<PaymentAttempt | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getStoredUser());
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const vendorId = currentUser?.vendorId || null;
  const attemptRef = getAttemptRefFromUrl();

  const nextActionNote = attempt?.metadata?.flutterwaveNextAction?.payment_instruction?.note || null;
  const receiptPaymentId = attempt?.invoicePaymentId || attempt?.invoicePayment?.id || null;

  const loadAttempt = async (showSpinner = true) => {
    if (!attemptRef) {
      setError('Payment result link is missing the attempt reference.');
      setLoading(false);
      return;
    }

    if (showSpinner) {
      setLoading(true);
    } else {
      setPolling(true);
    }

    try {
      const resolvedUser = await resolveVendorContext();
      setCurrentUser(resolvedUser);
      const resolvedVendorId = resolvedUser?.vendorId || null;
      if (!resolvedVendorId) {
        setError('Vendor context is missing. Please log in again as a vendor user.');
        return;
      }

      const response = await ApiService.payments.listVendorPaymentAttempts(resolvedVendorId, { limit: 50 });
      const matchedAttempt = (response.data.data || []).find(
        (item) => item.attemptReference === attemptRef,
      );

      if (!matchedAttempt) {
        setError(`Payment attempt ${attemptRef} was not found for this vendor.`);
        return;
      }

      setAttempt(matchedAttempt);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load the payment result.');
    } finally {
      setLoading(false);
      setPolling(false);
    }
  };

  useEffect(() => {
    void loadAttempt(true);
  }, [attemptRef]);

  useEffect(() => {
    if (!attempt || !vendorId || !['INITIATED', 'PENDING_VERIFICATION'].includes(attempt.status)) {
      return;
    }

    setPolling(true);
    const intervalId = window.setInterval(() => {
      void ApiService.payments.refreshVendorPaymentAttempt(vendorId, attempt.id)
        .then((response) => {
          const nextAttempt = response.data.data;
          setAttempt(nextAttempt);
          if (!['INITIATED', 'PENDING_VERIFICATION'].includes(nextAttempt.status)) {
            window.clearInterval(intervalId);
            setPolling(false);
          }
        })
        .catch(() => {
          window.clearInterval(intervalId);
          setPolling(false);
        });
    }, 10000);

    return () => {
      window.clearInterval(intervalId);
      setPolling(false);
    };
  }, [attempt, vendorId]);

  const invoiceNumbers = useMemo(
    () => (attempt?.invoices || []).map((invoice) => invoice.invoiceNumber).filter(Boolean),
    [attempt],
  );

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading payment result...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Payment Result</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          MMIS keeps this page focused on the returned Flutterwave attempt so vendors can monitor the provider result without being pushed back into a new checkout loop.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {attempt && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">Attempt Reference</div>
                  <div className="mt-2 text-2xl font-bold text-slate-900">{attempt.attemptReference}</div>
                  <div className="mt-2 text-sm text-slate-500">
                    {attempt.provider} charge {attempt.providerTransactionId ? `• ${attempt.providerTransactionId}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (attempt && vendorId && ['INITIATED', 'PENDING_VERIFICATION'].includes(attempt.status)) {
                      setPolling(true);
                      void ApiService.payments.refreshVendorPaymentAttempt(vendorId, attempt.id)
                        .then((response) => {
                          setAttempt(response.data.data);
                          setError(null);
                        })
                        .catch((requestError: any) => {
                          setError(requestError?.response?.data?.message || 'Failed to refresh the payment attempt.');
                        })
                        .finally(() => {
                          setPolling(false);
                        });
                      return;
                    }
                    void loadAttempt(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  <RefreshCcw size={16} className={polling ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{humanizeAttemptStatus(attempt.status)}</div>
                <div className="mt-2 text-sm text-slate-600">
                  Requested {formatCurrencyAmount(attempt.requestedAmount)} {attempt.currencyCode}
                  {attempt.confirmedAmount != null ? ` • Confirmed ${formatCurrencyAmount(attempt.confirmedAmount)} ${attempt.currencyCode}` : ''}
                </div>
              </div>

              {attempt.checkoutUrl && attempt.status === 'INITIATED' && (
                <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-900">
                  <div className="font-semibold">Flutterwave Checkout Still Available</div>
                  <div className="mt-1">
                    This attempt still has an active redirect URL. MMIS will not auto-send you again from the result page, but you can reopen the hosted flow manually if needed.
                  </div>
                  <div className="mt-3">
                    <a
                      href={attempt.checkoutUrl}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 font-medium text-white transition hover:bg-indigo-700"
                    >
                      <ExternalLink size={16} />
                      Open Flutterwave Checkout
                    </a>
                  </div>
                </div>
              )}

              {nextActionNote && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <div className="flex items-start gap-3">
                    <Smartphone size={18} className="mt-0.5 text-amber-700" />
                    <div>
                      <div className="font-semibold">Provider Instruction</div>
                      <div className="mt-1">{nextActionNote}</div>
                    </div>
                  </div>
                </div>
              )}

              {attempt.status === 'PENDING_VERIFICATION' && (
                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                  Flutterwave has accepted the charge, and MMIS is waiting for final provider confirmation. Keep this page open or refresh after a short delay.
                </div>
              )}

              {attempt.status === 'SUCCESSFUL' && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="mt-0.5 text-emerald-700" />
                    <div>
                      <div className="font-semibold">Payment Verified Successfully</div>
                      <div className="mt-1">
                        MMIS has confirmed this payment and applied it to the selected invoice set. You can now open Payment History to download the receipt when available.
                      </div>
                      {receiptPaymentId && vendorId && (
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const response = await ApiService.payments.downloadVendorPaymentReceiptPdf(vendorId, receiptPaymentId);
                                const blob = new Blob([response.data], { type: 'application/pdf' });
                                const url = window.URL.createObjectURL(blob);
                                const link = document.createElement('a');
                                link.href = url;
                                link.download = `${attempt.attemptReference}-receipt.pdf`;
                                document.body.appendChild(link);
                                link.click();
                                link.remove();
                                window.URL.revokeObjectURL(url);
                              } catch (requestError: any) {
                                setError(requestError?.response?.data?.message || 'Failed to download receipt PDF.');
                              }
                            }}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 font-medium text-white transition hover:bg-emerald-700"
                          >
                            <CreditCard size={16} />
                            Download Receipt
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {attempt.mismatchReason && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  {attempt.mismatchReason}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">Attempt Summary</h3>
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Invoices</div>
                  <div className="mt-2 text-sm font-semibold text-slate-900">
                    {invoiceNumbers.length ? invoiceNumbers.join(', ') : 'Not linked'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Selection Mode</div>
                  <div className="mt-2 text-lg font-bold text-slate-900">{attempt.selectionMode.replace(/_/g, ' ')}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Requested Amount</div>
                  <div className="mt-2 text-2xl font-bold text-indigo-700">{formatCurrencyAmount(attempt.requestedAmount)} {attempt.currencyCode}</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onGoToHistory}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700"
                >
                  <CreditCard size={18} />
                  Open Payment History
                </button>
                <button
                  type="button"
                  onClick={onGoToPayRent}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  <ArrowLeft size={18} />
                  Back To Pay Rent
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
