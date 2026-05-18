import React, { useState } from "react";
import { Shield, Plus, Search } from "lucide-react";
import { Button } from "./ui/button";
import { GateStaffModal } from "./market/GateStaffModal";
import { GateStaff, GateStaffStatus } from "@/types/market/dto";
import { Option } from "@/types/ui";
import { useMarketSelection } from "@/contexts/market-selection";
import { GateStaffListFilter } from "@/types/market/request";
import { MarketQuery } from "@/gateway/market/market.query";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { DataGrid } from "./ui/DataGrid";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { titleCase } from "@/lib/utils";
import { GateStaffActionsDropdown } from "./market/GateStaffActionsDropdown";

export const GateStaffManagement: React.FC = () => {
  const STATUS_OPTIONS: Option<(typeof GateStaffStatus)[number]>[] =
    GateStaffStatus.map((status) => ({
      value: status,
      label: titleCase(status),
    }));

  const { selected: selectedMarket } = useMarketSelection();

  const [gateStaffModalOpen, setGateStaffModalOpen] = useState(false);
  const [filters, setFilters] = useState<GateStaffListFilter>({
    page: 1,
    limit: 12,
    search: "",
    status: "",
  });
  const { data, isLoading } = useQuery(
    MarketQuery.gateStaffList({
      ...filters,
      marketId: selectedMarket,
    }),
  );
  const { data: stats } = useQuery(MarketQuery.getStaffStats());

  const onFilterChange = (key: keyof GateStaffListFilter, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === "page" ? value : 1,
    }));
  };

  const columns: ColumnDef<GateStaff>[] = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "marketName",
      header: "Market",
    },
    {
      accessorKey: "status",
      header: "Status",
    },
    {
      id: "action",
      cell: ({ row }) => {
        const gateStaff = row.original;

        return <GateStaffActionsDropdown gateStaff={gateStaff} />;
      },
    },
  ];

  return (
    <div>
      <div className="flex items-center gap-4 mb-5 flex-wrap">
        <StatCard
          title="Total assigned"
          value={stats?.totalAssigned || 0}
          subtitle={`Across ${stats?.totalMarkets || 0} markets`}
        />
        <StatCard
          title="Active now"
          value={stats?.activeCount || 0}
          subtitle={`${stats?.suspendedCount || 0} suspended`}
        />
        <StatCard
          title="Unassigned markets"
          value={stats?.unassignedMarkets || 0}
          subtitle="Need a counter"
        />
      </div>
      <GateStaffModal
        open={gateStaffModalOpen}
        onOpenChange={setGateStaffModalOpen}
      />
      <DataGrid
        data={data?.data || []}
        columns={columns}
        isLoading={isLoading}
        pagination={data?.pagination}
        onLimitChange={(limit) => onFilterChange("limit", limit)}
        onPageChange={(page) => onFilterChange("page", page)}
      >
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="text-blue-600" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  Gate Staffs
                </h3>
                <p className="text-xs text-slate-500">
                  Total: {data?.pagination.total} staffs
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={() => setGateStaffModalOpen(true)}>
                <Plus /> Create
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <InputGroup className="flex-1 md:flex-2 bg-card">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Search gate staffs..."
                value={filters.search}
                onChange={(e) => onFilterChange("search", e.target.value)}
              />
            </InputGroup>

            <Select
              value={filters.status}
              items={STATUS_OPTIONS}
              onValueChange={(value) => onFilterChange("status", value)}
            >
              <SelectTrigger className="w-full flex-1 bg-card">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DataGrid>
    </div>
  );
};

type StatCardProps = {
  title: string;
  value: number;
  subtitle: string;
};
function StatCard({ title, value, subtitle }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 p-6 min-w-60 grow">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
        <h2 className="text-sm font-semibold text-slate-600 tracking-wide">
          {title}
        </h2>
      </div>

      <div className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">
        {value}
      </div>

      <p className="text-sm font-medium text-slate-500">{subtitle}</p>
    </div>
  );
}
