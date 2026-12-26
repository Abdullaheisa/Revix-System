import React, { useState, useEffect, useRef } from "react";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Select } from "@storefront/components/ui/Select";
import { BookingCalendarPicker, type DateRange } from "@storefront/app/[locale]/(booking)/booking/_components/BookingCalendarPicker";
import { useSearchStationsQuery } from "@storefront/lib/redux/services/bookingApi";
import type { YourSearchCardProps } from "./types";

function parseDate(str: string): Date {
  const parts = str.split("-");
  if (parts.length === 3) {
    return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  }
  return new Date();
}

function formatDateString(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateStr: string, timeStr = "12:00"): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return `${dateStr} · ${timeStr}`;
    const day = d.getDate().toString().padStart(2, "0");
    const month = d.toLocaleString("en-US", { month: "short" });
    const year = d.getFullYear();
    return `${day} ${month} ${year} · ${timeStr}`;
  } catch {
    return `${dateStr} · ${timeStr}`;
  }
}

const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const h = String(i).padStart(2, "0");
  return {
    value: `${h}:00`,
    label: `${h}:00`,
    icon: "clock",
  };
});

export interface InlineEditSearchProps extends YourSearchCardProps {
  onSearchAgain?: (params: {
    pickupLocation: string;
    pickupDate: string;
    pickupTime: string;
    dropoffDate: string;
    dropoffTime: string;
    driverAge: number | string;
  }) => void;
  isAr?: boolean;
}

export function YourSearchCard({
  pickupLocation = "Airport Desk",
  dropoffLocation,
  pickupDate = "",
  pickupTime = "10:00",
  returnDate,
  dropoffDate = "",
  returnTime,
  dropoffTime = "10:00",
  durationDays = 1,
  driverAge = 30,
  onEditSearch,
  onSearchAgain,
  isAr = false,
  className = "",
}: InlineEditSearchProps) {
  const actualReturnDate = returnDate || dropoffDate;
  const actualReturnTime = returnTime || dropoffTime;
  const isDifferentDropoff = Boolean(dropoffLocation && dropoffLocation !== pickupLocation);

  const [isEditing, setIsEditing] = useState(false);

  // Edit form states
  const [editLocation, setEditLocation] = useState(pickupLocation);
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: pickupDate ? parseDate(pickupDate) : new Date(),
    endDate: actualReturnDate ? parseDate(actualReturnDate) : new Date(Date.now() + 86400000),
  });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [editPickupTime, setEditPickupTime] = useState(pickupTime);
  const [editDropoffTime, setEditDropoffTime] = useState(actualReturnTime);
  const [editDriverAge, setEditDriverAge] = useState(Number(driverAge) || 30);

  // Sync when props change
  useEffect(() => {
    setEditLocation(pickupLocation);
    if (pickupDate && actualReturnDate) {
      setDateRange({
        startDate: parseDate(pickupDate),
        endDate: parseDate(actualReturnDate),
      });
    }
    setEditPickupTime(pickupTime);
    setEditDropoffTime(actualReturnTime);
    setEditDriverAge(Number(driverAge) || 30);
  }, [pickupLocation, pickupDate, actualReturnDate, pickupTime, actualReturnTime, driverAge]);

  // Stations query
  const { currentData: stations = [] } = useSearchStationsQuery(editLocation, {
    skip: !isEditing,
  });

  const locationRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setLocationDropdownOpen(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setCalendarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleApplySearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editLocation.trim() || !dateRange.startDate || !dateRange.endDate) return;

    const startStr = formatDateString(dateRange.startDate);
    const endStr = formatDateString(dateRange.endDate);

    setIsEditing(false);

    if (onSearchAgain) {
      onSearchAgain({
        pickupLocation: editLocation.trim(),
        pickupDate: startStr,
        pickupTime: editPickupTime,
        dropoffDate: endStr,
        dropoffTime: editDropoffTime,
        driverAge: editDriverAge,
      });
    } else if (onEditSearch) {
      onEditSearch();
    }
  };

  const formattedPickup = formatDisplayDate(pickupDate, pickupTime);
  const formattedReturn = formatDisplayDate(actualReturnDate, actualReturnTime);

  return (
    <div
      className={`rounded-[14px] border border-[#E5E7EB] bg-white p-5 shadow-2xs transition-all duration-300 relative ${className}`.trim()}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-bold tracking-tight text-[#111827]">
          {isAr ? "بحثك الحالي" : "Your search"}
        </h2>
        {isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            {isAr ? "إلغاء" : "Cancel"}
          </button>
        )}
      </div>

      {!isEditing ? (
        <>
          {/* Location Row */}
          <div className="mt-4 flex items-start gap-3">
            <RevixIcon
              name="map-pin"
              size={20}
              className="mt-0.5 shrink-0 text-[#14532D]"
            />
            <div className="flex flex-col">
              <span className="text-[15px] font-bold leading-snug text-[#111827]">
                {pickupLocation}
                {isDifferentDropoff && (
                  <span className="font-normal text-slate-500"> → {dropoffLocation}</span>
                )}
              </span>
              <span className="text-[12px] text-[#6B7280]">
                {isDifferentDropoff ? (isAr ? "محطات الاستلام والإرجاع" : "Pick-up & return stations") : (isAr ? "موقع الاستلام والإرجاع" : "Pick-up & return location")}
              </span>
            </div>
          </div>

          {/* Date & Time Rows */}
          <div className="mt-4 flex flex-col gap-2.5 border-t border-gray-100 pt-3.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#6B7280]">{isAr ? "الاستلام:" : "Pick-up:"}</span>
              <span className="font-bold text-[#111827]">{formattedPickup}</span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#6B7280]">{isAr ? "الإرجاع:" : "Return:"}</span>
              <span className="font-bold text-[#111827]">{formattedReturn}</span>
            </div>
          </div>

          {/* Duration & Age Pill */}
          <div className="mt-4 rounded-[8px] bg-[#EDF4EF] py-2 px-3 text-center text-[13px] font-semibold text-[#14532D]">
            {durationDays} {durationDays === 1 ? (isAr ? "يوم" : "day") : (isAr ? "أيام" : "days")} · {isAr ? "عمر السائق:" : "Driver:"} {driverAge} {isAr ? "سنة" : "years"}
          </div>

          {/* Edit Search Action Button */}
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="mt-4 w-full rounded-[8px] border border-[#14532D] bg-white py-2.5 text-center text-[14px] font-semibold text-[#14532D] transition-colors hover:bg-[#EDF4EF]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer"
          >
            {isAr ? "تعديل البحث" : "Edit search"}
          </button>
        </>
      ) : (
        /* INLINE EDIT FORM - No redirect! Searches immediately and updates results */
        <form onSubmit={handleApplySearch} className="mt-3.5 flex flex-col gap-3">
          {/* 1. Location Input with Stations Auto-Suggest */}
          <div ref={locationRef} className="relative">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isAr ? "موقع الاستلام" : "Pick-up Location"}
            </label>
            <div className="relative">
              <input
                type="text"
                value={editLocation}
                onChange={(e) => {
                  setEditLocation(e.target.value);
                  setLocationDropdownOpen(true);
                }}
                onFocus={() => setLocationDropdownOpen(true)}
                placeholder={isAr ? "المدينة، المطار، أو المحطة" : "City, airport, or station"}
                className="w-full h-10 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/15 focus:outline-none"
              />
              <RevixIcon name="map-pin" size={15} className="pointer-events-none absolute end-3 top-2.5 text-slate-400" />
            </div>

            {locationDropdownOpen && stations.length > 0 && (
              <div className="absolute start-0 top-full z-[100] mt-1 max-h-48 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl py-1">
                {stations.slice(0, 6).map((st) => (
                  <button
                    key={st.id || st.code}
                    type="button"
                    onClick={() => {
                      setEditLocation((isAr && st.nameAr) ? st.nameAr : (st.fullLabel || st.name));
                      setLocationDropdownOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-start text-xs hover:bg-[#EDF4EF] hover:text-[#14532D] cursor-pointer"
                  >
                    <RevixIcon name="map-pin" size={13} className="shrink-0 text-slate-400" />
                    <span className="font-semibold text-slate-800 truncate">
                      {(isAr && st.nameAr) ? st.nameAr : (st.fullLabel || st.name)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Dates Trigger with Wide Floating Calendar */}
          <div ref={calendarRef} className="relative">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isAr ? "التواريخ" : "Dates"}
            </label>
            <button
              type="button"
              onClick={() => setCalendarOpen((v) => !v)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-slate-50 px-3 flex items-center justify-between text-xs font-semibold text-slate-900 hover:bg-white focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/15"
            >
              <span className="truncate">
                {dateRange.startDate ? formatDateString(dateRange.startDate) : "—"} ➔ {dateRange.endDate ? formatDateString(dateRange.endDate) : "—"}
              </span>
              <RevixIcon name="calendar" size={14} className="text-[#14532D] shrink-0" />
            </button>

            {calendarOpen && (
              <div className="fixed inset-0 sm:absolute sm:inset-auto sm:start-0 sm:top-full z-[99999] flex items-center justify-center sm:block p-3 sm:p-0 bg-black/40 sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none">
                <div className="w-full max-w-[340px] sm:w-[580px] rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                  <BookingCalendarPicker
                    mode="range"
                    value={dateRange}
                    onChange={setDateRange}
                    onConfirm={(range) => {
                      setDateRange(range);
                      setCalendarOpen(false);
                    }}
                    onClose={() => setCalendarOpen(false)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Times (Pick-up & Dropoff) using custom Select component */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                {isAr ? "وقت الاستلام" : "Pick-up time"}
              </label>
              <Select
                value={editPickupTime}
                onChange={(val) => setEditPickupTime(val)}
                options={TIME_OPTIONS}
                searchable={false}
                clearable={false}
                size="sm"
                triggerClassName="bg-slate-50 border-slate-300 text-xs font-semibold h-9 rounded-lg"
                direction="auto"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                {isAr ? "وقت الإرجاع" : "Return time"}
              </label>
              <Select
                value={editDropoffTime}
                onChange={(val) => setEditDropoffTime(val)}
                options={TIME_OPTIONS}
                searchable={false}
                clearable={false}
                size="sm"
                triggerClassName="bg-slate-50 border-slate-300 text-xs font-semibold h-9 rounded-lg"
                direction="auto"
              />
            </div>
          </div>

          {/* 4. Driver Age */}
          <div>
            <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
              {isAr ? "عمر السائق" : "Driver age"}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditDriverAge((prev) => Math.max(18, prev - 1))}
                className="h-8 w-8 rounded-lg border border-slate-300 bg-slate-100 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-200"
              >
                −
              </button>
              <span className="flex-1 text-center font-bold text-xs text-slate-900">
                {editDriverAge} {isAr ? "سنة" : "years"}
              </span>
              <button
                type="button"
                onClick={() => setEditDriverAge((prev) => Math.min(99, prev + 1))}
                className="h-8 w-8 rounded-lg border border-slate-300 bg-slate-100 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-200"
              >
                +
              </button>
            </div>
          </div>

          {/* Submit Search Again Button */}
          <button
            type="submit"
            className="mt-2 w-full h-10 rounded-lg bg-[#14532D] hover:bg-[#0f3d20] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-98"
          >
            <RevixIcon name="search" size={14} />
            <span>{isAr ? "ابحث مجدداً" : "Search again"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
