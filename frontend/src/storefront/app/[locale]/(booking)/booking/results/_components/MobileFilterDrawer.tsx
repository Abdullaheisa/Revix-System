"use client";

import { useState, useEffect } from "react";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Button } from "@storefront/components/ui/Button";
import { YourSearchCard } from "./YourSearchCard";
import { SearchResultsFilters } from "./SearchResultsFilters";
import type { FilterState, AvailableFilters, VehicleFleetItem } from "./types";

export interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
  totalResultsCount?: number;
  availableFilters?: AvailableFilters;
  vehicles?: VehicleFleetItem[];
  isAr?: boolean;
  searchDetails?: {
    pickupLocation: string;
    pickupDate: string;
    pickupTime?: string;
    dropoffDate: string;
    dropoffTime?: string;
    durationDays: number;
    driverAge: number | string;
    onEditSearch?: () => void;
    onSearchAgain?: (params: {
      pickupLocation: string;
      pickupDate: string;
      pickupTime: string;
      dropoffDate: string;
      dropoffTime: string;
      driverAge: number | string;
    }) => void;
  };
}

export function MobileFilterDrawer({
  isOpen,
  onClose,
  filters,
  onChange,
  onReset,
  totalResultsCount,
  availableFilters,
  vehicles,
  isAr = false,
  searchDetails,
}: MobileFilterDrawerProps) {
  const [isEditingSearch, setIsEditingSearch] = useState(false);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-filters-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4 backdrop-blur-xs"
    >
      <div className="flex h-[90dvh] max-h-[90dvh] w-full max-w-lg flex-col rounded-t-[24px] bg-[#F9FAFB] shadow-2xl sm:rounded-[24px] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-white px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <RevixIcon name="filter" size={14} />
            </span>
            <h2 id="mobile-filters-title" className="text-[16px] font-extrabold text-[#111827]">
              {isAr ? "فلاتر البحث" : "Filters"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <RevixIcon name="close" size={18} />
          </button>
        </div>

        {/* Scrollable Filters Body */}
        <div
          style={{ WebkitOverflowScrolling: "touch" }}
          className="flex-1 overflow-y-auto overscroll-contain min-h-0 p-4 pb-6 space-y-3.5 touch-pan-y"
        >
          {/* 1. Interactive Search Summary & Edit Card */}
          {searchDetails && (
            <div className="rounded-xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden shrink-0 transition-all">
              {/* Header preview row with toggle / edit icon */}
              <button
                type="button"
                onClick={() => setIsEditingSearch((prev: boolean) => !prev)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[#14532D] shrink-0">
                    <RevixIcon name="map-pin" size={13} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[12.5px] font-extrabold text-slate-900 truncate leading-tight">
                      {searchDetails.pickupLocation}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 truncate leading-tight">
                      {searchDetails.pickupDate} · {searchDetails.pickupTime} → {searchDetails.dropoffDate} · {searchDetails.dropoffTime}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ms-2">
                  <span className="text-[11px] font-extrabold text-[#14532D] bg-[#EDF4EF] px-2 py-0.5 rounded-md">
                    {searchDetails.durationDays} {searchDetails.durationDays === 1 ? (isAr ? "يوم" : "d") : (isAr ? "أيام" : "d")}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                    <span>{isAr ? "تعديل" : "Edit"}</span>
                    <RevixIcon
                      name="chevron-down"
                      size={13}
                      className={`text-slate-500 transition-transform duration-200 ${
                        isEditingSearch ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>
              </button>

              {/* Collapsible Edit Search Form */}
              {isEditingSearch && (
                <div className="border-t border-slate-100 p-3 bg-slate-50/60 animate-in fade-in duration-150">
                  <YourSearchCard
                    pickupLocation={searchDetails.pickupLocation}
                    pickupDate={searchDetails.pickupDate}
                    pickupTime={searchDetails.pickupTime}
                    dropoffDate={searchDetails.dropoffDate}
                    dropoffTime={searchDetails.dropoffTime}
                    durationDays={searchDetails.durationDays}
                    driverAge={searchDetails.driverAge}
                    isAr={isAr}
                    onSearchAgain={(params) => {
                      setIsEditingSearch(false);
                      onClose();
                      searchDetails.onSearchAgain?.(params);
                    }}
                    onEditSearch={() => {
                      setIsEditingSearch(false);
                      onClose();
                      searchDetails.onEditSearch?.();
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* 2. Filters Component (Clean, fully scrollable and completely visible!) */}
          <SearchResultsFilters
            filters={filters}
            onChange={onChange}
            onReset={onReset}
            availableFilters={availableFilters}
            vehicles={vehicles}
            hideHeader={true}
            className="shrink-0"
          />
        </div>

        {/* Footer Actions (Sticky on top with high z-index and subtle top shadow) */}
        <div className="flex items-center gap-3 border-t border-gray-200 bg-white p-4 shrink-0 relative z-20 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
          <Button variant="secondary" onClick={onReset} className="flex-1">
            {isAr ? "مسح الكل" : "Clear all"}
          </Button>
          <Button variant="primary" onClick={onClose} className="flex-1">
            {totalResultsCount !== undefined
              ? (isAr ? `عرض ${totalResultsCount} سيارة` : `Show ${totalResultsCount} Cars`)
              : (isAr ? "تطبيق الفلاتر" : "Apply Filters")}
          </Button>
        </div>
      </div>
    </div>
  );
}
