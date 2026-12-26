import type {
  CompanyWebsiteRecord,
  ProfitMarginType,
  StorefrontExtraRecord,
} from "../../db/contracts/storefront.ts";

export interface ResolvedStorefrontExtra {
  id: string;
  nameAr: string;
  nameEn: string;
  pricingType: "per_day" | "per_booking";
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface StorefrontQuoteBreakdown {
  durationDays: number;
  baseDailyRate: number;
  baseVehicleTotal: number;
  profitMarginType: ProfitMarginType;
  profitMarginValue: number;
  profitMarginAmount: number;
  dailyRate: number;
  vehicleOnlyTotal: number;
  selectedExtras: ResolvedStorefrontExtra[];
  paidExtrasTotal: number;
  totalPrice: number;
  grandTotal: number;
}

function round3(n: number): number {
  return Number((Number.isFinite(n) ? n : 0).toFixed(3));
}

export function applyProfitPercentToPrice(
  price: number,
  marginType: ProfitMarginType,
  marginValue: number,
  applyMargin = true,
): number {
  const safePrice = Math.max(0, Number(price) || 0);
  const safeMarginVal = Math.max(0, Number(marginValue) || 0);
  if (!applyMargin || marginType !== "percent" || safeMarginVal <= 0) {
    return round3(safePrice);
  }
  return round3(safePrice + (safePrice * safeMarginVal) / 100);
}

export function applyProfitMarginToTotal(
  baseDailyRate: number,
  durationDays: number,
  marginType: ProfitMarginType,
  marginValue: number,
) {
  const safeDays = Math.max(1, durationDays);
  const safeBaseDaily = Math.max(0, Number(baseDailyRate) || 0);
  const safeMarginVal = Math.max(0, Number(marginValue) || 0);
  const baseVehicleTotal = round3(safeBaseDaily * safeDays);

  let profitMarginAmount = 0;
  if (marginType === "percent") {
    profitMarginAmount = round3((baseVehicleTotal * safeMarginVal) / 100);
  } else if (marginType === "fixed_per_day") {
    profitMarginAmount = round3(safeMarginVal * safeDays);
  } else if (marginType === "fixed_per_booking") {
    profitMarginAmount = round3(safeMarginVal);
  }

  const vehicleOnlyTotal = round3(baseVehicleTotal + profitMarginAmount);
  const effectiveDailyRate = round3(vehicleOnlyTotal / safeDays);

  return {
    baseVehicleTotal,
    profitMarginAmount,
    vehicleOnlyTotal,
    effectiveDailyRate,
  };
}

export function applyProfitMarginToRateCard<
  T extends { amount: number; dailyEquivalent: number; minRentalDays: number },
>(rates: T[], marginType: ProfitMarginType, marginValue: number): T[] {
  return rates.map((r) => {
    const days = Math.max(1, r.minRentalDays || 1);
    const computed = applyProfitMarginToTotal(r.dailyEquivalent, days, marginType, marginValue);
    return {
      ...r,
      amount: computed.effectiveDailyRate,
      dailyEquivalent: computed.effectiveDailyRate,
    };
  });
}

export function shouldApplyProfitMargin(
  website: Pick<
    CompanyWebsiteRecord,
    "profitMarginType" | "profitMarginValue" | "applyProfitToOwnFleet" | "applyProfitToLocalPartners"
  >,
  isLocalPartner: boolean,
): boolean {
  if (website.profitMarginType === "none" || Number(website.profitMarginValue) <= 0) {
    return false;
  }
  return isLocalPartner
    ? website.applyProfitToLocalPartners !== false
    : website.applyProfitToOwnFleet !== false;
}

export function computeStorefrontQuoteBreakdown(options: {
  baseDailyRate: number;
  durationDays: number;
  website: Pick<
    CompanyWebsiteRecord,
    "profitMarginType" | "profitMarginValue" | "applyProfitToOwnFleet" | "applyProfitToLocalPartners"
  >;
  isLocalPartner?: boolean;
  selectedExtras?: Array<{ id: string; quantity: number }>;
  catalogExtras: StorefrontExtraRecord[];
}): StorefrontQuoteBreakdown {
  const {
    baseDailyRate,
    durationDays,
    website,
    isLocalPartner = false,
    selectedExtras = [],
    catalogExtras,
  } = options;
  const safeDays = Math.max(1, durationDays);
  const applyMargin = shouldApplyProfitMargin(website, isLocalPartner);
  const effectiveMarginType: ProfitMarginType = applyMargin ? website.profitMarginType : "none";
  const effectiveMarginValue = applyMargin ? website.profitMarginValue : 0;
  const margin = applyProfitMarginToTotal(
    baseDailyRate,
    safeDays,
    effectiveMarginType,
    effectiveMarginValue,
  );

  const extraById = new Map<string, StorefrontExtraRecord>();
  for (const e of catalogExtras) {
    if (e.isActive) extraById.set(e.id, e);
  }

  const resolvedExtras: ResolvedStorefrontExtra[] = [];
  let paidExtrasTotal = 0;

  for (const sel of selectedExtras) {
    const def = extraById.get(sel.id);
    if (!def) continue;
    const qty = Math.min(def.maxQuantity, Math.max(1, Math.floor(Number(sel.quantity) || 1)));
    const multiplier = def.pricingType === "per_day" ? safeDays : 1;
    const unitPrice = applyProfitPercentToPrice(
      def.price,
      effectiveMarginType,
      effectiveMarginValue,
      applyMargin,
    );
    const lineTotal = round3(unitPrice * qty * multiplier);
    paidExtrasTotal = round3(paidExtrasTotal + lineTotal);
    resolvedExtras.push({
      id: def.id,
      nameAr: def.nameAr,
      nameEn: def.nameEn,
      pricingType: def.pricingType,
      unitPrice,
      quantity: qty,
      lineTotal,
    });
  }

  const grandTotal = round3(margin.vehicleOnlyTotal + paidExtrasTotal);

  return {
    durationDays: safeDays,
    baseDailyRate: round3(baseDailyRate),
    baseVehicleTotal: margin.baseVehicleTotal,
    profitMarginType: website.profitMarginType,
    profitMarginValue: website.profitMarginValue,
    profitMarginAmount: margin.profitMarginAmount,
    dailyRate: margin.effectiveDailyRate,
    vehicleOnlyTotal: margin.vehicleOnlyTotal,
    selectedExtras: resolvedExtras,
    paidExtrasTotal,
    totalPrice: grandTotal,
    grandTotal,
  };
}

export function buildWhatsappBookingUrl(options: {
  phone: string | null | undefined;
  companyName: string;
  bookingReference: string;
  vehicleName: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  totalAmount: number;
  currency: string;
  customerName: string;
  extrasSummary?: string;
  locale?: "ar" | "en";
}): string | null {
  const digits = String(options.phone || "").replace(/[^\d]/g, "");
  if (digits.length < 7) return null;

  const isAr = (options.locale ?? "ar") === "ar";
  const lines = isAr
    ? [
        `مرحباً، تأكيد حجز من ${options.companyName}`,
        `رقم الحجز: ${options.bookingReference}`,
        `العميل: ${options.customerName}`,
        `السيارة: ${options.vehicleName}`,
        `الموقع: ${options.pickupLocation}`,
        `من: ${options.pickupDate} إلى: ${options.returnDate}`,
        options.extrasSummary ? `الإضافات: ${options.extrasSummary}` : "",
        `الإجمالي: ${options.totalAmount} ${options.currency}`,
      ]
    : [
        `Hello, booking confirmation from ${options.companyName}`,
        `Reference: ${options.bookingReference}`,
        `Customer: ${options.customerName}`,
        `Vehicle: ${options.vehicleName}`,
        `Location: ${options.pickupLocation}`,
        `Dates: ${options.pickupDate} to ${options.returnDate}`,
        options.extrasSummary ? `Extras: ${options.extrasSummary}` : "",
        `Total: ${options.totalAmount} ${options.currency}`,
      ];

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`;
}
