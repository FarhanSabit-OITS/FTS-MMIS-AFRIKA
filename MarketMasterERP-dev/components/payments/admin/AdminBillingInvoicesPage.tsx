import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Download, FileText, PlayCircle, RefreshCcw } from 'lucide-react';
import { ApiService } from '../../../services/api';
import { formatCurrencyAmount } from '../../../services/mockPayments';
import { AdminVendorPaymentRow, InvoiceGenerationRun, RentInvoice } from '../../../types';

const badgeClass = (status: string) => {
  switch (status) {
    case 'PAID':
    case 'COMPLETED':
      return 'border border-emerald-200 bg-emerald-100 text-emerald-700';
    case 'PARTIALLY_PAID':
    case 'OPEN':
      return 'border border-amber-200 bg-amber-100 text-amber-700';
    case 'OVERDUE':
    case 'FAILED':
      return 'border border-rose-200 bg-rose-100 text-rose-700';
    default:
      return 'border border-slate-200 bg-slate-100 text-slate-700';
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

export const AdminBillingInvoicesPage: React.FC = () => {
  const now = new Date();
  const defaultMonthDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [targetMonth, setTargetMonth] = useState<number>(defaultMonthDate.getUTCMonth() + 1);
  const [targetYear, setTargetYear] = useState<number>(defaultMonthDate.getUTCFullYear());
  const [generationMode, setGenerationMode] = useState<'MANUAL' | 'FORCE_REGENERATION'>('MANUAL');
  const [generationRuns, setGenerationRuns] = useState<InvoiceGenerationRun[]>([]);
  const [vendors, setVendors] = useState<AdminVendorPaymentRow[]>([]);
  const [invoices, setInvoices] = useState<RentInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadPage = async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setRefreshing(true);
    else setLoading(true);

    try {
      const [runsRes, vendorsRes, invoicesRes] = await Promise.all([
        ApiService.payments.listInvoiceGenerationRuns(),
        ApiService.payments.getVendorsWithPayments({ page: 1, limit: 100 }),
        ApiService.payments.listAdminInvoices(),
      ]);

      const nextVendors = vendorsRes.data.data.rows || [];
      setGenerationRuns(runsRes.data.data || []);
      setVendors(nextVendors);
      setInvoices(invoicesRes.data.data || []);
      setSelectedVendorId((previous) => previous || nextVendors[0]?.vendorId || '');
      setError(null);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load admin invoices.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadPage();
  }, []);

  const selectedVendorInvoices = useMemo(
    () => invoices.filter((invoice) => !selectedVendorId || invoice.vendorId === selectedVendorId),
    [invoices, selectedVendorId],
  );

  const handleGenerateInvoices = async () => {
    setError(null);
    setMessage(null);

    if (!Number.isInteger(targetMonth) || targetMonth < 1 || targetMonth > 12) {
      setError('Please select a valid billing month.');
      return;
    }
    if (!Number.isInteger(targetYear) || targetYear < 2024 || targetYear > 2100) {
      setError('Please enter a valid billing year between 2024 and 2100.');
      return;
    }

    try {
      setGenerating(true);
      const response = await ApiService.payments.createInvoiceGenerationRun({
        targetMonth,
        targetYear,
        scopeType: 'ALL',
        mode: generationMode,
        reason: `Manual admin invoice generation for ${targetYear}-${String(targetMonth).padStart(2, '0')} from billing overview`,
      });
      setMessage(`Invoice generation run started successfully: ${response.data.data.id}`);
      await loadPage(true);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to start invoice generation.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadInvoice = async (invoice: RentInvoice) => {
    try {
      setDownloadingInvoiceId(invoice.id);
      const response = await ApiService.payments.downloadAdminInvoicePdf(invoice.id);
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

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">Loading billing invoices...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Billing Invoices</h2>
        <p className="mt-2 max-w-3xl text-slate-600">
          Manage live invoice generation runs, inspect vendor invoice records, and download invoice PDFs from the real backend.
        </p>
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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <PlayCircle size={18} className="text-indigo-600" />
            <h3 className="text-lg font-semibold text-slate-900">Invoice Generation</h3>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Billing Month</div>
              <select
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                value={targetMonth}
                onChange={(e) => setTargetMonth(Number(e.target.value))}
              >
                {Array.from({ length: 12 }, (_, index) => {
                  const monthValue = index + 1;
                  const monthLabel = new Date(Date.UTC(2026, index, 1)).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
                  return (
                    <option key={monthValue} value={monthValue}>
                      {monthLabel}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Billing Year</div>
              <input
                type="number"
                min={2024}
                max={2100}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                value={targetYear}
                onChange={(e) => setTargetYear(Number(e.target.value))}
              />
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Generation Mode</div>
              <select
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                value={generationMode}
                onChange={(e) => setGenerationMode(e.target.value as 'MANUAL' | 'FORCE_REGENERATION')}
              >
                <option value="MANUAL">MANUAL</option>
                <option value="FORCE_REGENERATION">FORCE_REGENERATION</option>
              </select>
              <div className="mt-2 text-xs text-slate-500">
                Scope: All vendors. Default target is next calendar month, but you can generate backdated months.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleGenerateInvoices()}
            disabled={generating}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            <CalendarDays size={16} />
            {generating ? 'Starting Run...' : 'Generate Invoices'}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-sky-600" />
              <h3 className="text-lg font-semibold text-slate-900">Generation History</h3>
            </div>
            <button
              type="button"
              onClick={() => void loadPage(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <RefreshCcw size={16} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {generationRuns.map((run) => (
              <div key={run.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">{run.triggerType}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass(run.status)}`}>
                    {run.status}
                  </span>
                </div>
                <div className="mt-1 text-sm text-slate-500">
                  {run.runYear}-{String(run.runMonth).padStart(2, '0')} - {run.summaryJson?.created || 0} created - {run.summaryJson?.failed || 0} failed
                </div>
              </div>
            ))}
            {!generationRuns.length && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                No invoice generation runs found yet.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Vendor Invoice Inspection</h3>
            <p className="mt-1 text-sm text-slate-500">Inspect live invoice records by vendor and download official invoice PDFs.</p>
          </div>
          <select
            value={selectedVendorId}
            onChange={(e) => setSelectedVendorId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
          >
            {vendors.map((vendor) => (
              <option key={vendor.vendorId} value={vendor.vendorId}>
                {vendor.vendorName} - {vendor.marketName}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 space-y-4">
          {selectedVendorInvoices.map((invoice) => (
            <div key={invoice.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">{invoice.invoiceNumber}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass(invoice.status)}`}>
                      {invoice.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-slate-500">
                    Due {new Date(invoice.dueDate).toLocaleDateString()} - Billing month {invoice.billingYear}-{String(invoice.billingMonth).padStart(2, '0')}
                  </div>
                </div>
                <div className="text-left lg:text-right">
                  <div className="font-semibold text-slate-900">{formatCurrencyAmount(invoice.outstandingAmount)} UGX due</div>
                  <div className="mt-1 text-sm text-slate-500">
                    {formatCurrencyAmount(invoice.paidAmount)} / {formatCurrencyAmount(invoice.totalAmount)} UGX paid
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleDownloadInvoice(invoice)}
                  disabled={downloadingInvoiceId === invoice.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download size={16} />
                  {downloadingInvoiceId === invoice.id ? 'Downloading...' : 'Download PDF'}
                </button>
              </div>
            </div>
          ))}
          {!selectedVendorInvoices.length && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              No invoices found for the selected vendor.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
