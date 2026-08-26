"use client";

import { Loader2, RefreshCw, Search } from "lucide-react";

/**
 * Shared operational table for record lists.
 * Pages provide their records and column renderers; this component owns the
 * consistent search, loading, empty, and table layout states.
 */
export default function DataTable({
  columns,
  data,
  getRowId,
  gridClassName,
  isLoading = false,
  error = "",
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search records...",
  onRefresh,
  isRefreshing = false,
  emptyState,
  recordLabel = "records",
  totalRecords = data.length,
  skeletonRows = 4,
}) {
  const showToolbar = onSearchChange || onRefresh;

  return (
    <>
      {showToolbar && (
        <section className="flex flex-col gap-3 border-b border-[#D8D5CC] py-4 sm:flex-row sm:items-center sm:justify-between">
          {onSearchChange ? (
            <div className="relative w-full sm:max-w-[340px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F8C83]" />
              <input
                type="search"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-9 w-full rounded-[6px] border border-[#D8D5CC] bg-[#FAF9F5] pl-9 pr-3 text-[12px] text-[#171717] outline-none transition placeholder:text-[#9A9890] hover:border-[#A9A69D] focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/10"
              />
            </div>
          ) : (
            <div />
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="flex h-9 items-center gap-2 self-end rounded-[6px] border border-[#D8D5CC] bg-[#FAF9F5] px-3 text-[11px] font-medium text-[#171717] transition hover:border-[#A9A69D] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              {isRefreshing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Refresh
            </button>
          )}
        </section>
      )}

      <section className="mt-5 overflow-hidden border border-[#D8D5CC] bg-[#FAF9F5]">
        <div
          className={`hidden border-b border-[#D8D5CC] bg-[#F3F0E8] px-5 py-3 lg:grid ${gridClassName}`}
        >
          {columns.map((column) => (
            <div
              key={column.key}
              className={`font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64] ${column.headerClassName || ""}`}
            >
              {column.label}
            </div>
          ))}
        </div>

        {isLoading && (
          <div className="divide-y divide-[#D8D5CC]">
            {Array.from({ length: skeletonRows }, (_, index) => (
              <div
                key={index}
                className={`grid animate-pulse gap-4 px-5 py-5 ${gridClassName}`}
              >
                {columns.map((column) => (
                  <div
                    key={column.key}
                    className="h-3 rounded-sm bg-[#E5E2DA]"
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {!isLoading && !error && data.length === 0 && emptyState}

        {!isLoading && data.length > 0 && (
          <div className="divide-y divide-[#D8D5CC]">
            {data.map((record, index) => (
              <div
                key={getRowId(record, index)}
                className={`group relative grid gap-4 px-5 py-5 transition hover:bg-[#F3F0E8] lg:items-center ${gridClassName}`}
              >
                <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-[#E4572E] transition-transform duration-200 group-hover:scale-y-100" />
                {columns.map((column) => (
                  <div key={column.key} className={column.className || ""}>
                    {column.render(record)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center justify-end border-b border-[#D8D5CC] py-3">
        <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#96938A]">
          {data.length} / {totalRecords} {recordLabel}
        </span>
      </div>
    </>
  );
}
