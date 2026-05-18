import React, { useState } from "react";
import {
  Search,
  Loader2,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  UserPlus,
  Trash2,
  RefreshCw,
  Eye,
  MoreHorizontal,
  X,
} from "lucide-react";
import { AddVendorModal } from "./AddVendorModal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { VendorListFilter } from "../types/vendor/request";
import { VendorQuery } from "../gateway/vendor/vendor.query";
import { Vendor } from "../types/vendor/dto";
import { VendorMutation } from "../gateway/vendor/vendor.mutation";
import { ColumnDef } from "@tanstack/react-table";
import { DataGrid, DataGridViewToggle } from "./ui/DataGrid";
import { useMarketSelection } from "@/contexts/market-selection";
import { KycStatus } from "@/types/user/dto";

interface VendorTableProps {
  canDelete?: boolean;
}

export const VendorTable: React.FC<VendorTableProps> = ({
  canDelete = false,
}) => {
  const queryClient = useQueryClient();
  const { selected: selectedMarket } = useMarketSelection();

  const [filters, setFilters] = useState<VendorListFilter>({
    page: 1,
    limit: 10,
    sortBy: "vendorCode",
    order: "desc",
  });
  const { data, isPending: loading } = useQuery(
    VendorQuery.list({ ...filters, marketId: selectedMarket }),
  );

  const { mutate: deleteVendor } = useMutation({
    ...VendorMutation.delete,
    onMutate: (id) => setDeletingId(id),
    onSuccess: refreshTable,
    onError: () => {
      alert("Failed to delete vendor.");
    },
    onSettled: () => setDeletingId(null),
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const columns: ColumnDef<Vendor>[] = [
    {
      id: "vendorCode",
      header: "Vendor Code",
      cell: ({ row }) => {
        const vendor = row.original;

        return (
          <span className="font-mono text-xs font-bold text-blue-600">
            {vendor.vendorCode}
          </span>
        );
      },
    },
    {
      id: "businessName",
      header: "Business Name",
      cell: ({ row }) => {
        const vendor = row.original;

        return (
          <>
            <div className="font-bold text-slate-900">
              {vendor.businessName}
            </div>
            {vendor.businessType && (
              <div className="text-xs text-slate-500">
                {vendor.businessType}
              </div>
            )}
          </>
        );
      },
    },
    {
      id: "email",
      header: "Email",
      cell: ({ row }) => {
        const vendor = row.original;

        return (
          <span className="text-xs text-slate-500">
            {vendor.stakeholder.user.email}
          </span>
        );
      },
    },
    {
      id: "status",
      header: "KYC Status",
      cell: ({ row }) => {
        const vendor = row.original;
        const status = vendor.stakeholder.kycStatus;

        return <KycStatusBadge status={status} />;
      },
    },
    {
      id: "market",
      header: "Primary Market",
      cell: ({ row }) => {
        const vendor = row.original;

        return (
          <>
            {vendor.primaryMarket ? (
              <div>
                <div className="font-medium text-slate-900">
                  {vendor.primaryMarket.name}
                </div>
                <div className="text-xs text-slate-500">
                  {vendor.primaryMarket.uniqueCode}
                </div>
              </div>
            ) : (
              <span className="text-slate-400 italic">No market</span>
            )}
          </>
        );
      },
    },
    {
      id: "stalls",
      header: "Stalls",
      cell: ({ row }) => {
        const vendor = row.original;

        return (
          <>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">
                {vendor.stats.activeStalls}
              </span>
              <span className="text-xs text-slate-500">
                / {vendor.stats.totalStalls}
              </span>
            </div>
          </>
        );
      },
    },
    {
      id: "vat",
      header: "VAT",
      cell: ({ row }) => {
        const vendor = row.original;
        return (
          <div className="flex flex-col">
            <span
              className={`text-xs font-bold ${vendor.vatRegistered ? "text-green-600" : "text-slate-400"}`}
            >
              {vendor.vatRegistered ? "YES" : "NO"}
            </span>
            {vendor.vatRegistered && vendor.vatNumber && (
              <span className="text-[10px] text-slate-500 font-mono">
                {vendor.vatNumber}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const vendor = row.original;

        return (
          <div className="flex justify-end gap-2">
            <button
              onClick={() => handleViewDetails(vendor)}
              className="p-1.5 hover:bg-blue-50 rounded transition-colors text-slate-400 hover:text-blue-600"
              title="View Details"
            >
              <Eye size={16} />
            </button>
            {canDelete && (
              <button
                disabled={deletingId === vendor.id}
                onClick={() => handleDelete(vendor.id, vendor.businessName)}
                className="p-1.5 hover:bg-red-50 rounded transition-colors text-slate-400 hover:text-red-600 disabled:opacity-50"
                title="Delete Vendor"
              >
                {deletingId === vendor.id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>
            )}
            <button
              onClick={() => alert("More actions for " + vendor.businessName)}
              className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-500"
            >
              <MoreHorizontal size={16} />
            </button>
          </div>
        );
      },
    },
  ];

  const handleViewDetails = (vendor: Vendor) => {
    setSelectedVendor(vendor);
    setIsDetailsOpen(true);
  };

  const onFilterChange = (key: keyof VendorListFilter, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === "page" ? value : 1,
    }));
  };

  function refreshTable() {
    queryClient.invalidateQueries(VendorQuery.list(filters));
  }

  const handleDelete = async (id: string, businessName: string) => {
    if (
      window.confirm(
        `Are you sure you want to permanently delete vendor "${businessName}"? This removes the vendor account and vendor-owned records from the database.`,
      )
    ) {
      // setDeletingId(id);
      deleteVendor(id);
    }
  };

  return (
    <>
      <DataGrid
        data={data?.data || []}
        columns={columns}
        isLoading={loading}
        pagination={data?.pagination}
        onLimitChange={(limit) => onFilterChange("limit", limit)}
        onPageChange={(page) => onFilterChange("page", page)}
        renderCard={(vendor) => (
          <VendorCard
            vendor={vendor}
            onClick={() => handleViewDetails(vendor)}
          />
        )}
      >
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="text-blue-600" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  Vendor Management
                </h3>
                <p className="text-xs text-slate-500">
                  Total: {data?.pagination.total} vendors
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <DataGridViewToggle />
              <button
                onClick={refreshTable}
                className="p-2 text-slate-500 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200 bg-white"
                title="Refresh"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-all shadow-lg shadow-blue-200"
              >
                <UserPlus size={18} /> Add Vendor
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Search */}
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search vendor code, name, email..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                value={filters.search || ""}
                onChange={(e) => onFilterChange("search", e.target.value)}
              />
            </div>

            {/* KYC Status Filter */}
            <select
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.kycStatus || ""}
              onChange={(e) =>
                onFilterChange("kycStatus", e.target.value || undefined)
              }
            >
              <option value="">All KYC Status</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="REJECTED">Rejected</option>
              <option value="NOT_SUBMITTED">Not Submitted</option>
              <option value="EXPIRED">Expired</option>
            </select>

            {/* VAT Filter */}
            <select
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
              value={
                filters.vatRegistered === undefined
                  ? ""
                  : filters.vatRegistered.toString()
              }
              onChange={(e) =>
                onFilterChange(
                  "vatRegistered",
                  e.target.value === "" ? undefined : e.target.value === "true",
                )
              }
            >
              <option value="">All VAT Status</option>
              <option value="true">VAT Registered</option>
              <option value="false">Not Registered</option>
            </select>
          </div>
        </div>
      </DataGrid>

      <AddVendorModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={refreshTable}
      />

      {/* Vendor Details Modal */}
      {isDetailsOpen && selectedVendor && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {selectedVendor.businessName}
                </h3>
                <p className="text-sm text-slate-500">
                  Vendor Code: {selectedVendor.vendorCode}
                </p>
              </div>
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[70vh] overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                    Owner Information
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <Users size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">
                          {(selectedVendor.stakeholder.user.profile
                            ?.firstName || "") +
                            " " +
                            (selectedVendor.stakeholder.user.profile
                              ?.lastName || "")}
                        </div>
                        <div className="text-xs text-slate-500">
                          {selectedVendor.stakeholder.user.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Clock size={16} />
                      <span>
                        Joined:{" "}
                        {new Date(
                          selectedVendor.createdAt,
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                    Business Details
                  </h4>
                  <div className="bg-slate-50 rounded-xl p-4 space-y-3 border border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Type</span>
                      <span className="font-medium">
                        {selectedVendor.businessType || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">VAT Registered</span>
                      <span
                        className={`font-bold ${selectedVendor.vatRegistered ? "text-green-600" : "text-slate-500"}`}
                      >
                        {selectedVendor.vatRegistered ? "YES" : "NO"}
                      </span>
                    </div>
                    {selectedVendor.vatNumber && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">VAT Number</span>
                        <span className="font-mono">
                          {selectedVendor.vatNumber}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                    Location & Capacity
                  </h4>
                  <div className="bg-slate-50 rounded-xl p-4 space-y-3 border border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Primary Market</span>
                      <span className="font-medium text-right">
                        {selectedVendor.primaryMarket?.name || "No Market"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Active Stalls</span>
                      <span className="font-bold text-blue-600">
                        {selectedVendor.stats.activeStalls} /{" "}
                        {selectedVendor.stats.totalStalls}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                    Status
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <KycStatusBadge
                      status={selectedVendor.stakeholder.kycStatus}
                    />
                    <span
                      className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${selectedVendor.stakeholder.user.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                      Account: {selectedVendor.stakeholder.user.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="px-6 py-2 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

function KycStatusBadge({ status }: { status: KycStatus }) {
  const styles = {
    VERIFIED: "bg-green-100 text-green-700",
    PENDING: "bg-amber-100 text-amber-700",
    UNDER_REVIEW: "bg-blue-100 text-blue-700",
    REJECTED: "bg-red-100 text-red-700",
    NOT_SUBMITTED: "bg-slate-100 text-slate-600",
    EXPIRED: "bg-orange-100 text-orange-700",
  };

  const icons = {
    VERIFIED: <CheckCircle size={12} />,
    PENDING: <Clock size={12} />,
    UNDER_REVIEW: <AlertTriangle size={12} />,
    REJECTED: <XCircle size={12} />,
    NOT_SUBMITTED: <Clock size={12} />,
    EXPIRED: <XCircle size={12} />,
  };

  return (
    <span
      className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-fit ${styles[status]}`}
    >
      {icons[status]}
      {status.replace("_", " ")}
    </span>
  );
}

function VendorCard({
  vendor,
  onClick,
}: {
  vendor: Vendor;
  onClick?: () => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-200">
      <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
        <div>
          <h3 className="text-xl font-bold text-slate-900 line-clamp-1">
            {vendor.businessName}
          </h3>
          <p className="text-sm text-slate-500">
            Vendor Code: {vendor.vendorCode}
          </p>
        </div>

        <button
          onClick={onClick}
          className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
        >
          <Eye size={20} />
        </button>
      </div>
      <div className="p-6 grid grid-cols-1 gap-8 max-h-[70vh] overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
              Owner Information
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 shrink-0 flex items-center justify-center text-blue-600">
                  <Users size={20} />
                </div>
                <div className="overflow-hidden">
                  <div className="font-bold text-slate-900 line-clamp-1">
                    {(vendor.stakeholder.user.profile?.firstName || "") +
                      " " +
                      (vendor.stakeholder.user.profile?.lastName || "")}
                  </div>
                  <div className="text-xs text-slate-500 overflow-hidden text-ellipsis">
                    {vendor.stakeholder.user.email}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
              Business Details
            </h4>
            <div className="bg-slate-50 rounded-xl p-4 space-y-3 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Type</span>
                <span className="font-medium">
                  {vendor.businessType || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">VAT Registered</span>
                <span
                  className={`font-bold ${vendor.vatRegistered ? "text-green-600" : "text-slate-500"}`}
                >
                  {vendor.vatRegistered ? "YES" : "NO"}
                </span>
              </div>
              {vendor.vatNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500">VAT Number</span>
                  <span className="font-mono">{vendor.vatNumber}</span>
                </div>
              )}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
              Status
            </h4>
            <div className="flex flex-wrap gap-2">
              <KycStatusBadge status={vendor.stakeholder.kycStatus} />
              <span
                className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${vendor.stakeholder.user.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
              >
                Account: {vendor.stakeholder.user.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
