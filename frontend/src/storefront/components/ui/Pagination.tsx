"use client";

import React from "react";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  className?: string;
  isRtl?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
  className = "",
  isRtl = false,
}: PaginationProps) {
  // Always fixed to 15 items per page
  const PAGE_SIZE = 15;

  const calculatedTotalPages =
    totalItems !== undefined
      ? Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
      : totalPages || 1;

  if (calculatedTotalPages <= 1 && (!totalItems || totalItems <= PAGE_SIZE)) {
    return null;
  }

  // Build page numbers window
  const pages: (number | "...")[] = [];
  if (calculatedTotalPages <= 7) {
    for (let i = 1; i <= calculatedTotalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(calculatedTotalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < calculatedTotalPages - 2) pages.push("...");
    pages.push(calculatedTotalPages);
  }

  const startItem = totalItems ? (currentPage - 1) * PAGE_SIZE + 1 : null;
  const endItem = totalItems ? Math.min(currentPage * PAGE_SIZE, totalItems) : null;

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 bg-white px-5 sm:px-6 py-4 text-xs text-slate-500 ${className}`.trim()}
    >
      {/* Record summary */}
      <div>
        {totalItems ? (
          <span className="text-[12.5px] text-slate-600">
            {isRtl ? "عرض" : "Showing"}{" "}
            <strong className="text-slate-900 font-bold font-mono">
              {startItem}–{endItem}
            </strong>{" "}
            {isRtl ? "من أصل" : "of"}{" "}
            <strong className="text-slate-900 font-bold font-mono">{totalItems}</strong>{" "}
            {isRtl ? "سجل (15 لكل صفحة)" : "records (15 per page)"}
          </span>
        ) : (
          <span className="text-[12.5px] text-slate-600">
            {isRtl ? "صفحة" : "Page"}{" "}
            <strong className="text-slate-900 font-bold font-mono">{currentPage}</strong>{" "}
            {isRtl ? "من" : "of"}{" "}
            <strong className="text-slate-900 font-bold font-mono">{calculatedTotalPages}</strong>
          </span>
        )}
      </div>

      {/* Pure Numeric Page Buttons (No Next / Previous per user instruction) */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        {pages.map((p, idx) =>
          p === "..." ? (
            <span key={`dots-${idx}`} className="px-1 text-slate-400 select-none font-bold">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`h-9 min-w-[36px] rounded-xl px-3 text-[13px] font-mono font-bold transition-all cursor-pointer ${
                currentPage === p
                  ? "bg-[#14532D] text-white shadow-xs border border-[#14532D]"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              }`}
              aria-current={currentPage === p ? "page" : undefined}
            >
              {p}
            </button>
          )
        )}
      </div>
    </div>
  );
}
