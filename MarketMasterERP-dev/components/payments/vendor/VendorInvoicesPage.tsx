import React, { useEffect, useMemo, useState } from 'react';
import { Download, Eye, Filter, Wallet } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { RentInvoice, UserProfile } from '../../../types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';

interface VendorInvoicesPageProps {
  onPayInvoice?: (invoiceIds: string[]) => void;
}

const badgeClass = (status: string) => {
  switch (status) {
    case 'PAID':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'PARTIALLY_PAID':
    case 'OPEN':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'OVERDUE':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    default:
      return 'border border-slate-200 bg-slate-100 text-slate-700';
  }
};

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

export const VendorInvoicesPage: React.FC<VendorInvoicesPageProps> = ({ onPayInvoice }) => {
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'PAID' | 'OVERDUE'>('ALL');
  const [invoices, setInvoices] = useState<RentInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getStoredUser());
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<RentInvoice | null>(null);
  const [loadingInvoiceDetail, setLoadingInvoiceDetail] = useState(false);

  const vendorId = currentUser?.vendorId || null;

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

  useEffect(() => {
    let cancelled = false;

    const loadInvoices = async () => {
      setLoading(true);
      const user = await resolveVendorContext();
      const vendorId = user?.vendorId || null;
      if (!cancelled) {
        setCurrentUser(user);
      }

      if (!vendorId) {
        if (!cancelled) {
          setError('Vendor context is missing. Please log in again as a vendor user.');
          setLoading(false);
        }
        return;
      }

      try {
        const response = await ApiService.payments.listVendorInvoices(vendorId);
        if (cancelled) return;
        setInvoices(response.data.data || []);
        setError(null);
      } catch (requestError: any) {
        if (cancelled) return;
        setError(requestError?.response?.data?.message || 'Failed to load invoices.');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadInvoices();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownloadInvoice = async (invoice: RentInvoice) => {
    if (!vendorId) return;
    try {
      setDownloadingInvoiceId(invoice.id);
      const response = await ApiService.payments.downloadVendorInvoicePdf(vendorId, invoice.id);
      downloadPdfFromArrayBuffer(
        response.data,
        `${invoice.invoiceNumber || `invoice-${invoice.billingYear}-${String(invoice.billingMonth).padStart(2, '0')}`}.pdf`,
      );
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to download invoice PDF.');
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const handleViewBreakdown = async (invoice: RentInvoice) => {
    if (!vendorId) return;
    try {
      setLoadingInvoiceDetail(true);
      const response = await ApiService.payments.getVendorInvoice(vendorId, invoice.id);
      setSelectedInvoice(response.data.data || invoice);
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load invoice breakdown.');
    } finally {
      setLoadingInvoiceDetail(false);
    }
  };

  const filteredInvoices = useMemo(() => {
    if (filter === 'ALL') return invoices;
    if (filter === 'OPEN') return invoices.filter((invoice) => ['OPEN', 'PARTIALLY_PAID'].includes(invoice.status));
    return invoices.filter((invoice) => invoice.status === filter);
  }, [filter, invoices]);

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading invoices...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Invoices</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Browse live invoice data, open the pay-rent flow from a specific invoice, and review billed months separately from the broader payments summary.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-slate-700">
            <Filter size={18} />
            <span className="font-medium">Filter invoices</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'OPEN', 'OVERDUE', 'PAID'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === value
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
              >
                {value === 'OPEN' ? 'Open / Partial' : value}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {filteredInvoices.map((invoice) => (
          <div key={invoice.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-semibold text-slate-900">{invoice.invoiceNumber}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass(invoice.status)}`}>
                    {invoice.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="text-sm text-slate-500">
                  Billing period {new Date(invoice.periodStart).toLocaleDateString()} to {new Date(invoice.periodEnd).toLocaleDateString()}
                </div>
                <div className="text-sm text-slate-500">
                  Due {new Date(invoice.dueDate).toLocaleDateString()} • Billing start {new Date(invoice.billingStartDate).toLocaleDateString()}
                </div>
              </div>

              <div className="text-left xl:text-right">
                <div className="text-sm text-slate-500">Outstanding</div>
                <div className="text-2xl font-bold text-slate-900">{formatCurrencyAmount(invoice.outstandingAmount)} UGX</div>
                <div className="mt-1 text-sm text-slate-500">
                  {formatCurrencyAmount(invoice.paidAmount)} / {formatCurrencyAmount(invoice.totalAmount)} UGX paid
                </div>
              </div>
            </div>

            {!!invoice.lineItems?.length && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 text-sm font-semibold text-slate-900">Line items</div>
                <div className="space-y-2">
                  {invoice.lineItems.map((line) => (
                    <div key={line.id} className="flex items-center justify-between gap-4 text-sm text-slate-700">
                      <span>{line.description}</span>
                      <span className="font-medium">{formatCurrencyAmount(line.lineAmount)} UGX</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onPayInvoice?.([invoice.id])}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                <Wallet size={16} />
                Pay now
              </button>
              <button
                type="button"
                onClick={() => void handleDownloadInvoice(invoice)}
                disabled={downloadingInvoiceId === invoice.id}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Download size={16} />
                {downloadingInvoiceId === invoice.id ? 'Downloading...' : 'Download PDF'}
              </button>
              <button
                type="button"
                onClick={() => void handleViewBreakdown(invoice)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Eye size={16} />
                {loadingInvoiceDetail && selectedInvoice?.id === invoice.id ? 'Loading...' : 'View breakdown'}
              </button>
            </div>
          </div>
        ))}

        {!filteredInvoices.length && !error && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No live invoices match this filter yet.
          </div>
        )}
      </div>

      <Dialog open={!!selectedInvoice} onOpenChange={(open) => !open && setSelectedInvoice(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          {selectedInvoice && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedInvoice.invoiceNumber || 'Invoice breakdown'}</DialogTitle>
                <DialogDescription>
                  Billing month {selectedInvoice.billingYear}-{String(selectedInvoice.billingMonth).padStart(2, '0')} with live line items and payment progress.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Total</div>
                    <div className="mt-2 text-2xl font-bold text-slate-900">{formatCurrencyAmount(selectedInvoice.totalAmount)} UGX</div>
                  </div>
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Paid</div>
                    <div className="mt-2 text-2xl font-bold text-emerald-700">{formatCurrencyAmount(selectedInvoice.paidAmount)} UGX</div>
                  </div>
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Outstanding</div>
                    <div className="mt-2 text-2xl font-bold text-rose-700">{formatCurrencyAmount(selectedInvoice.outstandingAmount)} UGX</div>
                  </div>
                  <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</div>
                    <div className="mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-inset ring-slate-200">
                      {selectedInvoice.status.replace(/_/g, ' ')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Billing period</div>
                      <div className="mt-1 text-sm text-slate-700">
                        {new Date(selectedInvoice.periodStart).toLocaleDateString()} to {new Date(selectedInvoice.periodEnd).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Billing start</div>
                      <div className="mt-1 text-sm text-slate-700">{new Date(selectedInvoice.billingStartDate).toLocaleDateString()}</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Issue date</div>
                      <div className="mt-1 text-sm text-slate-700">{new Date(selectedInvoice.issueDate).toLocaleDateString()}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Due date</div>
                      <div className="mt-1 text-sm text-slate-700">{new Date(selectedInvoice.dueDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 p-5">
                    <h4 className="text-base font-semibold text-slate-900">Line items</h4>
                  </div>
                  <div className="divide-y">
                    {selectedInvoice.lineItems?.length ? (
                      selectedInvoice.lineItems.map((line) => (
                        <div key={line.id} className="flex items-center justify-between gap-4 p-4 text-sm">
                          <span className="text-slate-700">{line.description}</span>
                          <span className="font-medium text-slate-900">{formatCurrencyAmount(line.lineAmount)} UGX</span>
                        </div>
                      ))
                    ) : (
                      <div className="p-5 text-sm text-slate-500">No detailed line items were returned for this invoice.</div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
