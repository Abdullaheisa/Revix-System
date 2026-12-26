"use client";

import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Button } from "@storefront/components/ui/Button";
import type { SearchSummaryBarProps } from "./types";

export function SearchSummaryBar({
  pickupLocation,
  dropoffLocation,
  pickupDate,
  pickupTime = "10:00",
  returnDate,
  dropoffDate = "",
  returnTime,
  dropoffTime = "10:00",
  driverAge = "30",
  onModifySearch,
  className = "",
}: SearchSummaryBarProps) {
  const isDifferentDropoff = Boolean(dropoffLocation && dropoffLocation !== pickupLocation);
  const actualReturnDate = returnDate || dropoffDate;
  const actualReturnTime = returnTime || dropoffTime;

  return (
    <div
      className={`flex flex-col items-stretch justify-between gap-4 rounded-[14px] border border-gray-200/90 bg-revix-white p-4 shadow-xs sm:flex-row sm:items-center sm:px-6 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]">
        {/* Location Item */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-revix-tint text-revix-primary">
            <RevixIcon name="map-pin" size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-revix-secondary uppercase tracking-wider">
              {isDifferentDropoff ? "Pick-up / Return" : "Pick-up & Return"}
            </span>
            <span className="font-bold text-revix-dark">
              {pickupLocation}
              {isDifferentDropoff && (
                <span className="font-normal text-revix-secondary">
                  {" "}
                  → {dropoffLocation}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Dates Item */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-revix-tint text-revix-primary">
            <RevixIcon name="calendar" size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-revix-secondary uppercase tracking-wider">
              Dates & Time
            </span>
            <span className="font-bold text-revix-dark tabular-nums">
              {pickupDate} ({pickupTime}) → {actualReturnDate} ({actualReturnTime})
            </span>
          </div>
        </div>

        {/* Driver Age Item */}
        <div className="hidden md:flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-revix-tint text-revix-primary">
            <RevixIcon name="users-round" size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-revix-secondary uppercase tracking-wider">
              Driver&apos;s Age
            </span>
            <span className="font-bold text-revix-dark">{driverAge} years</span>
          </div>
        </div>
      </div>

      {/* Modify Action */}
      {onModifySearch && (
        <div className="shrink-0">
          <Button
            variant="secondary"
            onClick={onModifySearch}
            className="h-[40px] px-4 text-[13px] font-bold"
          >
            Modify Search
          </Button>
        </div>
      )}
    </div>
  );
}
