"use client";

import React, { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { RevixIcon, type RevixIconName } from "@storefront/components/ui/RevixIcons";
import { useCurrency } from "@storefront/lib/currency/CurrencyContext";
import { resolveDepositTier, getDepositTierLabel } from "@storefront/lib/currency/depositTiers";
import type { FilterState, AvailableFilters, VehicleFleetItem, DepositTierFilter } from "./types";

export interface SearchResultsFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset?: () => void;
  availableFilters?: AvailableFilters;
  vehicles?: VehicleFleetItem[];
  className?: string;
  hideHeader?: boolean;
}

interface FilterOption {
  value: string;
  label: string;
  count: number;
  badge?: string;
}

interface FilterSectionProps {
  title: string;
  iconName: RevixIconName;
  options: FilterOption[];
  activeValue?: string;
  onSelect: (val: string) => void;
  defaultOpen?: boolean;
}

/**
 * World-class Accordion Section with smooth hover, clean facet check rows, and live count badges
 */
function FilterSection({
  title,
  iconName,
  options,
  activeValue,
  onSelect,
  defaultOpen = true,
}: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (!options || options.length === 0) return null;

  const isAnyActive = Boolean(activeValue && activeValue !== "All" && activeValue !== "ALL");

  return (
    <div className="border-b border-slate-100 last:border-b-0 py-0.5">
      {/* Section Header Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#F3F7F4]/80 transition-colors text-start group cursor-pointer select-none"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 shrink-0 ${
              isAnyActive
                ? "bg-[#EDF4EF] text-[#14532D] shadow-2xs"
                : "bg-slate-100/80 text-slate-500 group-hover:bg-[#EDF4EF] group-hover:text-[#14532D]"
            }`}
          >
            <RevixIcon name={iconName} size={15} />
          </div>
          <span
            className={`text-[13.5px] font-bold tracking-tight transition-colors duration-200 ${
              isAnyActive
                ? "text-[#14532D]"
                : "text-slate-800 group-hover:text-[#14532D]"
            }`}
          >
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <RevixIcon
            name="chevron-down"
            size={14}
            className={`transition-all duration-300 ease-in-out ${
              isOpen
                ? "rotate-180 text-[#14532D]"
                : "text-slate-400 group-hover:text-[#14532D]"
            }`}
          />
        </div>
      </button>

      {/* Smooth GPU Collapsible Grid (Animates height & opacity on BOTH open & close) */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
          isOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-1.5 pt-1 pb-2.5 space-y-1">
            {options.map((opt) => {
              const isSelected = activeValue === opt.value;

              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSelect(opt.value)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] transition-all duration-150 cursor-pointer group ${
                    isSelected
                      ? "bg-[#EDF4EF] text-[#14532D] font-bold shadow-2xs"
                      : "text-slate-700 hover:bg-[#F3F7F4] hover:text-slate-950 font-medium"
                  }`}
                >
                  {/* Left: Custom Checkbox + Label */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? "bg-[#14532D] border-[#14532D] text-white shadow-2xs"
                          : "border-slate-300 bg-white group-hover:border-[#14532D]/70"
                      }`}
                    >
                      {isSelected && (
                        <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <span className="truncate">{opt.label}</span>
                  </div>

                  {/* Right: Badge (e.g. Popular) + Vehicle Count */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100/90 text-emerald-800">
                        {opt.badge}
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-full transition-colors ${
                        isSelected
                          ? "bg-white text-[#14532D] font-bold shadow-2xs"
                          : "bg-slate-100 text-slate-500 group-hover:bg-slate-200/60"
                      }`}
                    >
                      {opt.count}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SearchResultsFilters({
  filters,
  onChange,
  onReset,
  availableFilters,
  vehicles = [],
  className = "",
  hideHeader = false,
}: SearchResultsFiltersProps) {
  const isAr = useLocale() === "ar";
  const { rates } = useCurrency();
  const t = (en: string, ar: string) => (isAr ? ar : en);

  // 1. Strictly derive unique categories from returned vehicles / availableFilters
  const categoryOptions = useMemo<FilterOption[]>(() => {
    const counts: Record<string, number> = {};
    vehicles.forEach((v) => {
      const cat = v.category;
      if (cat) counts[cat] = (counts[cat] || 0) + 1;
    });

    const categoriesFromData = new Set<string>();
    if (availableFilters?.categories?.length) {
      availableFilters.categories.forEach((c) => categoriesFromData.add(c));
    }
    Object.keys(counts).forEach((c) => categoriesFromData.add(c));

    // Include active category if set
    if (filters.category && filters.category !== "All" && filters.category !== "ALL") {
      categoriesFromData.add(filters.category);
    }

    if (categoriesFromData.size === 0) {
      ["Compact SUV", "Small", "Standard", "SUV", "Luxury", "Economy"].forEach((c) => categoriesFromData.add(c));
    }

    // Return categories
    return Array.from(categoriesFromData)
      .sort((a, b) => a.localeCompare(b))
      .map((cat) => ({
        value: cat,
        label: cat,
        count: counts[cat] || 0,
      }));
  }, [vehicles, availableFilters?.categories, filters.category]);

  // 2. Strictly derive unique seats from returned vehicles / availableFilters
  const seatOptions = useMemo<FilterOption[]>(() => {
    const counts: Record<number, number> = {};
    vehicles.forEach((v) => {
      const seatVal = v.specs?.seats !== undefined ? Number(v.specs.seats) : null;
      if (seatVal !== null && !isNaN(seatVal) && seatVal > 0) {
        counts[seatVal] = (counts[seatVal] || 0) + 1;
      }
    });

    const seatNumbers = new Set<number>();
    if (availableFilters?.seats?.length) {
      availableFilters.seats.forEach((s) => {
        const n = Number(s);
        if (!isNaN(n) && n > 0) seatNumbers.add(n);
      });
    }
    Object.keys(counts).forEach((s) => seatNumbers.add(Number(s)));

    // Include active seat if set
    if (filters.seats) {
      const activeN = Number(filters.seats);
      if (!isNaN(activeN)) seatNumbers.add(activeN);
    }

    if (seatNumbers.size === 0) {
      [2, 4, 5, 7].forEach((n) => seatNumbers.add(n));
    }

    return Array.from(seatNumbers)
      .sort((a, b) => a - b)
      .map((num) => ({
        value: String(num),
        label: isAr
          ? num === 2
            ? "مقعدان"
            : `${num} مقاعد`
          : `${num} Seats`,
        count: counts[num] || 0,
      }));
  }, [vehicles, availableFilters?.seats, filters.seats, isAr]);

  // 3. Strictly derive unique transmission options from returned vehicles / availableFilters
  const transmissionOptions = useMemo<FilterOption[]>(() => {
    const counts: Record<string, number> = {};
    vehicles.forEach((v) => {
      const trans = v.specs?.transmission;
      if (trans) counts[trans] = (counts[trans] || 0) + 1;
    });

    const transTypes = new Set<string>();
    if (availableFilters?.transmission?.length) {
      availableFilters.transmission.forEach((tr) => transTypes.add(tr));
    }
    Object.keys(counts).forEach((tr) => transTypes.add(tr));

    if (filters.transmission && filters.transmission !== "All" && filters.transmission !== "ALL") {
      transTypes.add(filters.transmission);
    }

    if (transTypes.size === 0) {
      ["Automatic", "Manual"].forEach((tr) => transTypes.add(tr));
    }

    return Array.from(transTypes)
      .filter((tr) => (counts[tr] || 0) > 0 || filters.transmission === tr)
      .map((tr) => {
        const isAuto = tr.toLowerCase() === "automatic";
        const label = isAr ? (isAuto ? "أوتوماتيك" : "يدوي") : isAuto ? "Automatic" : "Manual";
        return {
          value: tr,
          label,
          count: counts[tr] || 0,
        };
      });
  }, [vehicles, availableFilters?.transmission, filters.transmission, isAr]);

  // 4. Strictly derive Security Deposit tiers only if they exist in data
  const depositOptions = useMemo<FilterOption[]>(() => {
    const counts: Record<DepositTierFilter, number> = {
      ALL: vehicles.length,
      ZERO: 0,
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
    };

    vehicles.forEach((v) => {
      const tier = resolveDepositTier(v.securityDeposit, v.depositCurrency || v.currency, rates);
      counts[tier]++;
    });

    const options: FilterOption[] = [
      {
        value: "ZERO",
        label: t("Zero Deposit", "بدون وديعة"),
        count: counts.ZERO,
        badge: counts.ZERO > 0 ? t("Popular", "الأكثر طلباً") : undefined,
      },
      {
        value: "LOW",
        label: t("Low Deposit", "وديعة منخفضة"),
        count: counts.LOW,
      },
      {
        value: "MEDIUM",
        label: t("Medium Deposit", "وديعة متوسطة"),
        count: counts.MEDIUM,
      },
      {
        value: "HIGH",
        label: t("High Deposit", "وديعة مرتفعة"),
        count: counts.HIGH,
      },
    ];

    return options;
  }, [vehicles, rates, t]);

  // 5. Strictly derive Fuel types only if present in data
  const fuelOptions = useMemo<FilterOption[]>(() => {
    const counts: Record<string, number> = {};
    vehicles.forEach((v) => {
      const fuel = v.specs?.fuel;
      if (fuel) counts[fuel] = (counts[fuel] || 0) + 1;
    });

    const fuels = new Set<string>();
    if (availableFilters?.fuel?.length) {
      availableFilters.fuel.forEach((f) => fuels.add(f));
    }
    Object.keys(counts).forEach((f) => fuels.add(f));

    if (filters.fuel && filters.fuel !== "All" && filters.fuel !== "ALL") {
      fuels.add(filters.fuel);
    }

    if (fuels.size === 0) {
      ["Petrol", "Diesel", "Hybrid", "Electric"].forEach((f) => fuels.add(f));
    }

    return Array.from(fuels)
      .filter((f) => (counts[f] || 0) > 0 || filters.fuel === f)
      .map((f) => {
        let label = f;
        if (isAr) {
          const lower = f.toLowerCase();
          if (lower.includes("petrol") || lower.includes("gasoline")) label = "بنزين";
          else if (lower.includes("diesel")) label = "ديزل";
          else if (lower.includes("electric")) label = "كهرباء";
          else if (lower.includes("hybrid")) label = "هايبرد";
        }
        return {
          value: f,
          label,
          count: counts[f] || 0,
        };
      });
  }, [vehicles, availableFilters?.fuel, filters.fuel, isAr]);

  // 6. Strictly derive Doors only if present in data
  const doorOptions = useMemo<FilterOption[]>(() => {
    const counts: Record<number, number> = {};
    vehicles.forEach((v) => {
      const doors = v.specs?.doors !== undefined ? Number(v.specs.doors) : null;
      if (doors !== null && !isNaN(doors) && doors > 0) {
        counts[doors] = (counts[doors] || 0) + 1;
      }
    });

    const doorNumbers = new Set<number>();
    if (availableFilters?.doors?.length) {
      availableFilters.doors.forEach((d) => {
        const n = Number(d);
        if (!isNaN(n) && n > 0) doorNumbers.add(n);
      });
    }
    Object.keys(counts).forEach((d) => doorNumbers.add(Number(d)));

    if (filters.doors) {
      const activeD = Number(filters.doors);
      if (!isNaN(activeD)) doorNumbers.add(activeD);
    }

    if (doorNumbers.size === 0) {
      [2, 4, 5].forEach((n) => doorNumbers.add(n));
    }

    return Array.from(doorNumbers)
      .sort((a, b) => a - b)
      .map((num) => ({
        value: String(num),
        label: isAr
          ? num === 2
            ? "بابان"
            : `${num} أبواب`
          : `${num} Doors`,
        count: counts[num] || 0,
      }));
  }, [vehicles, availableFilters?.doors, filters.doors, isAr]);

  // 7. Air Conditioning count
  const acCount = useMemo(() => {
    return Math.max(1, vehicles.filter((v) => v.specs?.ac !== false).length);
  }, [vehicles]);

  // Active Filters Count
  const activeFiltersList = useMemo(() => {
    const list: Array<{ id: string; label: string; onRemove: () => void }> = [];

    if (filters.category && filters.category !== "All" && filters.category !== "ALL") {
      list.push({
        id: "category",
        label: `${t("Category", "الفئة")}: ${filters.category}`,
        onRemove: () => onChange({ ...filters, category: "All" }),
      });
    }

    if (filters.depositTier && filters.depositTier !== "ALL") {
      const depLabel = getDepositTierLabel(filters.depositTier, isAr ? "ar" : "en");

      list.push({
        id: "depositTier",
        label: depLabel,
        onRemove: () => onChange({ ...filters, depositTier: "ALL" }),
      });
    }

    if (filters.transmission && filters.transmission !== "All" && filters.transmission !== "ALL") {
      const trLabel =
        filters.transmission.toLowerCase() === "automatic"
          ? isAr
            ? "أوتوماتيك"
            : "Automatic"
          : isAr
          ? "يدوي"
          : "Manual";
      list.push({
        id: "transmission",
        label: trLabel,
        onRemove: () => onChange({ ...filters, transmission: "All" }),
      });
    }

    if (filters.seats) {
      const n = Number(filters.seats);
      list.push({
        id: "seats",
        label: isAr ? `${n} مقاعد` : `${n} Seats`,
        onRemove: () => onChange({ ...filters, seats: undefined }),
      });
    }

    if (filters.fuel && filters.fuel !== "All" && filters.fuel !== "ALL") {
      list.push({
        id: "fuel",
        label: filters.fuel,
        onRemove: () => onChange({ ...filters, fuel: undefined }),
      });
    }

    if (filters.doors) {
      list.push({
        id: "doors",
        label: isAr ? `${filters.doors} أبواب` : `${filters.doors} Doors`,
        onRemove: () => onChange({ ...filters, doors: undefined }),
      });
    }

    if (filters.acIncluded) {
      list.push({
        id: "acIncluded",
        label: t("Air conditioning", "تكييف هواء"),
        onRemove: () => onChange({ ...filters, acIncluded: false }),
      });
    }

    return list;
  }, [filters, onChange, isAr, t]);

  const activeCount = activeFiltersList.length;

  // Handlers
  const handleToggleCategory = (cat: string) => {
    onChange({
      ...filters,
      category: filters.category === cat ? "All" : cat,
    });
  };

  const handleToggleDepositTier = (tier: string) => {
    onChange({
      ...filters,
      depositTier:
        filters.depositTier === tier ? "ALL" : (tier as DepositTierFilter),
    });
  };

  const handleToggleTransmission = (val: string) => {
    onChange({
      ...filters,
      transmission: filters.transmission === val ? "All" : val,
    });
  };

  const handleToggleSeats = (seats: string) => {
    onChange({
      ...filters,
      seats: filters.seats === seats ? undefined : seats,
    });
  };

  const handleToggleFuel = (fuel: string) => {
    onChange({
      ...filters,
      fuel: filters.fuel === fuel ? undefined : fuel,
    });
  };

  const handleToggleDoors = (doors: string) => {
    onChange({
      ...filters,
      doors: filters.doors === doors ? undefined : doors,
    });
  };

  const handleToggleAC = () => {
    onChange({
      ...filters,
      acIncluded: !filters.acIncluded,
    });
  };

  return (
    <div
      aria-label={t("Filter results", "تصفية النتائج")}
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden ${className}`.trim()}
    >
      {/* 1. Header Bar (Hidden on Mobile Drawer where drawer header already exists) */}
      {!hideHeader && (
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-gradient-to-b from-white to-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#EDF4EF] text-[#14532D] flex items-center justify-center font-bold shadow-2xs">
              <RevixIcon name="filter" size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-extrabold text-slate-900 tracking-tight">
                  {t("Filters", "الفلاتر")}
                </h2>
                {activeCount > 0 && (
                  <span className="flex items-center justify-center h-5 px-2 rounded-full bg-[#14532D] text-white text-[11px] font-bold">
                    {activeCount}
                  </span>
                )}
              </div>
            </div>
          </div>

          {activeCount > 0 && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-bold text-[#14532D] hover:text-[#0C3920] hover:underline cursor-pointer transition-colors"
            >
              {t("Clear all", "إعادة ضبط")}
            </button>
          )}
        </div>
      )}

      {/* 2. Active Filter Chips Tray (Quick Remove) */}
      {activeCount > 0 && (
        <div className="p-3 bg-slate-50/80 border-b border-slate-100 flex flex-wrap gap-1.5 animate-in fade-in duration-150">
          {activeFiltersList.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onRemove}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-bold bg-[#EDF4EF] text-[#14532D] border border-[#14532D]/20 hover:bg-[#14532D] hover:text-white transition-all cursor-pointer group shadow-2xs"
            >
              <span>{item.label}</span>
              <span className="text-[12px] opacity-70 group-hover:opacity-100">✕</span>
            </button>
          ))}
        </div>
      )}

      {/* 3. Dynamic Filter Sections */}
      <div className="p-2 space-y-0.5">
        {/* Category (Strictly derived from data) */}
        {categoryOptions.length > 0 && (
          <FilterSection
            title={t("Vehicle category", "فئة السيارة")}
            iconName="car-front"
            options={categoryOptions}
            activeValue={filters.category}
            onSelect={handleToggleCategory}
            defaultOpen={true}
          />
        )}

        {/* Security Deposit (Strictly derived from data) */}
        {depositOptions.length > 0 && (
          <FilterSection
            title={t("Security deposit", "وديعة التأمين")}
            iconName="shield-check"
            options={depositOptions}
            activeValue={filters.depositTier}
            onSelect={handleToggleDepositTier}
            defaultOpen={false}
          />
        )}

        {/* Transmission (Strictly derived from data) */}
        {transmissionOptions.length > 0 && (
          <FilterSection
            title={t("Transmission", "ناقل الحركة")}
            iconName="transmission"
            options={transmissionOptions}
            activeValue={filters.transmission}
            onSelect={handleToggleTransmission}
            defaultOpen={false}
          />
        )}

        {/* Seats (STRICTLY derived from data - e.g. if 4 and 5 exist, ONLY 4 and 5 appear) */}
        {seatOptions.length > 0 && (
          <FilterSection
            title={t("Seats & Passengers", "عدد المقاعد والركاب")}
            iconName="car-seat"
            options={seatOptions}
            activeValue={filters.seats}
            onSelect={handleToggleSeats}
            defaultOpen={false}
          />
        )}

        {/* Fuel Type (Strictly derived from data) */}
        {fuelOptions.length > 0 && (
          <FilterSection
            title={t("Fuel type", "نوع الوقود")}
            iconName="gas-pump"
            options={fuelOptions}
            activeValue={filters.fuel}
            onSelect={handleToggleFuel}
            defaultOpen={false}
          />
        )}

        {/* Doors (Strictly derived from data) */}
        {doorOptions.length > 0 && (
          <FilterSection
            title={t("Car Doors", "عدد الأبواب")}
            iconName="car-front"
            options={doorOptions}
            activeValue={filters.doors}
            onSelect={handleToggleDoors}
            defaultOpen={false}
          />
        )}

        {/* Air Conditioning Guaranteed Toggle */}
        {acCount > 0 && (
          <div className="pt-2 pb-1 px-1">
            <button
              type="button"
              onClick={handleToggleAC}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer select-none text-start group ${
                filters.acIncluded
                  ? "bg-[#EDF4EF] border-[#14532D] shadow-2xs"
                  : "bg-slate-50/70 border-slate-200/90 hover:bg-[#F3F7F4] hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 shrink-0 ${
                    filters.acIncluded
                      ? "bg-[#14532D] text-white"
                      : "bg-white border border-slate-200 text-[#14532D] group-hover:bg-[#EDF4EF]"
                  }`}
                >
                  <RevixIcon name="ac" size={15} />
                </div>
                <div>
                  <span
                    className={`text-[12.5px] font-bold block transition-colors duration-200 ${
                      filters.acIncluded
                        ? "text-[#14532D]"
                        : "text-slate-800 group-hover:text-[#14532D]"
                    }`}
                  >
                    {t("Air conditioning", "تكييف هواء")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                    filters.acIncluded
                      ? "bg-white text-[#14532D] font-bold shadow-2xs"
                      : "bg-white border border-slate-200 text-slate-500"
                  }`}
                >
                  {acCount}
                </span>
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                    filters.acIncluded
                      ? "bg-[#14532D] border-[#14532D] text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {filters.acIncluded && (
                    <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
