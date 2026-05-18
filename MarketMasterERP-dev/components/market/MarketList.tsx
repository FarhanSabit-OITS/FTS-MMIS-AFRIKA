import React, { useState } from "react";
import { CITIES } from "../../constants";
import {
  MapPin,
  Building2,
  Calendar,
  LayoutGrid,
  Plus,
  Ellipsis,
  SquarePen,
  Trash,
  Info,
} from "lucide-react";
import { useMarketList } from "../../gateway/market/useMarket";
import {
  MARKET_TYPES,
  OWNERSHIP_TYPES,
  getCityName,
} from "../../common/marketRegistry";
import { DataGrid, DataGridViewToggle } from "../ui/DataGrid";
import { MarketListFilter } from "../../types/market/request";
import { ColumnDef } from "@tanstack/react-table";
import { Market } from "../../types/market/dto";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { MarketModal } from "./MarketModal";
import { useQueryState } from "nuqs";
import { MarketDetails } from "./MarketDetails";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MarketMutation } from "@/gateway/market/market.mutation";
import { Spinner } from "../ui/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { MarketQuery } from "@/gateway/market/market.query";

export const MarketList: React.FC = () => {
  const [activeMarketId, setActiveMarketId] = useQueryState("marketId");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [ownershipFilter, setOwnershipFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [marketModalOpen, setMarketModalOpen] = useState(false);
  const [filter, setFilter] = useState<MarketListFilter>({
    limit: 10,
    page: 1,
  });

  const { data, isPending: isLoading, isError } = useMarketList();

  const markets = data?.data || [];

  const onFilterChange = (filterKey: keyof MarketListFilter, value: string) => {
    setFilter({ ...filter, [filterKey]: value });
  };

  const columns: ColumnDef<Market>[] = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "marketType",
      header: "Type",
    },
    {
      accessorKey: "status",
      header: "Status",
    },
    {
      accessorKey: "address",
      header: "Address",
    },
    {
      accessorKey: "totalShops",
      header: "Shops",
    },
    {
      id: "action",
      cell: ({ row }) => {
        const market = row.original;

        return <MarketActionsDropdown market={market} />;
      },
    },
  ];

  if (activeMarketId)
    return (
      <MarketDetails
        marketId={activeMarketId}
        onBack={() => setActiveMarketId(null)}
      />
    );

  return (
    <div>
      <MarketModal open={marketModalOpen} onOpenChange={setMarketModalOpen} />
      <DataGrid
        data={markets}
        pagination={data?.pagination}
        columns={columns}
        isLoading={isLoading}
        onLimitChange={(limit) => onFilterChange("limit", limit.toString())}
        onPageChange={(page) => onFilterChange("page", page.toString())}
        renderCard={(market) => <MarketCard market={market} />}
      >
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2 className="text-blue-600" size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">
                Market Registry {activeMarketId}
              </h3>
              <p className="text-xs text-slate-500">
                Total: {data?.pagination.total} markets
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <DataGridViewToggle />
            <Button onClick={() => setMarketModalOpen(true)}>
              <Plus size={18} /> Create Market
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">
              Market Type
            </label>
            <select
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              {MARKET_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === "ALL" ? "All Types" : type}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">
              Ownership Model
            </label>
            <select
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value)}
            >
              {OWNERSHIP_TYPES.map((ownership) => (
                <option key={ownership} value={ownership}>
                  {ownership === "ALL" ? "All Ownership" : ownership}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase">
              Establishment Date Range
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange({ ...dateRange, start: e.target.value })
                }
              />
              <input
                type="date"
                className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 outline-none"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange({ ...dateRange, end: e.target.value })
                }
              />
            </div>
          </div>
        </div>
      </DataGrid>
    </div>
  );
};

function MarketActionsDropdown({ market }: { market: Market }) {
  const queryClient = useQueryClient();
  const [_, setActiveMarketId] = useQueryState("marketId");
  const [marketModalOpen, setMarketModalOpen] = useState(false);
  const [deleteMarketOpen, setDeleteMarketOpen] = useState(false);
  const { mutate: deleteMarket, isPending } = useMutation({
    ...MarketMutation.delete,
    onSuccess: () => {
      setDeleteMarketOpen(false);
      queryClient.invalidateQueries(MarketQuery.all);
    },
  });

  return (
    <>
      <MarketModal
        open={marketModalOpen}
        onOpenChange={setMarketModalOpen}
        initialValues={market}
      />
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button size="icon" variant="ghost" aria-label="More Actions">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setActiveMarketId(market.id)}>
            <Info /> Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setMarketModalOpen(true)}>
            <SquarePen /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive"
            onClick={() => setDeleteMarketOpen(true)}
          >
            {isPending ? <Spinner /> : <Trash />} Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteMarketOpen} onOpenChange={setDeleteMarketOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete {market.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete the market and all associated shops and vendors
              as well. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteMarket(market.id)}
              loading={isPending}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function MarketCard({ market }: { market: Market }) {
  return (
    <div
      key={market.id}
      className="bg-white rounded-xl border p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
          <Building2 size={24} />
        </div>

        <MarketActionsDropdown market={market} />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-1">{market.name}</h3>
      <div className="space-y-2 mt-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin size={16} className="text-slate-400" />
          {getCityName(market.cityId, CITIES)}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <LayoutGrid size={16} className="text-slate-400" />
          {market.status}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Calendar size={16} className="text-slate-400" />
          {market.establishmentDate
            ? new Date(market.establishmentDate).toLocaleDateString()
            : "Unknown"}
        </div>
        <span className="bg-slate-50 border px-2 py-0.5 rounded text-[10px] font-black uppercase text-slate-500">
          {market.marketType}
        </span>
      </div>
    </div>
  );
}
