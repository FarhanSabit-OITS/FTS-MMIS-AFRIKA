import { createContext, ReactNode, useContext, useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, LayoutGrid, List } from "lucide-react";
import { Pagination } from "../../types/base";

type View = "table" | "card";

interface DataGridProps<TData = any, TValue = any> {
  data: TData[];
  columns: ColumnDef<TData, TValue>[];
  isLoading?: boolean;
  pagination?: Pagination;
  perPageOptions?: number[];
  defaultView?: View;
  renderCard?: (item: TData) => ReactNode;
  children?: ReactNode;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

interface DataGridContextValue extends DataGridProps {
  view: View;
  setView: (view: View) => void;
}

const DataGridContext = createContext<DataGridContextValue | null>(null);

export function useDataGrid() {
  const context = useContext(DataGridContext);
  if (!context) {
    throw new Error(
      "DataGrid compound components must be used within a <DataGrid> provider",
    );
  }
  return context as DataGridContextValue;
}

export function DataGrid<TData, TValue>({
  data,
  columns,
  pagination,
  perPageOptions = [12, 24, 48],
  isLoading,
  children,
  renderCard,
  defaultView = "table",
  onPageChange,
  onLimitChange,
}: DataGridProps<TData, TValue>) {
  const [view, setView] = useState<View>(defaultView);

  return (
    <DataGridContext.Provider
      value={{
        data,
        columns,
        pagination,
        perPageOptions,
        isLoading,
        children,
        renderCard,
        onPageChange,
        onLimitChange,
        view,
        setView,
      }}
    >
      <DataGridContent />
    </DataGridContext.Provider>
  );
}

function DataGridContent() {
  const {
    data,
    columns,
    pagination,
    perPageOptions,
    children,
    isLoading,
    renderCard,
    onPageChange,
    onLimitChange,
    view,
  } = useDataGrid();

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-200 bg-slate-50">
        {children}
      </div>

      <div className="space-y-4 w-full">
        {/* --- CONTENT AREA --- */}
        {isLoading ? (
          <div className="py-10 text-center text-gray-500 animate-pulse">
            Loading data...
          </div>
        ) : data.length === 0 ? (
          <div className="py-10 text-center text-gray-500">
            No results found.
          </div>
        ) : (
          <>
            {/* TABLE VIEW */}
            {view === "table" && (
              <div className="overflow-x-auto bg-white">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white text-slate-500 font-medium border-b border-slate-100">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th key={header.id} className="px-6 py-3 font-bold">
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {table.getRowModel().rows.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id} className="px-6 py-4">
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* CARD VIEW */}
            {view === "card" && renderCard && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
                {data.map((item, index) => (
                  <div key={index} className="h-full">
                    {renderCard(item)}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {pagination && data.length > 0 && (
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total} entry
          </div>
          <div className="flex items-center gap-2">
            {/* Page size selector */}
            {perPageOptions?.length && (
              <select
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                value={pagination.limit || 10}
                onChange={(e) => onLimitChange?.(parseInt(e.target.value))}
              >
                {perPageOptions.map((limit) => (
                  <option key={limit} value={limit}>
                    {limit} per page
                  </option>
                ))}
              </select>
            )}

            {/* Page navigation */}
            <div className="flex gap-1">
              <button
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!pagination.hasPreviousPage}
                onClick={() => onPageChange?.(pagination.page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <div className="px-4 py-1.5 border border-slate-300 rounded-lg text-sm bg-white">
                Page {pagination.page} of {pagination.totalPages}
              </div>
              <button
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!pagination.hasNextPage}
                onClick={() => onPageChange?.(pagination.page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DataGridViewToggle() {
  const { view, setView, renderCard } = useDataGrid();

  if (!renderCard) return null;

  return (
    <div className="flex border rounded-md overflow-hidden bg-white shrink-0 shadow-sm">
      <button
        onClick={() => setView("table")}
        className={`p-2 transition-colors ${view === "table" ? "bg-gray-100 text-black" : "text-gray-400 hover:text-gray-600"}`}
        title="Table View"
      >
        <List size={18} />
      </button>
      <button
        onClick={() => setView("card")}
        className={`p-2 transition-colors ${view === "card" ? "bg-gray-100 text-black" : "text-gray-400 hover:text-gray-600"}`}
        title="Card View"
      >
        <LayoutGrid size={18} />
      </button>
    </div>
  );
}
