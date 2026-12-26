"use client";

import React, { ReactNode } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Select, type SelectOption } from "@storefront/components/ui/Select";

export interface FilterDropdownConfig {
  key: string;
  value: string;
  onChange: (value: string) => void;
  options: (SelectOption | string)[];
  placeholder?: string;
  leadIcon?: any;
  searchable?: boolean;
  className?: string;
}

export interface UniversalFilterBarProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  dropdowns?: FilterDropdownConfig[];
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  totalFiltered?: number;
  totalRecords?: number;
  resultsLabel?: string;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UniversalFilterBar({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  dropdowns = [],
  hasActiveFilters = false,
  onClearFilters,
  totalFiltered,
  totalRecords,
  resultsLabel,
  actions,
  children,
  className = "",
}: UniversalFilterBarProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3 ${className}`.trim()}
    >
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
        {/* Search input if enabled */}
        {onSearchChange !== undefined && (
          <div className="relative flex-1 basis-[260px] min-w-[220px]">
            <input
              type="text"
              value={searchQuery ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                searchPlaceholder ||
                (isAr
                  ? "بحث سريع بالاسم، المعرف، الهاتف..."
                  : "Quick search by title, ID, phone...")
              }
              className="h-10.5 w-full rounded-xl border border-slate-200 ps-10 pe-9 text-xs sm:text-[13px] text-slate-900 bg-white focus:outline-[#14532D] focus:border-[#14532D] placeholder:text-slate-400 transition-all shadow-2xs"
            />
            <span className="absolute start-3.5 top-3 text-slate-400 pointer-events-none">
              <RevixIcon name="search" size={16} />
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute end-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={isAr ? "مسح البحث" : "Clear search"}
              >
                <RevixIcon name="x" size={14} />
              </button>
            )}
          </div>
        )}

        {/* Custom Styled Select Dropdowns */}
        {dropdowns.map((drop, index) => (
          <div key={drop.key} className={drop.className || "w-full sm:w-auto sm:min-w-[165px] shrink-0"}>
            <Select
              value={drop.value}
              onChange={drop.onChange}
              options={drop.options}
              placeholder={drop.placeholder}
              leadIcon={drop.leadIcon}
              searchable={drop.searchable}
              align={index === dropdowns.length - 1 ? "end" : "start"}
              triggerClassName="h-10.5 rounded-xl border-slate-200 text-xs sm:text-[13px] font-semibold text-slate-700 bg-white shadow-2xs focus:border-[#14532D]"
            />
          </div>
        ))}

        {/* Additional custom elements/children */}
        {children}

        {/* Extra Action Buttons (e.g. Export, Add) */}
        {actions && <div className="flex items-center gap-2 ms-auto">{actions}</div>}
      </div>

      {/* Active Filters & Summary Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {totalFiltered !== undefined && totalRecords !== undefined
                ? isAr
                  ? `عرض ${totalFiltered} من أصل ${totalRecords} ${resultsLabel || "سجل"} مطابق للفلترة`
                  : `Showing ${totalFiltered} of ${totalRecords} ${resultsLabel || "records"} matching filters`
                : isAr
                ? "تم تطبيق فلاتر مخصصة"
                : "Active filters applied"}
            </span>
          </div>

          {onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="flex items-center gap-1.5 font-bold text-[#14532D] hover:underline cursor-pointer"
            >
              <span>{isAr ? "إعادة تعيين الفلاتر" : "Clear all filters"}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
