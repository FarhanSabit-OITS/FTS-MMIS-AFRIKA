import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, Info, RefreshCcw, Smartphone } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { PaymentAttempt, RentInvoice, UserProfile } from '../../../types';

type PaymentMode = 'FULL_SELECTED' | 'PARTIAL_SELECTED' | 'FULL_OUTSTANDING';

const activePayableStatuses = ['OPEN', 'PARTIALLY_PAID', 'OVERDUE'];
const preselectedInvoicesStorageKey = 'mmis_mock_preselected_invoice_ids';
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

const toDigits = (value: string) => value.replace(/\D/g, '');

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

export const VendorPayRentPage: React.FC = () => {
  const [payableInvoices, setPayableInvoices] = useState<RentInvoice[]>([]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('FULL_SELECTED');
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>(payableInvoices.length ? [payableInvoices[0].id] : []);
  const [customAmount, setCustomAmount] = useState('');
  const [mobileMoneyNetwork, setMobileMoneyNetwork] = useState<'MTN' | 'AIRTEL'>('MTN');
  const [mobileMoneyPhone, setMobileMoneyPhone] = useState('');
  const [useSandboxRedirectFlow, setUseSandboxRedirectFlow] = useState(true);
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerFirstName, setCustomerFirstName] = useState('');
  const [customerLastName, setCustomerLastName] = useState('');
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [latestAttempt, setLatestAttempt] = useState<PaymentAttempt | null>(null);
  const [statusPolling, setStatusPolling] = useState(false);
  const [attemptLookupLoading, setAttemptLookupLoading] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState<number | null>(null);
  const [shouldAutoRedirectLatestAttempt, setShouldAutoRedirectLatestAttempt] = useState(false);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getStoredUser());
  const vendorId = currentUser?.vendorId || null;

  useEffect(() => {
    let cancelled = false;

    const loadVendorContextAndInvoices = async () => {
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

      const userStallName = resolvedUser?.name || 'Vendor';
      const nameParts = userStallName.split(/\s+/).filter(Boolean);
      setCustomerEmail(resolvedUser?.email || '');
      setCustomerFirstName(nameParts[0] || 'Vendor');
      setCustomerLastName(nameParts.slice(1).join(' ') || 'User');

      try {
        const response = await ApiService.payments.listVendorInvoices(resolvedVendorId);
        if (cancelled) return;
        setPayableInvoices((response.data.data || []).filter((invoice: RentInvoice) => activePayableStatuses.includes(invoice.status)));
        setError(null);
      } catch (requestError: any) {
        if (cancelled) return;
        setError(requestError?.response?.data?.message || 'Failed to load payable invoices.');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadVendorContextAndInvoices();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const preselectedRaw = sessionStorage.getItem(preselectedInvoicesStorageKey);
    if (!preselectedRaw) return;

    try {
      const preselectedIds = JSON.parse(preselectedRaw) as string[];
      const validIds = preselectedIds.filter((id) => payableInvoices.some((invoice) => invoice.id === id));
      if (validIds.length) {
        setPaymentMode(validIds.length === payableInvoices.length ? 'FULL_OUTSTANDING' : 'FULL_SELECTED');
        setSelectedInvoiceIds(validIds);
      }
    } finally {
      sessionStorage.removeItem(preselectedInvoicesStorageKey);
    }
  }, [payableInvoices]);

  useEffect(() => {
    if (paymentMode === 'FULL_OUTSTANDING') {
      setSelectedInvoiceIds(payableInvoices.map((invoice) => invoice.id));
    } else if (!selectedInvoiceIds.length && payableInvoices.length) {
      setSelectedInvoiceIds([payableInvoices[0].id]);
    }
  }, [paymentMode, payableInvoices, selectedInvoiceIds.length]);

  const selectedInvoices = useMemo(
    () => payableInvoices.filter((invoice) => selectedInvoiceIds.includes(invoice.id)),
    [payableInvoices, selectedInvoiceIds]
  );

  const hasPayableInvoices = payableInvoices.length > 0;

  const selectedTotal = useMemo(
    () => selectedInvoices.reduce((sum, invoice) => sum + Number(invoice.outstandingAmount || 0), 0),
    [selectedInvoices]
  );

  const payableAmount = paymentMode === 'PARTIAL_SELECTED'
    ? Number(customAmount || 0)
    : selectedTotal;

  const [allocationRows, setAllocationRows] = useState<any[]>([]);

  useEffect(() => {
    if (!selectedInvoiceIds.length) {
      setAllocationRows([]);
      return;
    }
    if (!vendorId) return;
    const allocationState = selectedInvoices
      .slice()
      .sort((left, right) => new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime())
      .reduce(
        (state, invoice) => {
          const outstandingAmount = Number(invoice.outstandingAmount || 0);
          const allocatedAmount = Math.min(state.remaining, outstandingAmount);
          state.rows.push({
            invoiceId: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            outstandingAmount,
            allocatedAmount,
            remainingAfterAllocation: Math.max(outstandingAmount - allocatedAmount, 0),
          });
          state.remaining = Math.max(state.remaining - allocatedAmount, 0);
          return state;
        },
        { remaining: Math.max(payableAmount, 0), rows: [] as any[] },
      );

    setAllocationRows(allocationState.rows);
  }, [selectedInvoices, selectedInvoiceIds, payableAmount, vendorId]);

  useEffect(() => {
    const attemptRef = getAttemptRefFromUrl();
    if (!vendorId || !attemptRef) return;

    let cancelled = false;
    setAttemptLookupLoading(true);
    setShouldAutoRedirectLatestAttempt(false);
    setRedirectCountdown(null);

    void ApiService.payments.listVendorPaymentAttempts(vendorId, { limit: 50 })
      .then((response) => {
        if (cancelled) return;
        const matchedAttempt = (response.data.data || []).find(
          (attempt) => attempt.attemptReference === attemptRef
        );
        if (!matchedAttempt) return;

        setLatestAttempt(matchedAttempt);
        setShouldAutoRedirectLatestAttempt(false);

        const invoiceIds = (matchedAttempt.invoices || [])
          .map((invoice) => invoice.invoiceId)
          .filter(Boolean);

        if (invoiceIds.length) {
          setSelectedInvoiceIds(invoiceIds);
          setPaymentMode(invoiceIds.length > 1 ? 'FULL_SELECTED' : 'FULL_SELECTED');
        }

        if (matchedAttempt.requestedAmount && invoiceIds.length) {
          const matchedInvoices = payableInvoices.filter((invoice) => invoiceIds.includes(invoice.id));
          const selectedTotal = matchedInvoices.reduce((sum, invoice) => sum + Number(invoice.outstandingAmount || 0), 0);
          if (matchedAttempt.requestedAmount > 0 && matchedAttempt.requestedAmount < selectedTotal) {
            setPaymentMode('PARTIAL_SELECTED');
            setCustomAmount(String(matchedAttempt.requestedAmount));
          }
        }
      })
      .catch(() => {
        // Do not block the page if the deep-link attempt cannot be resolved.
      })
      .finally(() => {
        if (!cancelled) {
          setAttemptLookupLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [vendorId, payableInvoices]);

  useEffect(() => {
    if (!latestAttempt || !vendorId || !['PENDING_VERIFICATION', 'INITIATED'].includes(latestAttempt.status)) {
      return;
    }

    setStatusPolling(true);
    const intervalId = window.setInterval(() => {
      void ApiService.payments.getVendorPaymentAttemptStatus(vendorId, latestAttempt.id)
        .then((response) => {
          const nextAttempt = response.data.data;
          setLatestAttempt(nextAttempt);
          if (!['PENDING_VERIFICATION', 'INITIATED'].includes(nextAttempt.status)) {
            setStatusPolling(false);
            window.clearInterval(intervalId);
          }
        })
        .catch(() => {
          window.clearInterval(intervalId);
          setStatusPolling(false);
        });
    }, 10000);

    return () => {
      window.clearInterval(intervalId);
      setStatusPolling(false);
    };
  }, [latestAttempt, vendorId]);

  useEffect(() => {
    if (!latestAttempt?.checkoutUrl || !shouldAutoRedirectLatestAttempt) {
      setRedirectCountdown(null);
      return;
    }

    setRedirectCountdown(3);
    const intervalId = window.setInterval(() => {
      setRedirectCountdown((previous) => {
        if (previous == null) return previous;
        if (previous <= 1) {
          window.clearInterval(intervalId);
          window.location.href = latestAttempt.checkoutUrl as string;
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [latestAttempt?.checkoutUrl, shouldAutoRedirectLatestAttempt]);

  const toggleInvoice = (invoiceId: string) => {
    if (paymentMode === 'FULL_OUTSTANDING') return;
    setSelectedInvoiceIds((prev) => (
      prev.includes(invoiceId)
        ? prev.filter((id) => id !== invoiceId)
        : [...prev, invoiceId]
    ));
  };

  const handleCustomAmountChange = (value: string) => {
    if (!/^\d*$/.test(value)) return;
    setCustomAmount(value);
  };

  const handlePhoneChange = (value: string) => {
    const digits = toDigits(value).replace(/^256/, '');
    setMobileMoneyPhone(digits.slice(0, 12));
  };

  const refreshAttemptStatus = () => {
    if (!vendorId || !latestAttempt) return;
    setStatusPolling(true);
    void ApiService.payments.getVendorPaymentAttemptStatus(vendorId, latestAttempt.id)
      .then((response) => setLatestAttempt(response.data.data))
      .catch((requestError: any) => {
        setError(requestError?.response?.data?.message || 'Failed to refresh payment status.');
      })
      .finally(() => setStatusPolling(false));
  };

  const handleSubmit = () => {
    setError(null);
    setSubmitMessage(null);
    setLatestAttempt(null);
    setShouldAutoRedirectLatestAttempt(false);

    if (!vendorId) {
      setError('Vendor context is missing. Please log in again as a vendor user.');
      return;
    }

    if (!selectedInvoiceIds.length) {
      setError('Select at least one invoice before continuing to checkout.');
      return;
    }

    if (paymentMode === 'PARTIAL_SELECTED') {
      if (!customAmount) {
        setError('Enter the amount you want to pay.');
        return;
      }
      if (!/^\d+$/.test(customAmount)) {
        setError('Only whole UGX amounts are allowed.');
        return;
      }
      if (payableAmount <= 0) {
        setError('Payment amount must be greater than zero.');
        return;
      }
      if (payableAmount > selectedTotal) {
        setError('Partial payment cannot exceed the selected outstanding total.');
        return;
      }
    }

    if (!customerEmail.trim()) {
      setError('Customer email is required for the Flutterwave payment attempt.');
      return;
    }
    if (customerFirstName.trim().length < 2 || customerLastName.trim().length < 2) {
      setError('Customer first and last name must each be at least 2 characters.');
      return;
    }
    if (!mobileMoneyPhone.trim()) {
      setError('Enter the mobile money phone number the vendor will authorize on.');
      return;
    }

    setSubmitting(true);
    void ApiService.payments.createVendorPaymentAttempt(vendorId, {
      invoiceIds: selectedInvoiceIds,
      selectionMode: paymentMode,
      amount: paymentMode === 'PARTIAL_SELECTED' ? payableAmount : undefined,
      paymentMethod: {
        type: 'mobile_money_uganda',
        country_code: '256',
        phone_number: mobileMoneyPhone,
        network: mobileMoneyNetwork,
      },
      customer: {
        email: customerEmail.trim(),
        name: {
          first: customerFirstName.trim(),
          last: customerLastName.trim(),
        },
        phone: {
          country_code: '256',
          number: mobileMoneyPhone,
        },
      },
      sandboxScenario: useSandboxRedirectFlow ? 'auth_redirect' : undefined,
    }).then((response) => {
      const attempt = response.data.data;
      setLatestAttempt(attempt);
      setShouldAutoRedirectLatestAttempt(Boolean(attempt.checkoutUrl));
      window.history.replaceState({}, document.title, `/payments/result?attemptRef=${encodeURIComponent(attempt.attemptReference)}`);
      if (attempt.checkoutUrl) {
        setSubmitMessage(`Payment attempt ${attempt.attemptReference} created. Redirecting the vendor to Flutterwave checkout...`);
      } else {
        setSubmitMessage(`Payment attempt ${attempt.attemptReference} created. Waiting for mobile-money authorization.`);
      }

      void ApiService.payments.getVendorPaymentAttemptStatus(vendorId, attempt.id)
        .then((statusResponse) => {
          setLatestAttempt(statusResponse.data.data);
        })
        .catch(() => {
          // Keep the initial attempt response if the first status refresh fails.
        });
    }).catch((requestError: any) => {
      setError(requestError?.response?.data?.message || 'Failed to create the Flutterwave payment attempt.');
    }).finally(() => setSubmitting(false));
  };

  const nextActionNote = latestAttempt?.metadata?.flutterwaveNextAction?.payment_instruction?.note || null;

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading pay-rent setup...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Pay Rent</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Create a real Flutterwave payment attempt against open invoices. For Uganda mobile money, MMIS may return an
          authorization instruction instead of a redirect, and this page will keep polling for the updated status.
        </p>
        {getAttemptRefFromUrl() && (
          <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-700">
            Reopened payment attempt <span className="font-semibold">{getAttemptRefFromUrl()}</span>.
            {attemptLookupLoading ? ' Resolving the latest provider status...' : ' MMIS will keep this attempt in view so the vendor can continue from the latest state.'}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">1. Choose Payment Mode</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {[
                ['FULL_SELECTED', 'Full Selected'],
                ['PARTIAL_SELECTED', 'Partial Selected'],
                ['FULL_OUTSTANDING', 'Full Outstanding'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPaymentMode(value as PaymentMode)}
                  className={`rounded-xl border px-4 py-3 text-left transition ${paymentMode === value
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                >
                  <div className="font-semibold">{label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">2. Select Invoices</h3>
            <div className="mt-4 space-y-3">
              {payableInvoices.map((invoice) => {
                const isSelected = selectedInvoiceIds.includes(invoice.id);
                return (
                  <button
                    key={invoice.id}
                    type="button"
                    onClick={() => toggleInvoice(invoice.id)}
                    disabled={paymentMode === 'FULL_OUTSTANDING'}
                    className={`w-full rounded-xl border p-4 text-left transition ${isSelected
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                      } ${paymentMode === 'FULL_OUTSTANDING' ? 'cursor-default' : ''}`}
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="font-semibold text-slate-900">{invoice.invoiceNumber}</div>
                        <div className="mt-1 text-sm text-slate-500">
                          {invoice.billingYear}-{String(invoice.billingMonth).padStart(2, '0')} • Due {new Date(invoice.dueDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">{formatCurrencyAmount(invoice.outstandingAmount)} UGX</div>
                        <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{invoice.status.replace(/_/g, ' ')}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
              {!hasPayableInvoices && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
                  No payable invoices are available right now. The live invoice API is responding, but every current invoice for this vendor is already fully paid with `outstandingAmount = 0`, so nothing is selectable in the Pay Rent flow.
                </div>
              )}
            </div>
          </div>

          {paymentMode === 'PARTIAL_SELECTED' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">3. Enter Payment Amount</h3>
              <p className="mt-2 text-sm text-slate-500">
                Whole UGX amounts only. Decimals are intentionally blocked because production rules require integer UGX values.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto] md:items-end">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Amount (UGX)</span>
                  <input
                    value={customAmount}
                    onChange={(e) => handleCustomAmountChange(e.target.value)}
                    inputMode="numeric"
                    placeholder="50000"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                </label>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  Selected total: <span className="font-semibold text-slate-900">{formatCurrencyAmount(selectedTotal)} UGX</span>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">3. Mobile Money Details</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Network</span>
                <select
                  value={mobileMoneyNetwork}
                  onChange={(e) => setMobileMoneyNetwork(e.target.value as 'MTN' | 'AIRTEL')}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="MTN">MTN</option>
                  <option value="AIRTEL">Airtel</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Phone Number</span>
                <input
                  value={mobileMoneyPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  inputMode="numeric"
                  placeholder="711111111"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            </div>
            <label className="mt-4 flex items-start gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={useSandboxRedirectFlow}
                onChange={(e) => setUseSandboxRedirectFlow(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                <span className="font-medium text-slate-900">Sandbox redirect test mode</span>
                <span className="mt-1 block text-slate-600">
                  Enable Flutterwave&apos;s `scenario:auth_redirect` sandbox flow so this test can use a redirect-style authorization path instead of the default phone-instruction simulation.
                </span>
              </span>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">4. Customer Details</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-2 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  type="email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">First Name</span>
                <input
                  value={customerFirstName}
                  onChange={(e) => setCustomerFirstName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Last Name</span>
                <input
                  value={customerLastName}
                  onChange={(e) => setCustomerLastName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Payment Summary</h3>
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Selected invoices</div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{selectedInvoiceIds.length}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Selected outstanding</div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{formatCurrencyAmount(selectedTotal)} UGX</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Payment mode</div>
                <div className="mt-2 text-lg font-bold text-slate-900">
                  {paymentMode === 'FULL_SELECTED'
                    ? 'Full Selected'
                    : paymentMode === 'PARTIAL_SELECTED'
                      ? 'Partial Selected'
                      : 'Full Outstanding'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Checkout amount</div>
                <div className="mt-2 text-2xl font-bold text-indigo-700">{formatCurrencyAmount(payableAmount)} UGX</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Info size={18} className="text-indigo-600" />
              <h3 className="text-lg font-semibold text-slate-900">Allocation Preview</h3>
            </div>
            <div className="space-y-3">
              {allocationRows.map((item) => (
                <div key={item.invoiceId} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="font-semibold text-slate-900">{item.invoiceNumber}</div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                    <span>Outstanding</span>
                    <span>{formatCurrencyAmount(item.outstandingAmount)} UGX</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm text-slate-600">
                    <span>Allocated in this checkout</span>
                    <span className="font-semibold text-slate-900">{formatCurrencyAmount(item.allocatedAmount)} UGX</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm text-slate-600">
                    <span>Remaining after allocation</span>
                    <span>{formatCurrencyAmount(item.remainingAfterAllocation)} UGX</span>
                  </div>
                </div>
              ))}
              {!allocationRows.length && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                  Select an unpaid invoice to preview how MMIS will allocate the payment.
                </div>
              )}
            </div>
          </div>

          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
          {submitMessage && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{submitMessage}</div>}

          {latestAttempt && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Latest Payment Attempt</h3>
                  <p className="mt-1 text-sm text-slate-500">{latestAttempt.attemptReference}</p>
                </div>
                <button
                  type="button"
                  onClick={refreshAttemptStatus}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                >
                  <RefreshCcw size={16} className={statusPolling ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</div>
                <div className="mt-2 text-xl font-bold text-slate-900">{humanizeAttemptStatus(latestAttempt.status)}</div>
              {latestAttempt.providerTransactionId && (
                <div className="mt-2 text-sm text-slate-600">Provider charge ID: {latestAttempt.providerTransactionId}</div>
              )}
            </div>

              {latestAttempt.checkoutUrl && (
                <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-900">
                  <div className="font-semibold">
                    {shouldAutoRedirectLatestAttempt ? 'Redirecting To Flutterwave' : 'Flutterwave Checkout Available'}
                  </div>
                  <div className="mt-1">
                    {shouldAutoRedirectLatestAttempt
                      ? `MMIS received a redirect-based authorization step for this sandbox scenario.${redirectCountdown != null && redirectCountdown > 0 ? ` Redirecting in ${redirectCountdown} second${redirectCountdown === 1 ? '' : 's'}...` : ''}`
                      : 'This reopened attempt already has a hosted Flutterwave checkout URL. MMIS will not auto-send you again unless you start a brand-new payment attempt.'}
                  </div>
                  <div className="mt-3">
                    <a
                      href={latestAttempt.checkoutUrl}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 font-medium text-white transition hover:bg-indigo-700"
                    >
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
                      <div className="font-semibold">Authorize On Phone</div>
                      <div className="mt-1">{nextActionNote}</div>
                    </div>
                  </div>
                </div>
              )}

              {latestAttempt.status === 'PENDING_VERIFICATION' && (
                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                  MMIS is waiting for Flutterwave to confirm the mobile-money authorization. Keep this page open and use Refresh if needed.
                </div>
              )}

              {latestAttempt.status === 'INITIATED' && nextActionNote && (
                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                  The charge was created successfully. MMIS will move this to pending verification as soon as the provider status refresh confirms the mobile-money authorization state.
                </div>
              )}

              {latestAttempt.status === 'SUCCESSFUL' && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  Payment verified successfully. The invoice allocation and receipt are now available in the backend.
                </div>
              )}

              {latestAttempt.mismatchReason && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  {latestAttempt.mismatchReason}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || !hasPayableInvoices}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            <CreditCard size={18} />
            <span>{submitting ? 'Creating Payment Attempt...' : 'Start Flutterwave Payment'}</span>
            <ArrowRight size={18} />
          </button>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <div className="flex items-start gap-2">
              <CheckCircle2 size={18} className="mt-0.5" />
              <div>
                Uganda mobile money may not redirect. If Flutterwave returns a payment instruction instead, the vendor should authorize on the phone and MMIS will stay in pending verification until the provider confirms the charge.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
