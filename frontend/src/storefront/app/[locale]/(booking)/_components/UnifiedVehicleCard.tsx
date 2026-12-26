"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { useCurrency } from "@storefront/lib/currency/CurrencyContext";
import { DEFAULT_EXCHANGE_RATES } from "@storefront/lib/currency/currencies";
import { resolveDepositTier, getDepositTierLabel } from "@storefront/lib/currency/depositTiers";
import type { VehicleSpecs, VehicleSupplier } from "./types";
import { RentalTermsModal, type RentalTermItem } from "./RentalTermsModal";

export const DEFAULT_RENTAL_INCLUSIONS_EN = [
  "Collision Damage Waiver",
  "Theft protection",
  "24/7 Customer Support",
  "Unlimited mileage",
  "Third-Party Liability (TPL)",
  "Roadside Assistance 24/7",
  "Airport Surcharge Included",
  "Free cancellation up to 48h",
];

export const DEFAULT_RENTAL_INCLUSIONS_AR = [
  "تغطية تأمينية ضد الحوادث (CDW)",
  "حماية ضد السرقة",
  "خدمة عملاء على مدار الساعة 24/7",
  "كيلومترات مفتوحة غير محدودة",
  "تأمين ضد الغير والمسؤولية المدنية",
  "مساعدة على الطريق 24/7",
  "شامل رسوم خدمة المطار",
  "إلغاء مجاني حتى 48 ساعة قبل الموعد",
];

/**
 * Reusable Accessible Info Popover
 * - Theme: Revix Dark Emerald Night (#0B1E13) + Vibrant Green (#00D26A) accent
 * - NO YELLOW colors used anywhere
 * - Opens on click or hover, closes on click outside or Escape
 */
export interface InfoPopoverProps {
  title: string;
  description: string;
  iconClassName?: string;
  buttonAriaLabel?: string;
  align?: "center" | "start" | "end";
}

export function InfoPopover({
  title,
  description,
  iconClassName = "text-[#14532D] hover:text-[#00D26A]",
  buttonAriaLabel,
  align = "center",
}: InfoPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={popoverRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className={`inline-flex items-center justify-center p-0.5 rounded-full transition-colors cursor-pointer focus:outline-hidden ${iconClassName}`}
        aria-label={buttonAriaLabel || title}
        aria-expanded={isOpen}
      >
        <RevixIcon name="info" size={14} className="shrink-0" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          onClick={(e) => e.stopPropagation()}
          className={`absolute bottom-full mb-2.5 w-64 sm:w-72 rounded-xl bg-[#0B1E13] border border-emerald-800/80 p-3.5 shadow-2xl z-50 text-start animate-in fade-in zoom-in-95 duration-150 ${
            align === "start"
              ? "start-0"
              : align === "end"
              ? "end-0"
              : "left-1/2 -translate-x-1/2"
          }`}
        >
          {/* Arrow pointing down to info icon */}
          <div
            className={`absolute top-full -mt-[1px] border-solid border-t-[#0B1E13] border-t-6 border-x-transparent border-x-6 border-b-0 w-0 h-0 ${
              align === "start"
                ? "start-3"
                : align === "end"
                ? "end-3"
                : "left-1/2 -translate-x-1/2"
            }`}
          />

          {/* Title in brand luminous emerald green (#00D26A) - NO YELLOW */}
          <div className="text-[11px] font-black uppercase tracking-wider text-[#00D26A] mb-1">
            {title}
          </div>

          {/* Description text */}
          <p className="text-[12px] sm:text-[12.5px] font-normal leading-relaxed text-slate-200">
            {description}
          </p>
        </div>
      )}
    </div>
  );
}

export interface UnifiedVehicleCardProps {
  /**
   * "result"   = Search Results page mode (collapsible inclusions with Read More + Price & Select button)
   * "selected" = Extras & Checkout page mode (shows all inclusions full-width without Select button)
   */
  mode?: "result" | "selected";

  // Core vehicle identification
  id?: string;
  cardTitle?: string;
  title: string;
  category: string;
  imageSrc: string;
  imageAlt?: string;
  orSimilarText?: string;
  specs: VehicleSpecs;

  // Station & Policies
  locationName?: string;
  pickupStation?: string;
  pickupMode?: string;
  fuelPolicy?: string;

  // Badges & Inclusions
  badges?: string[];
  promotions?: Array<{ id?: string; name: string; description?: string }>;
  inclusions?: string[];
  collapsibleInclusions?: boolean;
  securityDeposit?: number;
  securityDepositPolicy?: string | null;
  depositSourceCurrency?: string;
  branchCurrency?: string;
  mileagePolicy?: string;
  mileage?: number | string | null;
  includedKmPerDay?: number | null;
  extraKmPrice?: number | null;
  excess?: number | null;

  // Custom tooltips & descriptions (e.g. from promo data)
  cancellationPolicyDescription?: string;
  instantConfirmationDescription?: string;
  vehicleCategoryDescription?: string;
  fuelPolicyDescription?: string;

  // Results mode specific props
  currency?: string;
  pricePerDay?: number;
  totalPrice?: number;
  durationDays?: number;
  selectButtonText?: string;
  onSelect?: (id: string) => void;
  supplier?: VehicleSupplier;
  rentalTerms?: RentalTermItem[];
  layoutVariant?: "responsive" | "desktop" | "tablet" | "mobile";

  // Selected mode specific props
  selectedExtra?: string | { name: string; quantity: number; totalPrice: number };
  footerNote?: string;

  className?: string;
}

export function UnifiedVehicleCard({
  mode = "selected",
  id,
  title,
  category,
  imageSrc,
  imageAlt,
  orSimilarText,
  specs,
  locationName,
  pickupStation,
  pickupMode,
  fuelPolicy,
  badges,
  promotions,
  inclusions,
  collapsibleInclusions,
  securityDeposit,
  securityDepositPolicy,
  depositSourceCurrency,
  branchCurrency,
  mileagePolicy,
  mileage,
  includedKmPerDay,
  extraKmPrice,
  excess,
  cancellationPolicyDescription,
  instantConfirmationDescription,
  vehicleCategoryDescription,
  fuelPolicyDescription,
  currency = "USD",
  pricePerDay,
  totalPrice,
  durationDays = 5,
  selectButtonText,
  onSelect,
  rentalTerms,
  selectedExtra,
  className = "",
}: UnifiedVehicleCardProps) {
  const locale = useLocale();
  const isAr = locale === "ar";

  // In results mode, inclusions are collapsible by default (+4 More benefits toggle)
  const isCollapsible = collapsibleInclusions ?? (mode === "result");
  const [showAllInclusions, setShowAllInclusions] = useState(false);
  const [isMobileDetailsOpen, setIsMobileDetailsOpen] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const hasRentalTerms = Array.isArray(rentalTerms) && rentalTerms.length > 0;

  // Resolved localized texts
  const resolvedOrSimilar = orSimilarText ?? (isAr ? "أو ما يماثلها" : "or similar");
  const resolvedBadges = badges ?? [];

  // Resolved Location
  const resolvedLocation =
    locationName || pickupStation || (isAr ? "غير محدد" : "Not specified");

  // Resolved Pickup Mode
  const resolvedPickupMode = pickupMode || (isAr ? "غير محدد" : "Not specified");

  // Clean Fuel Policy string (strip redundant "Fuel:" prefix if present)
  const rawFuelPolicy = fuelPolicy || (isAr ? "غير محدد" : "Not specified");
  const cleanFuelPolicy = rawFuelPolicy
    .replace(/^Fuel:\s*/i, "")
    .replace(/^سياسة الوقود:\s*/i, "")
    .trim();

  // Mileage allowance resolution
  const resolvedKmPerDay = (() => {
    const raw = mileage !== undefined && mileage !== null ? mileage : includedKmPerDay;
    if (raw !== undefined && raw !== null && raw !== "") {
      const num = Number(raw);
      if (!isNaN(num) && num > 0) return num;
    }
    const match = mileagePolicy?.match(/(\d+(?:\.\d+)?)/);
    return match ? Number(match[1]) : null;
  })();
  const isLimitedMileage = resolvedKmPerDay !== null && resolvedKmPerDay > 0;
  const days = durationDays || 1;
  const numIncludedKm = resolvedKmPerDay;
  const totalIncludedKm = numIncludedKm ? (numIncludedKm * days) : null;
  const rawExtraKmPrice = extraKmPrice ? Number(extraKmPrice) : null;

  // Comprehensive inclusions resolution — show exact inclusions configured on the vehicle
  const allInclusions = useMemo(() => {
    let list = inclusions && inclusions.length > 0 ? inclusions : [];
    if (isLimitedMileage) {
      list = list.filter((item) =>
        !/unlimited\s*mileage/i.test(item) &&
        !/كيلومترات\s*مفتوحة/i.test(item) &&
        !/مسافة\s*غير\s*محدودة/i.test(item)
      );
    }
    return list;
  }, [inclusions, isLimitedMileage]);

  // Collapsible display logic for results mode: show 6 total pills (including the deposit & mileage pills)
  const hasDepositPill = securityDeposit !== undefined && securityDeposit !== null;
  const initialItemsCount = hasDepositPill ? 4 : 5;
  const hasHiddenInclusions = isCollapsible && allInclusions.length > initialItemsCount;
  const displayedInclusions = isCollapsible && !showAllInclusions
    ? allInclusions.slice(0, initialItemsCount)
    : allInclusions;
  const hiddenCount = allInclusions.length - initialItemsCount;

  // Security deposit resolution (classified by USD value, displayed in customer's selected currency)
  const { selectedCurrency, rates, convertPrice } = useCurrency();
  const hasDepositConfigured = securityDeposit !== undefined && securityDeposit !== null;
  const rawDepositAmount = hasDepositConfigured ? Number(securityDeposit) : 0;
  const isZeroDeposit = hasDepositConfigured ? rawDepositAmount === 0 : false;
  const sourceBranchCurrency = (branchCurrency || depositSourceCurrency || "USD").toUpperCase();
  const sourceDepositCurrency = (depositSourceCurrency || branchCurrency || currency || "USD").toUpperCase();
  const displayCurrency = (selectedCurrency || currency || "USD").toUpperCase();

  const convertedExtraKmPrice = rawExtraKmPrice ? convertPrice(rawExtraKmPrice, sourceBranchCurrency) : null;
  const formattedExtraKmPrice = convertedExtraKmPrice !== null ? `${convertedExtraKmPrice} ${displayCurrency}` : null;

  const mileageLabel = isLimitedMileage
    ? (isAr ? `${numIncludedKm} كم/يوم (إجمالي ${totalIncludedKm?.toLocaleString()} كم)` : `${numIncludedKm} km/day (${totalIncludedKm?.toLocaleString()} km total)`)
    : (isAr ? "كيلومترات غير محدودة" : "Unlimited Mileage");

  const mileageTooltipTitle = isLimitedMileage
    ? (isAr ? `حد الكيلومترات المشمولة (${numIncludedKm} كم/يوم)` : `Included Mileage (${numIncludedKm} km/day)`)
    : (isAr ? "كيلومترات مفتوحة بدون حد أقصى" : "Unlimited Mileage Allowance");

  const mileageTooltipDesc = isLimitedMileage
    ? (isAr
        ? `المسافة المشمولة مجاناً: ${numIncludedKm} كم في اليوم (بإجمالي ${totalIncludedKm?.toLocaleString()} كم لكامل فترة الحجز ${days} ${days === 1 ? 'يوم' : 'أيام'}). ${formattedExtraKmPrice ? `أي مسافة إضافية تتجاوز الحد تُحسب بسعر ${formattedExtraKmPrice} لكل كم.` : ''}`
        : `Included free allowance: ${numIncludedKm} km per day (${totalIncludedKm?.toLocaleString()} km total for your ${days}-day rental). ${formattedExtraKmPrice ? `Additional kilometers are charged at ${formattedExtraKmPrice} per extra km.` : ''}`)
    : (isAr
        ? "استمتع بقيادة غير محدودة بدون أي رسوم إضافية على الكيلومترات المقطوعة طوال مدة الحجز."
        : "Enjoy unlimited driving with zero extra kilometer fees throughout your entire rental period.");

  // 1. Convert raw branch deposit to USD to classify tier (< 100 Low, 100..400 Medium, > 400 High)
  const rateSourceToUSD = rates[sourceDepositCurrency] || DEFAULT_EXCHANGE_RATES[sourceDepositCurrency] || 1;
  const depositInUSD = isZeroDeposit ? 0 : rawDepositAmount / rateSourceToUSD;

  // 2. Convert raw branch deposit to customer's selected currency for display
  const convertedDepositAmount = isZeroDeposit ? 0 : convertPrice(rawDepositAmount, sourceDepositCurrency);

  // Damage excess (نسبة التحمل) resolution
  const hasExcessConfigured = excess !== undefined && excess !== null && !isNaN(Number(excess));
  const rawExcessAmount = hasExcessConfigured ? Number(excess) : null;
  const convertedExcessAmount = rawExcessAmount !== null && rawExcessAmount > 0
    ? convertPrice(rawExcessAmount, sourceBranchCurrency)
    : rawExcessAmount;
  const excessLabel = rawExcessAmount === 0
    ? (isAr ? "بدون نسبة تحمل (Zero Excess)" : "Zero Excess")
    : (isAr ? `نسبة التحمل: ${convertedExcessAmount} ${displayCurrency}` : `Damage Excess: ${convertedExcessAmount} ${displayCurrency}`);
  const formattedDepositPrice = `${convertedDepositAmount} ${displayCurrency}`.trim();

  // 3. Determine tier label using the single canonical deposit resolver
  const depositTier = resolveDepositTier(rawDepositAmount, sourceDepositCurrency, rates);
  const depositTierEn = isZeroDeposit ? "Zero Deposit" : getDepositTierLabel(depositTier, "en");
  const depositTierAr = isZeroDeposit ? "بدون وديعة تأمين" : getDepositTierLabel(depositTier, "ar");

  const depositLabel = isZeroDeposit
    ? (isAr ? "بدون وديعة تأمين" : "Zero Deposit")
    : (isAr ? `${depositTierAr} : ${formattedDepositPrice}` : `${depositTierEn} : ${formattedDepositPrice}`);

  const depositTooltipTitle = isZeroDeposit
    ? (isAr ? "بدون وديعة تأمين (Zero Deposit)" : "Zero Security Deposit")
    : (isAr ? `${depositTierAr} (${formattedDepositPrice})` : `${depositTierEn} (${formattedDepositPrice})`);

  const basePolicyText = (securityDepositPolicy && securityDepositPolicy.trim())
    ? securityDepositPolicy.trim()
    : (isZeroDeposit
        ? (isAr ? "لا يتطلب هذا الحجز أي وديعة أو تجميد مبالغ على بطاقتك الائتمانية عند الاستلام." : "No security deposit or credit card hold required for this vehicle at pickup.")
        : (isAr ? "مبلغ تأمين مسترد بالكامل يتم تجميده أو استلامه كضمان عند استلام السيارة ويُعاد فور تسليمها بحالة سليمة وفقاً للشروط." : "Fully refundable security deposit held upon vehicle collection and released upon return in original condition."));

  const depositTooltipDesc = isZeroDeposit
    ? basePolicyText
    : (isAr
        ? `قيمة الوديعة المستردة: ${formattedDepositPrice} — ${basePolicyText}`
        : `Refundable Deposit Amount: ${formattedDepositPrice} — ${basePolicyText}`);

  // Localized fuel & transmission
  const resolvedCategory = useMemo(() => {
    const raw = (category || "").trim();
    const key = raw.toLowerCase();
    const mapEn: Record<string, string> = {
      "سيدان": "SEDAN",
      "دفع رباعي": "SUV",
      "اس يو في": "SUV",
      "اقتصادية": "ECONOMY",
      "هاتشباك": "HATCHBACK",
      "كروس أوفر": "CROSSOVER",
      "كروس اوفر": "CROSSOVER",
      "فان": "VAN",
      "ميني فان": "MINIVAN",
      "فاخرة": "LUXURY",
      "بيك أب": "PICKUP",
      "بيك اب": "PICKUP",
      "مدمجة": "COMPACT",
    };
    const mapAr: Record<string, string> = {
      sedan: "سيدان",
      suv: "دفع رباعي",
      economy: "اقتصادية",
      hatchback: "هاتشباك",
      crossover: "كروس أوفر",
      van: "فان",
      minivan: "ميني فان",
      luxury: "فاخرة",
      pickup: "بيك أب",
      compact: "مدمجة",
      fullsize: "حجم كبير",
      standard: "قياسية",
    };
    if (isAr) return mapAr[key] || raw;
    return mapEn[raw] || mapEn[key] || raw;
  }, [category, isAr]);

  const resolvedFuel = useMemo(() => {
    if (!isAr) return specs.fuel;
    if (specs.fuel === "Petrol") return "بنزين";
    if (specs.fuel === "Diesel") return "ديزل";
    if (specs.fuel === "Electric") return "كهرباء";
    if (specs.fuel === "Hybrid") return "هايبرد";
    return specs.fuel;
  }, [specs.fuel, isAr]);

  const resolvedTransmission = useMemo(() => {
    if (!isAr) return specs.transmission;
    if (specs.transmission === "Automatic") return "أوتوماتيك";
    if (specs.transmission === "Manual") return "يدوي";
    return specs.transmission;
  }, [specs.transmission, isAr]);

  const resolvedSuitcases = useMemo(() => {
    const raw = specs.suitcases;
    if (typeof raw === "number") {
      return isAr
        ? `تسع ${raw} شنط`
        : `Fits ${raw} ${raw === 1 ? "Bag" : "Bags"}`;
    }
    const match = String(raw).match(/\d+/);
    if (match) {
      const count = parseInt(match[0], 10);
      return isAr
        ? `تسع ${count} شنط`
        : `Fits ${count} ${count === 1 ? "Bag" : "Bags"}`;
    }
    if (!raw) return isAr ? "غير محدد" : "Not specified";
    if (!isAr) return String(raw);
    return String(raw)
      .replace(/(\d+)\s*Medium\s*Suitcases?/i, "$1 حقائب متوسطة")
      .replace(/(\d+)\s*Large\s*Suitcases?/i, "$1 حقائب كبيرة")
      .replace(/(\d+)\s*Small\s*Suitcases?/i, "$1 حقائب صغيرة");
  }, [specs.suitcases, isAr]);

  return (
    <article
      id={id ? `vehicle-${id}` : undefined}
      aria-labelledby={id ? `vehicle-${id}-title` : undefined}
      className={`group flex flex-col rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-2xs transition-all duration-200 hover:border-[#14532D]/30 ${className}`.trim()}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Main Vehicle Section: Media + Specs + Station Row + Badges (Header "Your selected vehicle" removed as requested) */}
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-start">
        {/* Shared image dimensions for results and selected vehicles. */}
        <div className="relative aspect-[2/1] sm:aspect-[16/10] w-full sm:w-[220px] lg:w-[260px] xl:w-[280px] shrink-0 overflow-hidden rounded-xl bg-[#edf4ef] border border-emerald-900/10 flex items-center justify-center">
          {imageSrc ? <Image
            src={imageSrc}
            alt={imageAlt || `${title} (${category})`}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 220px, (max-width: 1280px) 260px, 280px"
            className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
            priority={mode === "selected"}
          /> : <RevixIcon name="car-front" size={48} className="text-slate-300" />}
        </div>

        {/* Details & Specifications */}
        <div className="flex flex-1 flex-col justify-between w-full min-w-0">
          {/* Title Row + Category Badge */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3
                id={id ? `vehicle-${id}-title` : undefined}
                className="text-xl sm:text-[22px] font-bold text-slate-900 tracking-tight"
              >
                {title}
              </h3>
              <span className="flex items-center gap-1.5 text-[12px] sm:text-[13px] text-slate-500 font-medium">
                <span>{resolvedOrSimilar}</span>
                <InfoPopover
                  title={isAr ? "فئة السيارة" : "VEHICLE CATEGORY"}
                  description={
                    vehicleCategoryDescription ||
                    (isAr
                      ? "يقوم المورّد بتوفير سيارة من نفس الفئة والمواصفات المحددة، وقد تختلف الماركة أو الطراز الفعلي وفقاً للمتاح في الأسطول."
                      : "The supplier will provide a car with same class and specifications, though the make may vary.")
                  }
                  align="start"
                />
              </span>
            </div>

            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 sm:px-3 py-0.5 text-xs font-bold text-[#14532D]">
              {resolvedCategory}
            </span>
          </div>

          {/* Three specifications per row on desktop, in both card modes. */}
          <div className="mt-3 grid grid-cols-2 lg:grid-cols-3 gap-1.5 text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-semibold text-slate-800">
            {/* 1. Seats */}
            <div className="flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-2 sm:px-3 py-1 shadow-2xs hover:border-slate-300 transition-colors min-w-0 overflow-hidden">
              <RevixIcon name="car-seat" size={15} className="text-[#14532D] shrink-0" />
              <span className="truncate sm:whitespace-nowrap font-semibold text-[11.5px] xs:text-[12.5px] sm:text-[14px] text-slate-800">{specs.seats} {isAr ? "مقاعد" : "Seats"}</span>
            </div>

            {/* 2. Doors */}
            <div className="flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-2 sm:px-3 py-1 shadow-2xs hover:border-slate-300 transition-colors min-w-0 overflow-hidden">
              <RevixIcon name="door" size={15} className="text-[#14532D] shrink-0" />
              <span className="truncate sm:whitespace-nowrap font-semibold text-[11.5px] xs:text-[12.5px] sm:text-[14px] text-slate-800">{specs.doors} {isAr ? "أبواب" : "Doors"}</span>
            </div>

            {/* 3. Suitcase / Open Trunk Box */}
            <div
              className="flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-2 sm:px-3 py-1 shadow-2xs hover:border-slate-300 transition-colors min-w-0 overflow-hidden"
              title={typeof specs.suitcases === "string" ? resolvedSuitcases : undefined}
            >
              <RevixIcon name="luggage" size={15} className="text-[#14532D] shrink-0" />
              <span className="truncate sm:whitespace-nowrap font-semibold text-[11.5px] xs:text-[12.5px] sm:text-[14px] text-slate-800">
                {resolvedSuitcases}
              </span>
            </div>

            {/* 4. Air conditioning */}
            <div
              className="flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-2 sm:px-3 py-1 shadow-2xs hover:border-slate-300 transition-colors min-w-0 overflow-hidden"
              title={isAr ? "تكييف هواء" : "Air conditioning"}
            >
              <RevixIcon name="ac" size={15} className="text-[#14532D] shrink-0" />
              <span className="truncate sm:whitespace-nowrap font-semibold text-[11.5px] xs:text-[12.5px] sm:text-[14px] text-slate-800">{(specs as VehicleSpecs & { airConditioning?: boolean }).airConditioning === false ? (isAr ? "بدون تكييف" : "No air conditioning") : (isAr ? "تكييف هواء" : "Air conditioning")}</span>
            </div>

            {/* 5. Fuel Type */}
            <div className="flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-2 sm:px-3 py-1 shadow-2xs hover:border-slate-300 transition-colors min-w-0 overflow-hidden">
              <RevixIcon name="gas-pump" size={15} className="text-[#14532D] shrink-0" />
              <span className="truncate sm:whitespace-nowrap font-semibold text-[11.5px] xs:text-[12.5px] sm:text-[14px] text-slate-800">{resolvedFuel}</span>
            </div>

            {/* 6. Transmission */}
            <div className="flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-2 sm:px-3 py-1 shadow-2xs hover:border-slate-300 transition-colors min-w-0 overflow-hidden">
              <RevixIcon name="transmission" size={15} className="text-[#14532D] shrink-0" />
              <span className="truncate sm:whitespace-nowrap font-semibold text-[11.5px] xs:text-[12.5px] sm:text-[14px] text-slate-800">{resolvedTransmission}</span>
            </div>
          </div>

          {Object.entries(specs).filter(([key, value]) =>
            !["seats", "doors", "fuel", "fuelType", "transmission", "airConditioning", "ac", "hasAirConditioning", "suitcases", "luggageCapacity", "Seats", "Doors", "Fuel Type", "Transmission", "Air Conditioning", "Suitcases", "Luggage"].includes(key) && value !== null && value !== ""
          ).map(([key, value]) => (
            <div key={key} className="mt-2 flex justify-between gap-3 text-xs text-slate-700">
              <span>{key}</span><span className="font-semibold">{String(value)}</span>
            </div>
          ))}

          {/* Mobile Details & Inclusions Toggle Button (Results mode only) */}
          {mode === "result" && (
            <button
              type="button"
              onClick={() => setIsMobileDetailsOpen((prev) => !prev)}
              aria-expanded={isMobileDetailsOpen}
              className="mt-3.5 flex sm:hidden items-center justify-between w-full rounded-xl border border-[#14532D]/20 bg-[#F0F6F2] hover:bg-[#E3EFE5] active:scale-[0.99] px-3.5 py-2.5 text-[13px] font-bold text-[#14532D] transition-all duration-200 cursor-pointer shadow-2xs"
            >
              <span className="flex items-center gap-2">
                <RevixIcon name="map-pin" size={15} className="text-[#14532D] shrink-0" />
                <span>
                  {isMobileDetailsOpen
                    ? (isAr ? "إخفاء العنوان والمزايا المشمولة" : "Hide address & included benefits")
                    : (isAr ? "عرض العنوان والمزايا المشمولة" : "View address & included benefits")}
                </span>
              </span>
              <RevixIcon
                name="chevron-down"
                size={15}
                className={`text-[#14532D] transition-transform duration-200 ${
                  isMobileDetailsOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          )}

          {/* Station & Policies Row - Prominent Bold Labels & Semi-Bold Values */}
          <div
            className={`mt-3.5 sm:mt-4 ${
              mode === "result" && !isMobileDetailsOpen ? "hidden sm:flex" : "flex"
            } flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-1.5 sm:gap-y-2 text-[12px] sm:text-[14px]`}
          >
            {/* Address */}
            <div className="flex items-center gap-1.5">
              <RevixIcon name="map-pin" size={15} className="text-[#14532D] shrink-0" />
              <span className="text-slate-900 font-bold">{isAr ? "العنوان:" : "Address:"}</span>
              <span className="font-semibold text-slate-700">{resolvedLocation}</span>
            </div>

            {/* Fuel Policy */}
            <div className="flex items-center gap-1.5">
              <RevixIcon name="gas-pump" size={15} className="text-[#14532D] shrink-0" />
              <span className="text-slate-900 font-bold">{isAr ? "سياسة الوقود:" : "Fuel Policy:"}</span>
              <span className="font-semibold text-slate-700">{cleanFuelPolicy}</span>
              <InfoPopover
                title={isAr ? "سياسة الوقود" : "FUEL POLICY"}
                description={
                  fuelPolicyDescription ||
                  (isAr
                    ? "استلم السيارة بمستوى وقود محدد وأعدها بنفس المستوى لتجنب أي رسوم وقود إضافية."
                    : "Return the car with the same amount of fuel as when you picked it up to avoid additional refueling fees.")
                }
              />
            </div>

            {/* Pick-up */}
            <div className="flex items-center gap-1.5">
              <RevixIcon name="meet-greet" size={15} className="text-[#14532D] shrink-0" />
              <span className="text-slate-900 font-bold">{isAr ? "الاستلام:" : "Pick-up:"}</span>
              <span className="font-semibold text-slate-700">{resolvedPickupMode}</span>
            </div>
          </div>

          {/* Badges Row - 12px/14px Semi-Bold & Primary Emerald Info Popovers */}
          {resolvedBadges.length > 0 && (
            <div
              className={`mt-3.5 ${
                mode === "result" && !isMobileDetailsOpen ? "hidden sm:flex" : "flex"
              } flex-wrap gap-2 sm:gap-2.5`}
            >
              {resolvedBadges.map((badgeName, idx) => {
                const matchedPromo = promotions?.find((p) => p.name.trim().toLowerCase() === badgeName.trim().toLowerCase());
                const isInstant =
                  badgeName.toLowerCase().includes("instant") || badgeName.includes("تأكيد فوري");
                const isCancel =
                  badgeName.toLowerCase().includes("cancellation") || badgeName.includes("إلغاء مجاني");

                const badgeTitle = matchedPromo
                  ? matchedPromo.name
                  : isInstant
                  ? (isAr ? "تأكيد فوري" : "INSTANT CONFIRMATION")
                  : isCancel
                  ? (isAr ? "إلغاء مجاني" : "FREE CANCELLATION")
                  : badgeName.toUpperCase();

                const badgeDescription = (matchedPromo && matchedPromo.description)
                  ? matchedPromo.description
                  : isInstant
                  ? (instantConfirmationDescription ||
                      (isAr
                        ? "احصل على تأكيد حجزك بشكل فوري ومباشر فور إتمام الطلب دون انتظار الموافقة اليدوية!"
                        : "Receive instant booking confirmation right after completing your reservation!"))
                  : isCancel
                  ? (cancellationPolicyDescription ||
                      (isAr
                        ? "إلغاء مجاني متاح حتى 48 ساعة قبل موعد الاستلام المحدد. إذا تغيرت خططك، يمكنك الإلغاء بدون أي غرامات وفقاً لشروط المورّد."
                        : "Free cancellation up to 48 hours before pickup. If your plans change, cancel without penalty according to supplier terms."))
                  : (isAr ? `ميزة موثقة لحجزك: ${badgeName}` : `Verified booking benefit: ${badgeName}`);

                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50/90 border border-emerald-200/80 px-2.5 sm:px-3.5 py-1 text-[12px] sm:text-[14px] font-semibold text-[#14532D]"
                  >
                    <RevixIcon name="check" size={13} className="text-[#14532D] shrink-0" />
                    <span className="text-[12px] sm:text-[14px] font-semibold text-[#14532D]">{badgeName}</span>
                    <InfoPopover
                      title={badgeTitle}
                      description={badgeDescription}
                    />
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM SECTION: WHAT'S INCLUDED & PRICING CTA                            */}
      {/* ========================================================================= */}
      {mode === "result" ? (
        /* Results Page Layout: Inclusions Box (with Read More) + Price & Select Box */
        <div
          className={`mt-3 flex flex-col gap-3 lg:flex-row lg:items-stretch lg:justify-end ${
            !isMobileDetailsOpen
              ? "border-t-0 sm:border-t sm:border-slate-100 sm:pt-3"
              : "border-t border-slate-100 pt-3"
          }`}
        >
          {/* Left Box: Included with your rental */}
          {(displayedInclusions.length > 0 || hasDepositConfigured) && <div
            className={`flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50/60 p-3 ${
              !isMobileDetailsOpen ? "hidden sm:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <RevixIcon name="shield-check" size={18} className="text-[#14532D]" />
                <h4 className="text-[15px] font-bold text-slate-900">
                  {isAr ? "مشمول في قيمة الحجز" : "Included with your rental"}
                </h4>
              </div>
              {hasRentalTerms && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTermsModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 text-[12px] font-bold text-[#14532D] transition-colors cursor-pointer shrink-0"
                >
                  <RevixIcon name="info" size={13} className="text-[#14532D]" />
                  <span>{isAr ? "شروط الإيجار" : "Rental Terms"}</span>
                </button>
              )}
            </div>

            {/* Inclusions Pills Grid - 2 cols with 12px mobile / 14px sm+ Semi-Bold text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5 text-[12px] sm:text-[14px] font-semibold text-slate-800">
              {/* Mileage Policy Inclusion Pill */}
              <div
                className="flex min-h-9 items-center justify-between gap-1.5 rounded-lg border border-emerald-200/90 bg-emerald-50/70 px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-300 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-200">
                    <RevixIcon name="route" size={12} className="text-[#14532D]" />
                  </div>
                  <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-bold text-[#14532D] truncate">
                    {mileageLabel}
                  </span>
                </div>
                <InfoPopover
                  title={mileageTooltipTitle}
                  description={mileageTooltipDesc}
                  iconClassName="text-[#14532D] hover:text-[#00D26A] shrink-0"
                />
              </div>

              {/* Security Deposit Inclusion Pill */}
              {hasDepositConfigured && (
                <div
                  className="flex min-h-9 items-center justify-between gap-1.5 rounded-lg border border-emerald-200/90 bg-emerald-50/70 px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-300 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-200">
                      <RevixIcon name="shield-check" size={12} className="text-[#14532D]" />
                    </div>
                    <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-bold text-[#14532D] truncate">
                      {depositLabel}
                    </span>
                  </div>
                  <InfoPopover
                    title={depositTooltipTitle}
                    description={depositTooltipDesc}
                    iconClassName="text-[#14532D] hover:text-[#00D26A] shrink-0"
                  />
                </div>
              )}

              {/* Damage Excess Inclusion Pill (Without InfoPopover) */}
              {hasExcessConfigured && (
                <div
                  className="flex min-h-9 items-center gap-2 rounded-lg border border-emerald-200/90 bg-emerald-50/70 px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-300 transition-colors"
                >
                  <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-200">
                    <RevixIcon name="shield-check" size={12} className="text-[#14532D]" />
                  </div>
                  <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-bold text-[#14532D] truncate">
                    {excessLabel}
                  </span>
                </div>
              )}
              {displayedInclusions.map((inc, idx) => (
                <div
                  key={idx}
                  className="flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-200 transition-colors"
                >
                  <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-emerald-50 text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-100/90">
                    <RevixIcon name="check" size={12} className="text-[#14532D]" />
                  </div>
                  <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-semibold text-slate-800">{inc}</span>
                </div>
              ))}
            </div>

            {/* Read More / Show Fewer benefits button */}
            {hasHiddenInclusions && (
              <button
                type="button"
                onClick={() => setShowAllInclusions(!showAllInclusions)}
                className="mt-3.5 inline-flex items-center gap-1.5 text-[14px] font-bold text-[#14532D] hover:underline cursor-pointer"
              >
                <span>
                  {showAllInclusions
                    ? (isAr ? "عرض مزايا أقل ▴" : "Show fewer benefits ▴")
                    : (isAr ? `+${hiddenCount} مزايا إضافية ▾` : `+${hiddenCount} More benefits ▾`)}
                </span>
              </button>
            )}

            {/* Mobile close link inside inclusions box */}
            {isMobileDetailsOpen && (
              <div className="mt-3 sm:hidden pt-2 border-t border-slate-200/60">
                <button
                  type="button"
                  onClick={() => setIsMobileDetailsOpen(false)}
                  className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#14532D] hover:underline cursor-pointer"
                >
                  <span>{isAr ? "إخفاء التفاصيل والعنوان ▴" : "Hide address & details ▴"}</span>
                </button>
              </div>
            )}
          </div>}

          {/* Right Box: Price Breakdown & Select CTA Button */}
          <div className="flex flex-row gap-3 lg:flex-col justify-between items-center lg:items-start lg:w-[220px] rounded-xl border border-slate-200 bg-white p-3 shrink-0 shadow-2xs">
            <div className="flex flex-col">
              {pricePerDay !== undefined && (
                <span className="text-[12px] font-bold text-[#14532D] mb-0.5">
                  {currency} {typeof pricePerDay === "number" ? pricePerDay.toLocaleString("en-US") : pricePerDay} / {isAr ? "يوم" : "day"}
                </span>
              )}
              <span className="text-[12px] sm:text-[13px] text-slate-500 font-medium">
                {isAr ? `المجموع لـ ${durationDays} أيام` : `Total for ${durationDays} days`}
              </span>
              <div className="text-[24px] sm:text-[28px] font-extrabold text-slate-900 tracking-tight leading-tight mt-0.5">
                {currency} {typeof totalPrice === "number" ? totalPrice.toLocaleString("en-US") : (totalPrice ?? 0)}
              </div>
              <span className="text-[12px] text-[#14532D] font-semibold mt-0.5">
                {isAr ? "شامل الضرائب والرسوم" : "Includes taxes & fees"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelect?.(id || "")}
              className="rounded-lg bg-[#14532D] hover:bg-[#104626] active:bg-[#0C3920] text-white font-semibold transition-all duration-150 cursor-pointer shadow-xs px-6 py-2.5 sm:px-8 sm:py-3 lg:w-full lg:mt-3 text-[14px] sm:text-[15px]"
            >
              {selectButtonText || (isAr ? "اختيار السيارة" : "Select")}
            </button>

            {hasRentalTerms && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTermsModalOpen(true);
                }}
                className="sm:hidden inline-flex items-center gap-1 text-[12px] font-bold text-[#14532D] hover:underline cursor-pointer"
              >
                <RevixIcon name="info" size={13} />
                <span>{isAr ? "شروط الإيجار" : "Rental Terms"}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Selected Vehicle View (Extras & Checkout): Full width inclusions list */
        (displayedInclusions.length > 0 || hasDepositConfigured) && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <RevixIcon name="shield-check" size={18} className="text-[#14532D]" />
                <h4 className="text-[15px] font-bold text-slate-900">
                  {isAr ? "مشمول في قيمة الحجز" : "Included with your rental"}
                </h4>
              </div>
              {hasRentalTerms && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTermsModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 text-[12px] font-bold text-[#14532D] transition-colors cursor-pointer shrink-0"
                >
                  <RevixIcon name="info" size={13} className="text-[#14532D]" />
                  <span>{isAr ? "شروط الإيجار" : "Rental Terms"}</span>
                </button>
              )}
            </div>

            {/* Match the compact inclusion sizes used in search results. */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5 text-[12px] font-semibold text-slate-800">
              {/* Mileage Policy Inclusion Pill */}
              <div
                className="flex min-h-9 items-center justify-between gap-1.5 rounded-lg border border-emerald-200/90 bg-emerald-50/70 px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-300 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-200">
                    <RevixIcon name="route" size={12} className="text-[#14532D]" />
                  </div>
                  <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-bold text-[#14532D] truncate">
                    {mileageLabel}
                  </span>
                </div>
                <InfoPopover
                  title={mileageTooltipTitle}
                  description={mileageTooltipDesc}
                  iconClassName="text-[#14532D] hover:text-[#00D26A] shrink-0"
                />
              </div>

              {/* Security Deposit Inclusion Pill */}
              {hasDepositConfigured && (
                <div
                  className="flex min-h-9 items-center justify-between gap-1.5 rounded-lg border border-emerald-200/90 bg-emerald-50/70 px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-300 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-200">
                      <RevixIcon name="shield-check" size={12} className="text-[#14532D]" />
                    </div>
                    <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-bold text-[#14532D] truncate">
                      {depositLabel}
                    </span>
                  </div>
                  <InfoPopover
                    title={depositTooltipTitle}
                    description={depositTooltipDesc}
                    iconClassName="text-[#14532D] hover:text-[#00D26A] shrink-0"
                  />
                </div>
              )}

              {/* Damage Excess Inclusion Pill (Without InfoPopover) */}
              {hasExcessConfigured && (
                <div
                  className="flex min-h-9 items-center gap-2 rounded-lg border border-emerald-200/90 bg-emerald-50/70 px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-300 transition-colors"
                >
                  <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-200">
                    <RevixIcon name="shield-check" size={12} className="text-[#14532D]" />
                  </div>
                  <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-bold text-[#14532D] truncate">
                    {excessLabel}
                  </span>
                </div>
              )}
              {displayedInclusions.map((inc, idx) => (
                <div
                  key={idx}
                  className="flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-800 text-[12px] font-semibold shadow-2xs hover:border-emerald-200 transition-colors"
                >
                  <div className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-emerald-50 text-[#14532D] flex items-center justify-center shrink-0 border border-emerald-100/90">
                    <RevixIcon name="check" size={12} className="text-[#14532D]" />
                  </div>
                  <span className="text-[11.5px] xs:text-[12.5px] sm:text-[14px] font-semibold text-slate-800">{inc}</span>
                </div>
              ))}
            </div>

            {/* Read More button if collapsible is explicitly enabled */}
            {hasHiddenInclusions && (
              <button
                type="button"
                onClick={() => setShowAllInclusions(!showAllInclusions)}
                className="mt-3.5 inline-flex items-center gap-1.5 text-[14px] font-bold text-[#14532D] hover:underline cursor-pointer"
              >
                <span>
                  {showAllInclusions
                    ? (isAr ? "عرض مزايا أقل ▴" : "Show fewer benefits ▴")
                    : (isAr ? `+${hiddenCount} مزايا إضافية ▾` : `+${hiddenCount} More benefits ▾`)}
                </span>
              </button>
            )}

            {/* Selected Extra Subsection (If present, e.g. on checkout) */}
            {selectedExtra && (
              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <h5 className="text-[14px] font-bold text-slate-900">
                  {isAr ? "الإضافات المختارة" : "Selected extra"}
                </h5>
                <p className="mt-1 text-[14px] font-semibold text-slate-700">
                  {typeof selectedExtra === "string"
                    ? selectedExtra
                    : `${selectedExtra.name} · ${isAr ? "الكمية" : "quantity"} ${selectedExtra.quantity} · ${currency} ${selectedExtra.totalPrice}`}
                </p>
              </div>
            )}
          </div>
        )
      )}

      {hasRentalTerms && (
        <RentalTermsModal
          isOpen={isTermsModalOpen}
          onClose={() => setIsTermsModalOpen(false)}
          terms={rentalTerms || []}
          vehicleTitle={title}
        />
      )}
    </article>
  );
}

export default UnifiedVehicleCard;
