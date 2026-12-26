"use client";

import { useState, useRef, useEffect, useId, useMemo } from "react";
import { createPortal } from "react-dom";
import { toast } from "@storefront/components/ui/Toast";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { BookingCalendarPicker, type DateRange } from "./BookingCalendarPicker";
import type { BookingSearchParams, StationOption } from "./types";
import { COUNTRIES, TIME_SLOTS, type ResidenceCountry } from "./mockData";
import { ALL_WORLD_COUNTRIES } from "@storefront/lib/constants/countries";
import { CountryFlag } from "@storefront/components/shared/CountryFlag";
import {
  detectCountryFromTimezone,
  detectCountryFromIP,
  clearSavedResidenceCountry,
} from "@storefront/lib/geo/detectCountry";
import { useCurrency } from "@storefront/lib/currency/CurrencyContext";
import { getCurrencyForCountry } from "@storefront/lib/currency/currencies";
import { useAppDispatch } from "@storefront/lib/redux/hooks";
import { setSearchParams } from "@storefront/lib/redux/slices/bookingSearchSlice";
import { useSearchStationsQuery } from "@storefront/lib/redux/services/bookingApi";

export interface BookingSearchWidgetProps {
  initialValues?: Partial<BookingSearchParams>;
  onSearch?: (params: BookingSearchParams) => void;
  className?: string;
  locale?: string;
}

function parseDateString(dStr: string): Date {
  const parts = dStr.split("-");
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }
  return new Date();
}

function formatDisplayDate(d: Date | null, locale = "en"): string {
  if (!d) return "--, -- --- ----";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const dayName = days[d.getDay()];
  const dayNum = d.getDate();
  const monthName = months[d.getMonth()];
  const year = d.getFullYear();
  return `${dayName}, ${dayNum} ${monthName} ${year}`;
}

function formatDateString(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function cleanStationName(name?: string | null): string {
  return (name || "").trim();
}

export function BookingSearchWidget({
  initialValues,
  onSearch,
  className = "",
  locale = "en",
}: BookingSearchWidgetProps) {
  const isAr = locale === "ar";
  const [locationQuery, setLocationQuery] = useState(
    initialValues?.pickupLocation || ""
  );
  const [selectedStation, setSelectedStation] = useState<StationOption | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const initStart = initialValues?.pickupDate
    ? parseDateString(initialValues.pickupDate)
    : null;
  const initEnd = initialValues?.dropoffDate
    ? parseDateString(initialValues.dropoffDate)
    : null;

  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: initStart,
    endDate: initEnd,
  });

  const [pickupTime, setPickupTime] = useState(initialValues?.pickupTime || "10:00");
  const [dropoffTime, setDropoffTime] = useState(initialValues?.dropoffTime || "10:00");

  // Country of Residence
  const [selectedCountry, setSelectedCountry] = useState<ResidenceCountry>(() => {
    const list = Array.isArray(COUNTRIES) && COUNTRIES.length > 0 ? COUNTRIES : ALL_WORLD_COUNTRIES;
    if (initialValues?.countryOfResidence && Array.isArray(list)) {
      const match = list.find(
        (c) =>
          c.name.toLowerCase() === initialValues.countryOfResidence?.toLowerCase() ||
          c.code.toLowerCase() === initialValues.countryOfResidence?.toLowerCase()
      );
      if (match) return match;
    }
    return (list && list[0]) || { code: "EG", name: "Egypt", nameAr: "مصر" };
  });
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const { setCurrency } = useCurrency();

  // Client-side auto-detection of country on mount and currency synchronization.
  // Refresh always re-runs detection to bring back user's real residence (no persistent storage).
  useEffect(() => {
    clearSavedResidenceCountry();
    if (initialValues?.countryOfResidence) return;

    // 1. Instant 0ms detection from timezone
    const tzCountry = detectCountryFromTimezone();
    if (tzCountry) {
      setSelectedCountry(tzCountry);
      const curr = getCurrencyForCountry(tzCountry.code);
      if (curr) {
        setCurrency(curr);
      }
    }

    // 2. High-accuracy background IP Geolocation
    detectCountryFromIP().then((ipCountry) => {
      if (ipCountry) {
        setSelectedCountry(ipCountry);
        const curr = getCurrencyForCountry(ipCountry.code);
        if (curr) {
          setCurrency(curr);
        }
      }
    });
  }, [initialValues?.countryOfResidence, setCurrency]);

  // Driver Age between 30-65 checkbox & custom age stepper
  const [isAgeBetween30And65, setIsAgeBetween30And65] = useState(true);
  const [customDriverAge, setCustomDriverAge] = useState<number>(30);

  // Popover Toggles
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [, setActiveDateTarget] = useState<"pickup" | "dropoff">("pickup");
  const [isPickupTimeOpen, setIsPickupTimeOpen] = useState(false);
  const [isDropoffTimeOpen, setIsDropoffTimeOpen] = useState(false);

  // Refs for outside click
  const locationRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const mobileCalendarRef = useRef<HTMLDivElement>(null);
  const [compactCalendar, setCompactCalendar] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setCompactCalendar(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const pickupTimeRef = useRef<HTMLDivElement>(null);
  const dropoffTimeRef = useRef<HTMLDivElement>(null);
  const countryRef = useRef<HTMLDivElement>(null);
  const countrySearchInputRef = useRef<HTMLInputElement>(null);

  const locationInputId = useId();
  const dispatch = useAppDispatch();

  // Entrance animation synchronizer with Revix Intro Splash
  const [isHeroReady, setIsHeroReady] = useState(false);

  // Smooth popover closing animation states
  const [isCalendarClosing, setIsCalendarClosing] = useState(false);
  const [isCountryClosing, setIsCountryClosing] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [justSelectedCountryCode, setJustSelectedCountryCode] = useState<string | null>(null);
  const [isPickupTimeClosing, setIsPickupTimeClosing] = useState(false);
  const [isDropoffTimeClosing, setIsDropoffTimeClosing] = useState(false);

  useEffect(() => {
    if (isCountryOpen) {
      setCountrySearch("");
      const timer = setTimeout(() => {
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          countrySearchInputRef.current?.focus({ preventScroll: true });
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isCountryOpen]);

  useEffect(() => {
    // If the splash overlay is not currently in the DOM (e.g. navigation from Admin or intro already played),
    // reveal immediately with a smooth 40ms micro-fade
    const splashEl = typeof document !== "undefined" ? document.getElementById("revix-splash-overlay") : null;
    if (!splashEl) {
      const immediateTimer = setTimeout(() => {
        setIsHeroReady(true);
      }, 40);
      return () => clearTimeout(immediateTimer);
    }

    const handleIntroComplete = () => {
      setIsHeroReady(true);
    };

    window.addEventListener("revix-intro-complete", handleIntroComplete);
    // Fallback safety timeout in case event is missed or splash is skipped
    const timer = setTimeout(() => {
      setIsHeroReady(true);
    }, 2300);

    return () => {
      window.removeEventListener("revix-intro-complete", handleIntroComplete);
      clearTimeout(timer);
    };
  }, []);

  // Search stations via RTK Query
  const { currentData: searchResults = [], isFetching: isSearchingStations } =
    useSearchStationsQuery(locationQuery, { refetchOnMountOrArgChange: true });

  const filteredStations = searchResults;

  useEffect(() => {
    const initialLocation = initialValues?.pickupLocation || "";
    if (!initialLocation || locationQuery !== initialLocation) return;
    const code = initialLocation.match(/\(([a-z]{3})\)/i)?.[1]?.toUpperCase();
    const station = searchResults.find((item) => item.id === initialLocation || item.code === initialLocation
      || item.name === initialLocation || item.nameAr === initialLocation || item.fullLabel === initialLocation
      || (code && item.code.toUpperCase() === code));
    if (station) {
      setSelectedStation(station);
      const raw = (isAr && station.nameAr) || station.fullLabel || station.name;
      setLocationQuery(cleanStationName(raw));
    }
  }, [initialValues?.pickupLocation, locationQuery, searchResults, isAr]);

  const closeLocation = () => {
    const focused = document.activeElement;
    if (focused instanceof HTMLInputElement && locationRef.current?.contains(focused)) {
      focused.blur();
    }
    setIsLocationOpen(false);
  };

  const closeCalendarWithAnimation = () => {
    if (isCalendarClosing || !isCalendarOpen) return;
    setIsCalendarClosing(true);
    setTimeout(() => {
      setIsCalendarOpen(false);
      setIsCalendarClosing(false);
    }, 310);
  };

  const closeCountryWithAnimation = () => {
    if (isCountryClosing || !isCountryOpen) return;
    setIsCountryClosing(true);
    setTimeout(() => {
      setIsCountryOpen(false);
      setIsCountryClosing(false);
      setCountrySearch("");
      setJustSelectedCountryCode(null);
    }, 310);
  };

  const closePickupTimeWithAnimation = () => {
    if (isPickupTimeClosing || !isPickupTimeOpen) return;
    setIsPickupTimeClosing(true);
    setTimeout(() => {
      setIsPickupTimeOpen(false);
      setIsPickupTimeClosing(false);
    }, 310);
  };

  const closeDropoffTimeWithAnimation = () => {
    if (isDropoffTimeClosing || !isDropoffTimeOpen) return;
    setIsDropoffTimeClosing(true);
    setTimeout(() => {
      setIsDropoffTimeOpen(false);
      setIsDropoffTimeClosing(false);
    }, 310);
  };

  const handleSelectPickupTime = (timeVal: string) => {
    setPickupTime(timeVal);
    setIsPickupTimeClosing(true);
    setTimeout(() => {
      setIsPickupTimeOpen(false);
      setIsPickupTimeClosing(false);
    }, 310);
  };

  const handleSelectDropoffTime = (timeVal: string) => {
    setDropoffTime(timeVal);
    setIsDropoffTimeClosing(true);
    setTimeout(() => {
      setIsDropoffTimeOpen(false);
      setIsDropoffTimeClosing(false);
    }, 310);
  };

  // Filter countries for Residence Country Popover
  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameAr.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const topCountriesList = useMemo(() => {
    if (countrySearch.trim()) return [];
    return COUNTRIES.filter((c) => c.isTop);
  }, [countrySearch]);

  const allOtherCountriesList = useMemo(() => {
    if (countrySearch.trim()) return filteredCountries;
    return COUNTRIES.filter((c) => !c.isTop);
  }, [countrySearch, filteredCountries]);

  const handleSelectCountry = (c: ResidenceCountry) => {
    setJustSelectedCountryCode(c.code);
    setSelectedCountry(c);
    const curr = getCurrencyForCountry(c.code);
    if (curr) {
      setCurrency(curr);
    }
    // Fluid droplet collapse animation back into the trigger
    setIsCountryClosing(true);
    setTimeout(() => {
      setIsCountryOpen(false);
      setIsCountryClosing(false);
      setCountrySearch("");
      setJustSelectedCountryCode(null);
    }, 310);
  };

  // Handle outside clicks to close popovers gracefully
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (locationRef.current && !locationRef.current.contains(target)) {
        if (isLocationOpen) {
          closeLocation();
        }
      }
      if (calendarRef.current && !calendarRef.current.contains(target) && !mobileCalendarRef.current?.contains(target)) {
        if (isCalendarOpen && !isCalendarClosing) {
          closeCalendarWithAnimation();
        }
      }
      if (pickupTimeRef.current && !pickupTimeRef.current.contains(target)) {
        if (isPickupTimeOpen && !isPickupTimeClosing) {
          closePickupTimeWithAnimation();
        }
      }
      if (dropoffTimeRef.current && !dropoffTimeRef.current.contains(target)) {
        if (isDropoffTimeOpen && !isDropoffTimeClosing) {
          closeDropoffTimeWithAnimation();
        }
      }
      if (countryRef.current && !countryRef.current.contains(target)) {
        if (isCountryOpen && !isCountryClosing) {
          closeCountryWithAnimation();
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [
    isLocationOpen,
    isCalendarOpen,
    isCalendarClosing,
    isPickupTimeOpen,
    isPickupTimeClosing,
    isDropoffTimeOpen,
    isDropoffTimeClosing,
    isCountryOpen,
    isCountryClosing,
  ]);

  const handleSelectStation = (station: StationOption) => {
    setSelectedStation(station);
    // Overwrite the location field entirely with the chosen station
    const raw = (isAr && station.nameAr) || station.fullLabel || station.address || station.name;
    const newLocation = cleanStationName(raw);
    setLocationQuery(newLocation);
    setValidationError(null);

    closeLocation();
  };

  const handleCalendarChange = (newRange: DateRange) => {
    setDateRange(newRange);
    if (newRange.startDate && newRange.endDate) {
      setValidationError(null);
    }
  };

  const handleCalendarConfirm = (confirmedRange: DateRange) => {
    setDateRange(confirmedRange);
    if (confirmedRange.startDate && confirmedRange.endDate) {
      setValidationError(null);
    }
    // Graceful smooth exit animation allowing the user to see the confirmed date selection pop
    setIsCalendarClosing(true);
    setTimeout(() => {
      setIsCalendarOpen(false);
      setIsCalendarClosing(false);
    }, 310);
  };

  const isAnyPopoverOpen =
    isCalendarOpen ||
    isLocationOpen ||
    isPickupTimeOpen ||
    isDropoffTimeOpen ||
    isCountryOpen;

  // Auto-close popovers on scroll (Calendar stays open on scroll)
  useEffect(() => {
    function handleScroll() {
      if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
      if (isLocationOpen) setIsLocationOpen(false);
      if (isPickupTimeOpen) setIsPickupTimeOpen(false);
      if (isDropoffTimeOpen) setIsDropoffTimeOpen(false);
      if (isCountryOpen) setIsCountryOpen(false);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLocationOpen, isPickupTimeOpen, isDropoffTimeOpen, isCountryOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanLocation = locationQuery.trim();
    const start = dateRange.startDate;
    const end = dateRange.endDate;

    if (!cleanLocation || !start || !end) {
      const msg = isAr
        ? "تنبيه: يجب اختيار عنوان الاستلام وتاريخ الاستلام وتاريخ الإرجاع أولاً لإتمام عملية البحث."
        : "Please select a Pick-up Location, Pick-up Date, and Return Date before searching.";
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const startMidnight = new Date(start);
    startMidnight.setHours(0, 0, 0, 0);
    if (startMidnight < tomorrow) {
      const msg = isAr
        ? "لا يمكن الحجز في نفس اليوم. يرجى اختيار تاريخ استلام بدءاً من الغد."
        : "Same-day bookings are not allowed. Please select a pick-up date starting tomorrow.";
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    setValidationError(null);

    const payload: BookingSearchParams = {
      pickupLocation: cleanLocation,
      dropoffLocation: cleanLocation,
      differentDropoff: false,
      pickupDate: formatDateString(start),
      dropoffDate: formatDateString(end),
      pickupTime,
      dropoffTime,
      driverAge: isAgeBetween30And65 ? 35 : customDriverAge,
      countryOfResidence: selectedCountry.name,
    };

    dispatch(
      setSearchParams({
        pickupLocation: payload.pickupLocation,
        dropoffLocation: payload.dropoffLocation,
        pickupDate: payload.pickupDate,
        dropoffDate: payload.dropoffDate,
        pickupTime: payload.pickupTime,
        dropoffTime: payload.dropoffTime,
        driverAge: String(payload.driverAge),
      })
    );

    onSearch?.(payload);
  };

  return (
    <div
      className={`relative w-full max-w-[880px] mx-auto rounded-[24px] sm:rounded-[28px] bg-slate-950/45 sm:bg-slate-950/50 backdrop-blur-[2px] border border-white/15 p-4 sm:p-6 shadow-2xl transition-[opacity,transform] duration-700 ease-out ${
        isHeroReady ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-[0.98] pointer-events-none"
      } ${className}`.trim()}
      style={{ zIndex: isAnyPopoverOpen ? 30 : 10 }}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Ambient emerald backlight glow */}
      <div
        aria-hidden="true"
        className={`absolute -inset-1 -z-10 rounded-[32px] bg-gradient-to-r from-emerald-500/10 via-emerald-400/20 to-emerald-500/10 blur-xl transition-opacity duration-1000 pointer-events-none ${
          isHeroReady ? "opacity-100" : "opacity-0"
        }`}
      />

      <form autoComplete="off" onSubmit={handleSubmit} className="flex flex-col gap-3.5 sm:gap-4">
        {/* ============================================================ */}
        {/* ROW 1: PICK-UP LOCATION (PILL SHAPE WITH BOLD TEXT)          */}
        {/* ============================================================ */}
        <div
          className={`relative transition-[opacity,transform] duration-500 ${
            isHeroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
          style={{ zIndex: isLocationOpen ? 60 : 20 }}
          ref={locationRef}
        >
          <label
            htmlFor={locationInputId}
            className="block text-xs sm:text-sm font-bold text-white mb-1.5 select-none tracking-wide"
          >
            {isAr ? "موقع الاستلام" : "Pick-up Location"}
          </label>
          <div
            className={`h-12 w-full rounded-full bg-white px-4 sm:px-5 flex items-center justify-between border transition-all duration-200 shadow-sm cursor-text ${
              isLocationOpen
                ? "border-[#14532D] ring-4 ring-[#14532D]/15 shadow-md"
                : "border-slate-200 hover:border-slate-300 hover:shadow"
            }`}
          >
            <input
              id={locationInputId}
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={locationQuery}
              placeholder={isAr ? "المطار، المدينة أو العنوان" : "Airport, city or address"}
              onFocus={(e) => {
                setIsLocationOpen(true);
                setIsCalendarOpen(false);
                if (window.matchMedia("(pointer: fine)").matches) e.target.select();
              }}
              onPointerDown={(event) => {
                if (event.pointerType === "touch" && document.activeElement === event.currentTarget) {
                  event.preventDefault();
                  event.currentTarget.blur();
                }
              }}
              onClick={() => setIsLocationOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") closeLocation();
                if (event.key === "Enter" && isLocationOpen && compactCalendar) {
                  event.preventDefault();
                  event.currentTarget.blur();
                }
              }}
              onChange={(e) => {
                setLocationQuery(e.target.value);
                setSelectedStation(null);
                setIsLocationOpen(true);
              }}
              className="min-w-0 flex-1 bg-transparent text-base sm:text-sm font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none truncate"
            />

            {locationQuery ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLocationQuery("");
                  setSelectedStation(null);
                  setIsLocationOpen(true);
                  const el = document.getElementById(locationInputId);
                  el?.focus();
                }}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer shrink-0"
                aria-label="Clear location"
              >
                <RevixIcon name="close" size={15} />
              </button>
            ) : (
              <div className="text-[#14532D] shrink-0">
                <RevixIcon name="search" size={18} />
              </div>
            )}
          </div>

          {isLocationOpen && (
            <div
              onMouseDown={(e) => {
                // Prevent input blur when clicking inside dropdown on desktop
                e.preventDefault();
              }}
              className="absolute top-full inset-x-0 z-[9999] mt-2 w-full rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-xl"
            >
              {isSearchingStations ? (
                <div className="p-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2.5">
                  <RevixIcon name="clock" size={15} className="animate-spin text-[#14532D]" />
                  <span>{isAr ? "جاري البحث عن المحطات..." : "Searching stations…"}</span>
                </div>
              ) : filteredStations.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  {isAr ? "لم يتم العثور على نتائج" : "No matching locations found."}
                </div>
              ) : (
                <ul
                  onTouchStart={() => {
                    // When user starts scrolling the list on mobile, blur the input to hide virtual keyboard
                    // while keeping the dropdown list open and interactive!
                    const inputEl = document.getElementById(locationInputId);
                    if (document.activeElement === inputEl) {
                      inputEl?.blur();
                    }
                  }}
                  className="max-h-[min(170px,30dvh)] sm:max-h-[230px] overflow-y-auto overflow-x-hidden overscroll-contain py-1.5 space-y-1"
                >
                  {filteredStations.map((station) => {
                    const stationIdentity =
                      station.id ||
                      station.branchId ||
                      `${station.companyId || ""}:${station.code}:${station.fullLabel}`;
                    const selectedIdentity = selectedStation
                      ? selectedStation.id ||
                        selectedStation.branchId ||
                        `${selectedStation.companyId || ""}:${selectedStation.code}:${selectedStation.fullLabel}`
                      : null;
                    const isSelected = selectedIdentity === stationIdentity;
                    return (
                      <li
                        key={stationIdentity}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectStation(station)}
                        className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm cursor-pointer transition-all duration-150 ${
                          isSelected
                            ? "bg-emerald-50/90 text-[#14532D] font-bold shadow-2xs"
                            : "text-slate-800 hover:bg-slate-50 hover:text-slate-950 font-semibold"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-150">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                              isSelected
                                ? "bg-[#14532D] text-white shadow-2xs"
                                : "bg-slate-100 text-slate-600 group-hover:bg-emerald-100 group-hover:text-[#14532D]"
                            }`}
                          >
                            <RevixIcon name="plane" size={14} />
                          </div>
                          <div className="flex flex-col text-start truncate">
                            <span className="text-slate-900 font-bold truncate">
                              {cleanStationName(
                                (isAr && station.nameAr) ||
                                  station.fullLabel ||
                                  station.address ||
                                  station.name
                              )}
                            </span>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#14532D] text-white flex items-center justify-center shrink-0 ms-2 animate-revix-date-pop">
                            <RevixIcon name="check" size={12} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* ============================================================ */}
        {/* ROW 2: 4 PILLS (PICK-UP DATE, TIME, RETURN DATE, TIME)       */}
        {/* Responsive grid: 2 columns on mobile, 12 on tablet/desktop    */}
        {/* ============================================================ */}
        <div
          className={`relative transition-[opacity,transform] duration-500 ${
            isHeroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
          style={{ zIndex: (isCalendarOpen || isPickupTimeOpen || isDropoffTimeOpen) ? 60 : 15 }}
          ref={calendarRef}
        >
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2.5 sm:gap-3">
            {/* 1. PICK-UP DATE (col-span-4 sm:col-span-4) */}
            <div className="col-span-4 sm:col-span-4">
              <span className="block text-xs sm:text-sm font-bold text-white mb-1.5 select-none tracking-wide">
                {isAr ? "تاريخ الاستلام" : "Pick-up Date"}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (isCalendarOpen) {
                    closeCalendarWithAnimation();
                  } else {
                    setActiveDateTarget("pickup");
                    setIsCalendarOpen(true);
                    setIsLocationOpen(false);
                    setIsPickupTimeOpen(false);
                    setIsDropoffTimeOpen(false);
                    setIsCountryOpen(false);
                  }
                }}
                className={`h-12 w-full rounded-full bg-white px-3.5 sm:px-5 flex items-center justify-between shadow-sm hover:bg-slate-50 transition-all duration-200 cursor-pointer border ${
                  isCalendarOpen
                    ? "border-[#14532D] ring-4 ring-[#14532D]/15 shadow-md"
                    : "border-slate-200 hover:border-slate-300 hover:shadow"
                }`}
              >
                <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {dateRange.startDate ? formatDisplayDate(dateRange.startDate, locale) : (isAr ? "من" : "From")}
                </span>
                <div className={`shrink-0 ms-1.5 sm:ms-2 transition-colors ${isCalendarOpen ? "text-[#14532D]" : "text-slate-400"}`}>
                  <RevixIcon name="calendar" size={17} />
                </div>
              </button>
            </div>

            {/* 2. PICK-UP TIME (col-span-2 sm:col-span-2) */}
            <div className="col-span-2 sm:col-span-2 relative" ref={pickupTimeRef}>
              <span className="block text-xs sm:text-sm font-bold text-white mb-1.5 select-none tracking-wide">
                {isAr ? "الوقت" : "Time"}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (isPickupTimeOpen) {
                    closePickupTimeWithAnimation();
                  } else {
                    setIsPickupTimeOpen(true);
                    setIsCalendarOpen(false);
                    setIsLocationOpen(false);
                    setIsDropoffTimeOpen(false);
                    setIsCountryOpen(false);
                  }
                }}
                className={`h-12 w-full rounded-full bg-white px-2.5 sm:px-4 flex items-center justify-between shadow-sm hover:bg-slate-50 transition-all duration-200 cursor-pointer border ${
                  isPickupTimeOpen
                    ? "border-[#14532D] ring-4 ring-[#14532D]/15 shadow-md"
                    : "border-slate-200 hover:border-slate-300 hover:shadow"
                }`}
              >
                <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {pickupTime}
                </span>
                <div className={`shrink-0 ms-1 transition-colors ${isPickupTimeOpen ? "text-[#14532D]" : "text-slate-400"}`}>
                  <RevixIcon name="clock" size={15} />
                </div>
              </button>

              {/* Time Dropdown (opens downwards directly under the Time input) */}
              {isPickupTimeOpen && (
                <div
                  style={{ transformOrigin: "top center" }}
                  className={`absolute top-full mt-2 start-0 z-[9999] max-h-[220px] w-[140px] overflow-y-auto overflow-x-hidden rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-sm ${
                    isPickupTimeClosing ? "animate-fluid-drop-exit-down" : "animate-fluid-drop-down"
                  }`}
                >
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = slot.value === pickupTime;
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectPickupTime(slot.value);
                        }}
                        className={`group flex w-full items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors duration-150 ${
                          isSelected
                            ? "bg-emerald-50 text-[#14532D] font-bold shadow-2xs"
                            : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                        }`}
                      >
                        <span>{slot.simple}</span>
                        {isSelected && (
                          <div className="animate-revix-date-pop text-[#14532D]">
                            <RevixIcon name="check" size={14} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. RETURN DATE (col-span-4 sm:col-span-4) */}
            <div className="col-span-4 sm:col-span-4">
              <span className="block text-xs sm:text-sm font-bold text-white mb-1.5 select-none tracking-wide">
                {isAr ? "تاريخ الإرجاع" : "Return Date"}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (isCalendarOpen) {
                    closeCalendarWithAnimation();
                  } else {
                    setActiveDateTarget("dropoff");
                    setIsCalendarOpen(true);
                    setIsLocationOpen(false);
                    setIsPickupTimeOpen(false);
                    setIsDropoffTimeOpen(false);
                    setIsCountryOpen(false);
                  }
                }}
                className={`h-12 w-full rounded-full bg-white px-3.5 sm:px-5 flex items-center justify-between shadow-sm hover:bg-slate-50 transition-all duration-200 cursor-pointer border ${
                  isCalendarOpen
                    ? "border-[#14532D] ring-4 ring-[#14532D]/15 shadow-md"
                    : "border-slate-200 hover:border-slate-300 hover:shadow"
                }`}
              >
                <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {dateRange.endDate ? formatDisplayDate(dateRange.endDate, locale) : (isAr ? "إلى" : "To")}
                </span>
                <div className={`shrink-0 ms-1.5 sm:ms-2 transition-colors ${isCalendarOpen ? "text-[#14532D]" : "text-slate-400"}`}>
                  <RevixIcon name="calendar" size={17} />
                </div>
              </button>
            </div>

            {/* 4. RETURN TIME (col-span-2 sm:col-span-2) */}
            <div className="col-span-2 sm:col-span-2 relative" ref={dropoffTimeRef}>
              <span className="block text-xs sm:text-sm font-bold text-white mb-1.5 select-none tracking-wide">
                {isAr ? "الوقت" : "Time"}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (isDropoffTimeOpen) {
                    closeDropoffTimeWithAnimation();
                  } else {
                    setIsDropoffTimeOpen(true);
                    setIsCalendarOpen(false);
                    setIsLocationOpen(false);
                    setIsPickupTimeOpen(false);
                    setIsCountryOpen(false);
                  }
                }}
                className={`h-12 w-full rounded-full bg-white px-2.5 sm:px-4 flex items-center justify-between shadow-sm hover:bg-slate-50 transition-all duration-200 cursor-pointer border ${
                  isDropoffTimeOpen
                    ? "border-[#14532D] ring-4 ring-[#14532D]/15 shadow-md"
                    : "border-slate-200 hover:border-slate-300 hover:shadow"
                }`}
              >
                <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {dropoffTime}
                </span>
                <div className={`shrink-0 ms-1 transition-colors ${isDropoffTimeOpen ? "text-[#14532D]" : "text-slate-400"}`}>
                  <RevixIcon name="clock" size={15} />
                </div>
              </button>

              {/* Time Dropdown (opens downwards directly under the Time input) */}
              {isDropoffTimeOpen && (
                <div
                  style={{ transformOrigin: "top center" }}
                  className={`absolute top-full mt-2 end-0 z-[9999] max-h-[220px] w-[140px] overflow-y-auto overflow-x-hidden rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-sm ${
                    isDropoffTimeClosing ? "animate-fluid-drop-exit-down" : "animate-fluid-drop-down"
                  }`}
                >
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = slot.value === dropoffTime;
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectDropoffTime(slot.value);
                        }}
                        className={`group flex w-full items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors duration-150 ${
                          isSelected
                            ? "bg-emerald-50 text-[#14532D] font-bold shadow-2xs"
                            : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                        }`}
                      >
                        <span>{slot.simple}</span>
                        {isSelected && (
                          <div className="animate-revix-date-pop text-[#14532D]">
                            <RevixIcon name="check" size={14} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Centralized Balanced Calendar Popover OPENS DOWNWARDS UNDER THE INPUTS */}
          {isCalendarOpen && (compactCalendar ? createPortal(
            <div className="fixed inset-0 z-[10000] flex items-end justify-center bg-slate-950/45 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <div ref={mobileCalendarRef} className="w-full max-w-md max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-2xl">
                <BookingCalendarPicker value={dateRange} onChange={handleCalendarChange} onConfirm={handleCalendarConfirm} onClose={closeCalendarWithAnimation} />
              </div>
            </div>,
            document.body,
          ) : (
            <div className="absolute top-full mt-2 inset-x-0 z-[9999] flex justify-center pointer-events-none">
              <div
                style={{ transformOrigin: "top center" }}
                className={`pointer-events-auto w-[calc(100vw-32px)] max-w-[580px] shadow-2xl ${
                  isCalendarClosing ? "animate-fluid-drop-exit-down" : "animate-fluid-drop-down"
                }`}
              >
                <BookingCalendarPicker
                  value={dateRange}
                  onChange={handleCalendarChange}
                  onConfirm={handleCalendarConfirm}
                  onClose={closeCalendarWithAnimation}
                  className={isCalendarClosing ? "animate-revix-calendar-exit" : "animate-revix-calendar"}
                />
              </div>
            </div>
          ))}
        </div>

        {/* ============================================================ */}
        {/* ROW 3: I LIVE IN & DRIVER AGE (1 ROW WHEN CHECKED, 2 ON MOBILE IF STEPPER OPEN) */}
        {/* ============================================================ */}
        <div
          className={`w-full flex justify-between text-xs sm:text-[13px] select-none pt-0.5 relative transition-[opacity,transform] duration-500 ${
            isAgeBetween30And65
              ? "flex-row items-center flex-nowrap gap-2"
              : "flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3"
          } ${
            isHeroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
          style={{ zIndex: isCountryOpen ? 26 : 3 }}
        >
          {/* Left: Country of Residence */}
          <div className="relative shrink-0 min-w-0" ref={countryRef} style={{ zIndex: isCountryOpen ? 30 : 1 }}>
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => {
                if (isCountryOpen) {
                  closeCountryWithAnimation();
                } else {
                  setIsCountryOpen(true);
                  setIsLocationOpen(false);
                  setIsCalendarOpen(false);
                  setIsPickupTimeOpen(false);
                  setIsDropoffTimeOpen(false);
                }
              }}
              className="inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-[13px] text-white hover:text-emerald-300 transition-colors cursor-pointer py-1 truncate max-w-full"
            >
              <span className="text-slate-200 font-medium whitespace-nowrap">{isAr ? "أنا مقيم في:" : "I live in:"}</span>
              <span className="font-extrabold text-white flex items-center gap-1 sm:gap-1.5 truncate">
                <CountryFlag
                  countryCode={selectedCountry.code}
                  width={18}
                  height={13}
                  className="shadow-2xs rounded-[2px] shrink-0"
                />
                <span className="underline decoration-dotted underline-offset-4 truncate max-w-[85px] sm:max-w-none">
                  {isAr ? selectedCountry.nameAr : selectedCountry.name}
                </span>
              </span>
              <RevixIcon name="chevron-down" size={13} className="text-slate-300 ms-0.5 shrink-0" />
            </button>

            {/* Comprehensive Searchable Country Modal Dropdown (Matches Currency Selector UI & Fluid Droplet Physics) */}
            {isCountryOpen && (
              <div
                style={{ transformOrigin: isAr ? "bottom right" : "bottom left" }}
                className={`absolute bottom-full mb-2 start-0 z-[9999] flex flex-col w-[320px] sm:w-[380px] max-w-[92vw] max-h-[380px] rounded-2xl border border-slate-200/90 bg-white shadow-2xl ring-1 ring-black/10 backdrop-blur-md overflow-hidden ${
                  isCountryClosing ? "animate-fluid-drop-exit-up" : "animate-fluid-drop-up"
                }`}
              >
                {/* Header: 🌐 SELECT RESIDENCE COUNTRY | [Count Available] */}
                <div className="flex items-center justify-between border-b border-slate-100 px-4 pt-3.5 pb-2.5 bg-slate-50/60 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 text-[#14532D]">
                      <RevixIcon name="globe-2" size={15} className="text-[#14532D]" />
                    </span>
                    <h3 className="text-[13px] font-black uppercase tracking-wider text-slate-900">
                      {isAr ? "دولة الإقامة" : "RESIDENCE COUNTRY"}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-bold text-slate-600">
                      {COUNTRIES.length} {isAr ? "دولة" : "Available"}
                    </span>
                    <button
                      type="button"
                      onClick={closeCountryWithAnimation}
                      aria-label={isAr ? "إغلاق" : "Close"}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      <RevixIcon name="close" size={15} />
                    </button>
                  </div>
                </div>

                {/* Search Input Bar */}
                <div className="p-2.5 pb-2 border-b border-slate-100/80 shrink-0">
                  <div className="relative flex items-center">
                    <RevixIcon
                      name="search"
                      size={14}
                      className={`absolute ${
                        isAr ? "right-3" : "left-3"
                      } text-slate-400 pointer-events-none`}
                    />
                    <input
                      ref={countrySearchInputRef}
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder={
                        isAr
                          ? "ابحث عن الدولة..."
                          : "Search country..."
                      }
                      className={`w-full h-9 rounded-xl border border-slate-200 bg-slate-50/70 ${
                        isAr ? "pr-8 pl-8" : "pl-8 pr-8"
                      } text-xs sm:text-[13px] font-medium text-slate-900 placeholder:text-slate-400 transition-all focus:border-[#14532D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]/15`}
                    />
                    {countrySearch && (
                      <button
                        type="button"
                        onClick={() => setCountrySearch("")}
                        className={`absolute ${
                          isAr ? "left-2.5" : "right-2.5"
                        } text-slate-400 hover:text-slate-600 cursor-pointer p-0.5`}
                      >
                        <RevixIcon name="close" size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Scrollable Countries List */}
                <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-3">
                  {/* SECTION 1: TOP COUNTRIES */}
                  {topCountriesList.length > 0 && (
                    <div>
                      <div className="px-1 pb-1 text-[10.5px] font-extrabold tracking-wider uppercase text-slate-400">
                        {isAr ? "الوجهات والدول الأكثر اختياراً" : "TOP DESTINATIONS & COUNTRIES"}
                      </div>
                      <div className="space-y-1">
                        {topCountriesList.map((c) => {
                          const isSelected = c.code === selectedCountry.code;
                          const isJustSelected = justSelectedCountryCode === c.code;
                          return (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => handleSelectCountry(c)}
                              className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-start transition-all cursor-pointer ${
                                isJustSelected
                                  ? "border-2 border-[#14532D] bg-[#F0FDF4] shadow-xs animate-revix-selected-ping"
                                  : isSelected
                                  ? "border-2 border-[#14532D] bg-[#F0FDF4] shadow-xs"
                                  : "border border-slate-200/60 bg-white hover:border-[#14532D]/30 hover:bg-slate-50/80"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <CountryFlag
                                  countryCode={c.code}
                                  width={22}
                                  height={15}
                                  className="shadow-2xs rounded-[2px] shrink-0"
                                />
                                <div className="flex items-center min-w-0">
                                  <span
                                    className={`text-xs sm:text-[13px] font-bold truncate ${
                                      isSelected || isJustSelected
                                        ? "text-[#14532D]"
                                        : "text-slate-900 group-hover:text-[#14532D]"
                                    }`}
                                  >
                                    {isAr ? c.nameAr : c.name}
                                  </span>
                                </div>
                              </div>
                              {(isSelected || isJustSelected) && (
                                <div className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#14532D] text-white shrink-0 animate-revix-date-pop">
                                  <RevixIcon name="check" size={11} />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SECTION 2: ALL COUNTRIES (OR FILTERED) */}
                  {allOtherCountriesList.length > 0 && (
                    <div>
                      <div className="px-1 pb-1 text-[10.5px] font-extrabold tracking-wider uppercase text-slate-400">
                        {countrySearch.trim()
                          ? (isAr ? "نتائج البحث" : "SEARCH RESULTS")
                          : (isAr ? "جميع الدول" : "ALL COUNTRIES")}
                      </div>
                      <div className="space-y-1">
                        {allOtherCountriesList.map((c) => {
                          const isSelected = c.code === selectedCountry.code;
                          const isJustSelected = justSelectedCountryCode === c.code;
                          return (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => handleSelectCountry(c)}
                              className={`group flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-start transition-all cursor-pointer ${
                                isJustSelected
                                  ? "border-2 border-[#14532D] bg-[#F0FDF4] shadow-xs animate-revix-selected-ping"
                                  : isSelected
                                  ? "border-2 border-[#14532D] bg-[#F0FDF4] shadow-xs"
                                  : "border border-slate-200/60 bg-white hover:border-[#14532D]/30 hover:bg-slate-50/80"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <CountryFlag
                                  countryCode={c.code}
                                  width={22}
                                  height={15}
                                  className="shadow-2xs rounded-[2px] shrink-0"
                                />
                                <div className="flex items-center min-w-0">
                                  <span
                                    className={`text-xs sm:text-[13px] font-bold truncate ${
                                      isSelected || isJustSelected
                                        ? "text-[#14532D]"
                                        : "text-slate-900 group-hover:text-[#14532D]"
                                    }`}
                                  >
                                    {isAr ? c.nameAr : c.name}
                                  </span>
                                </div>
                              </div>
                              {(isSelected || isJustSelected) && (
                                <div className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#14532D] text-white shrink-0 animate-revix-date-pop">
                                  <RevixIcon name="check" size={11} />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Empty state */}
                  {filteredCountries.length === 0 && (
                    <div className="py-6 text-center text-xs text-slate-500">
                      {isAr ? "لم يتم العثور على نتائج" : "No matching countries found."}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Driver Age Checkbox + Interactive Age Stepper when unchecked */}
          <div className="flex min-w-0 items-center justify-end gap-1 sm:gap-3 ms-auto shrink-0">
            {/* Stepper appears when unchecked matching uploaded reference image */}
            {!isAgeBetween30And65 && (
              <div
                className="flex h-7 sm:h-8 shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-1 sm:px-2.5 shadow-sm animate-in fade-in zoom-in-95 duration-150"
              >
                <span className="hidden text-[10px] font-extrabold uppercase text-slate-500 tracking-wider select-none sm:inline">
                  {isAr ? "العمر" : "AGE"}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setCustomDriverAge((prev) => Math.max(18, prev - 1));
                  }}
                  className="w-4.5 h-4.5 sm:w-5 sm:h-5 rounded bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                  aria-label="Decrease age"
                >
                  −
                </button>
                <span className="text-[11px] sm:text-xs font-black text-slate-900 min-w-[18px] text-center select-none">
                  {customDriverAge}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setCustomDriverAge((prev) => Math.min(99, prev + 1));
                  }}
                  className="w-4.5 h-4.5 sm:w-5 sm:h-5 rounded bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center font-bold text-xs transition-colors cursor-pointer"
                  aria-label="Increase age"
                >
                  +
                </button>
              </div>
            )}

            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsAgeBetween30And65((p) => !p)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsAgeBetween30And65((p) => !p);
                }
              }}
              className="inline-flex min-w-0 items-center gap-1 sm:gap-2 text-[11px] sm:text-[13px] font-bold text-white cursor-pointer select-none py-1 px-0.5 sm:px-1 rounded-md hover:text-emerald-300 transition-colors whitespace-nowrap"
            >
              <span
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded flex items-center justify-center transition-colors shrink-0 ${
                  isAgeBetween30And65
                    ? "bg-[#14532D] text-white ring-1 ring-emerald-300"
                    : "bg-white/20 border border-white/40"
                }`}
              >
                {isAgeBetween30And65 && <RevixIcon name="check" size={10} className="text-white" />}
              </span>
              <span className="whitespace-nowrap">
                {isAr ? "عمر السائق 30-65؟" : "Driver's age 30–65?"}
              </span>
              <RevixIcon name="info" size={13} className="text-slate-300 shrink-0" />
            </div>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-300 bg-rose-950/90 px-4 py-2.5 text-xs font-bold text-rose-100 flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150"
          >
            <RevixIcon name="info" size={16} className="text-rose-300 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* ============================================================ */}
        {/* ROW 4: FIND YOUR CAR BUTTON (MATCHING MOCKUP IN BRAND COLOR) */}
        {/* ============================================================ */}
        <button
          type="submit"
          className={`w-full h-12 sm:h-13 rounded-full bg-[#14532D] hover:bg-[#0f3d20] active:scale-[0.99] text-white font-black text-sm sm:text-base tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-lg hover:shadow-2xl hover:shadow-emerald-950/40 hover:-translate-y-0.5 transition-all duration-500 delay-400 cursor-pointer mt-1 relative ${
            isHeroReady ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
          style={{ zIndex: 1 }}
        >
          <RevixIcon name="search" size={18} />
          <span>{isAr ? "ابحث عن سيارتك" : "FIND YOUR CAR"}</span>
        </button>
      </form>
    </div>
  );
}

export default BookingSearchWidget;
