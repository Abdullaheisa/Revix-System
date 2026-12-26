"use client";

import React, { ReactNode } from "react";
import { useLocale } from "next-intl";
import { RevixIcon, type RevixIconName } from "@storefront/components/ui/RevixIcons";
import { Pagination } from "@storefront/components/ui/Pagination";
import { TableScrollContainer } from "./TableScrollContainer";

export interface ColumnDef<T> {
  id: string;
  header: ReactNode;
  accessorKey?: keyof T;
  cell?: (item: T, index: number) => ReactNode;
  minWidth?: string;
  align?: "start" | "center" | "end";
  className?: string;
}

export interface UniversalDataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyIcon?: RevixIconName;
  currentPage: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  minWidthClass?: string;
  onRowClick?: (item: T) => void;
  skeletonRows?: number;
  className?: string;
}

export function UniversalDataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyTitle,
  emptyMessage,
  emptyIcon = "layers",
  currentPage,
  totalCount,
  onPageChange,
  minWidthClass = "min-w-[1200px]",
  onRowClick,
  skeletonRows = 6,
  className = "",
}: UniversalDataTableProps<T>) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  const totalPages = Math.max(1, Math.ceil(totalCount / 15));

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs ${className}`.trim()}
    >
      {/* Table with Synced Top Scrollbar, Drag-to-Scroll & Navigation Arrows */}
      <TableScrollContainer
        totalCount={totalCount}
        recordsLabel={isAr ? "سجل" : "records"}
      >
        <table className={`w-full text-start border-collapse ${minWidthClass}`}>
          <thead>
            <tr className="border-b border-slate-200/90 bg-slate-50/90 text-[13px] font-extrabold text-slate-600 select-none tracking-tight">
              {columns.map((col) => {
                const alignClass =
                  col.align === "center"
                    ? "text-center"
                    : col.align === "end"
                    ? "text-end"
                    : "text-start";

                return (
                  <th
                    key={col.id}
                    className={`py-4 px-5 font-bold ${alignClass} ${col.minWidth || ""} ${col.className || ""}`}
                  >
                    {col.header}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-[13.5px] text-slate-800">
            {isLoading ? (
              // Skeleton Rows
              Array.from({ length: skeletonRows }).map((_, rIdx) => (
                <tr key={`skel-${rIdx}`} className="animate-pulse">
                  {columns.map((col, cIdx) => (
                    <td key={`skel-c-${cIdx}`} className="py-4 px-5">
                      <div className="h-5 w-3/4 bg-slate-200 rounded" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              // Empty State
              <tr>
                <td colSpan={columns.length} className="py-16 text-center text-slate-500">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3 shadow-2xs">
                    <RevixIcon name={emptyIcon} size={24} />
                  </div>
                  <h4 className="text-[15px] font-bold text-slate-800">
                    {emptyTitle || (isAr ? "لا توجد أي بيانات حالياً" : "No records found")}
                  </h4>
                  <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
                    {emptyMessage ||
                      (isAr
                        ? "جرب تعديل شروط البحث أو الفلاتر المعينة."
                        : "Try adjusting your search criteria or clear active filters.")}
                  </p>
                </td>
              </tr>
            ) : (
              // Data Rows
              data.map((item, idx) => (
                <tr
                  key={keyExtractor(item)}
                  onClick={onRowClick ? () => onRowClick(item) : undefined}
                  className={`hover:bg-slate-50/80 transition-colors group ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((col) => {
                    const alignClass =
                      col.align === "center"
                        ? "text-center"
                        : col.align === "end"
                        ? "text-end"
                        : "text-start";

                    return (
                      <td
                        key={col.id}
                        className={`py-4 px-5 ${alignClass} ${col.minWidth || ""} ${col.className || ""}`}
                      >
                        {col.cell
                          ? col.cell(item, idx)
                          : col.accessorKey
                          ? String(item[col.accessorKey] ?? "—")
                          : null}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableScrollContainer>

      {/* Pure Numeric 15-Item Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalCount}
        onPageChange={onPageChange}
        isRtl={isAr}
      />
    </div>
  );
}
