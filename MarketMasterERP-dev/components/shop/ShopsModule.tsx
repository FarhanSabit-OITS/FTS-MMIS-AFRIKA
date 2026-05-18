import { useState } from "react";
import { Plus, Search, ShoppingBag } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { ShopListFilter } from "../../types/shop/request";
import { ShopCard } from "./ShopCard";
import { Shop } from "../../types/shop/dto";
import { ShopDetailsCard } from "./ShopDetails";
import { ShopQuery } from "@/gateway/shop/shop.query";
import { ColumnDef } from "@tanstack/react-table";
import { DataGrid, DataGridViewToggle } from "../ui/DataGrid";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { Select, SelectTrigger, SelectValue, SelectItem } from "../ui/select";
import { SelectContent } from "../ui/select";
import { ShopActionsDropdown } from "./ShopActionsDropdown";
import { useQueryState } from "nuqs";
import { useMarketSelection } from "@/contexts/market-selection";
import { Button } from "../ui/button";
import { ShopModal } from "./ShopModal";

type Props = {
  /**
   * This component will take some implicit decisions based on whether this prop is passed or not.
   * If it is present it will not show the market filter, as it would assume that the component is being rendered in a context where the market is predefined (e.g., MarketDetails page).
   * Also for the time being it will disable the action menu, until we have a proper routing solution.
   */
  marketId?: string;
};
export function ShopsModule({ marketId = "" }: Props) {
  const STATUS_OPTIONS = [
    { value: "", label: "All Status" },
    { value: "ACTIVE", label: "Active" },
    { value: "INACTIVE", label: "Inactive" },
    { value: "VACANT", label: "Vacant" },
    { value: "OCCUPIED", label: "Occupied" },
  ];
  const OCCUPATION_OPTIONS = [
    { value: "", label: "All Occupation" },
    { value: "OCCUPIED", label: "Occupied" },
    { value: "VACANT", label: "Vacant" },
    { value: "RESERVED", label: "Reserved" },
  ];
  const SHOP_TYPE_OPTIONS = [
    { value: "", label: "All Shop Type" },
    { value: "FOOD", label: "Food" },
    { value: "RETAIL", label: "Retail" },
    { value: "SERVICE", label: "Service" },
    { value: "GENERAL", label: "General" },
    { value: "CLOTHING", label: "Clothing" },
  ];

  const [activeShopId, setActiveShopId] = useQueryState("shopId");
  const { selected: selectedMarket } = useMarketSelection();

  const [isShopModalOpen, setIsShopModalOpen] = useState(false);
  const [filters, setFilters] = useState<ShopListFilter>({
    page: 1,
    limit: 12,
    search: "",
    status: "",
    occupationStatus: "",
    shopType: "",
  });
  const { data, isLoading } = useQuery(
    ShopQuery.list({
      ...filters,
      marketId: marketId ? marketId : selectedMarket,
    }),
  );

  const onFilterChange = (key: keyof ShopListFilter, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === "page" ? value : 1,
    }));
  };

  const columns: ColumnDef<Shop>[] = [
    {
      accessorKey: "shopNumber",
      header: "Number",
    },
    {
      accessorKey: "shopName",
      header: "Name",
    },
    {
      accessorKey: "monthlyRent",
      header: "Rent",
    },
    {
      accessorKey: "status",
      header: "Status",
    },
    {
      accessorKey: "occupationStatus",
      header: "Occupation Status",
    },
    {
      id: "action",
      cell: ({ row }) => {
        const shop = row.original;

        return !marketId && <ShopActionsDropdown shop={shop} />;
      },
    },
  ];

  if (activeShopId) {
    return (
      <ShopDetailsCard
        shopId={activeShopId}
        onClose={() => setActiveShopId(null)}
      />
    );
  }

  return (
    <div>
      <ShopModal open={isShopModalOpen} onOpenChange={setIsShopModalOpen} />
      <DataGrid
        data={data?.data || []}
        columns={columns}
        isLoading={isLoading}
        pagination={data?.pagination}
        onLimitChange={(limit) => onFilterChange("limit", limit)}
        onPageChange={(page) => onFilterChange("page", page)}
        renderCard={(shop) => (
          <ShopCard
            shop={shop}
            renderActions={(shop) =>
              !marketId && <ShopActionsDropdown shop={shop} />
            }
          />
        )}
      >
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ShoppingBag className="text-blue-600" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">
                  Shop Directory
                </h3>
                <p className="text-xs text-slate-500">
                  Total: {data?.pagination.total} shops
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <DataGridViewToggle />
              <Button onClick={() => setIsShopModalOpen(true)}>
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
                placeholder="Search shops..."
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

            <Select
              value={filters.occupationStatus}
              items={OCCUPATION_OPTIONS}
              onValueChange={(value) =>
                onFilterChange("occupationStatus", value)
              }
            >
              <SelectTrigger className="w-full flex-1 bg-card">
                <SelectValue placeholder="Filter by occupation" />
              </SelectTrigger>
              <SelectContent>
                {OCCUPATION_OPTIONS.map((occupation) => (
                  <SelectItem key={occupation.value} value={occupation.value}>
                    {occupation.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.shopType}
              items={SHOP_TYPE_OPTIONS}
              onValueChange={(value) => onFilterChange("shopType", value)}
            >
              <SelectTrigger className="w-full flex-1 bg-card">
                <SelectValue placeholder="Filter by shop type" />
              </SelectTrigger>
              <SelectContent>
                {SHOP_TYPE_OPTIONS.map((shopType) => (
                  <SelectItem key={shopType.value} value={shopType.value}>
                    {shopType.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DataGrid>
    </div>
  );
}
