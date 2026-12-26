"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useParams, usePathname } from "next/navigation";
import { useRouter } from "@storefront/i18n/navigation";
import { withSitePrefix } from "@storefront/lib/sitePath";
import { useLocale } from "next-intl";
import { ResponsiveContainer } from "@storefront/components/shared/ResponsiveContainer";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { useGetVehicleByIdQuery } from "@storefront/lib/redux/services/bookingApi";
import { resolveExtraIcon } from "@storefront/lib/booking/extra-icons";
import { useCurrency } from "@storefront/lib/currency/CurrencyContext";
import {
  BookingProgressIndicator,
  SelectedVehicleOfferCard,
  BookingSummarySkeleton,
  BookingSummarySidebar,
  BookingSessionExpiredModal,
} from "../../../../_components";
import {
  BookingExtrasSelector,
  type ExtraItemDef,
} from "./_components";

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

export default function VehicleExtrasPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ vehicleId?: string }>();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const isRtl = locale === "ar";
  const { selectedCurrency, convertPrice } = useCurrency();

  const vehicleId = params?.vehicleId || searchParams.get("vehicleId") || "";
  const { currentData: liveVehicle, isFetching, isError, refetch } = useGetVehicleByIdQuery({
    id: vehicleId, pickupDate: searchParams.get("pickupDate") || undefined,
    dropoffDate: searchParams.get("dropoffDate") || undefined,
    pickupTime: searchParams.get("pickupTime") || "10:00", dropoffTime: searchParams.get("dropoffTime") || "10:00",
    driverAge: searchParams.get("driverAge") || "30",
    dropoffLocation: searchParams.get("dropoff") || searchParams.get("pickup") || undefined,
  }, {
    skip: !vehicleId,
    refetchOnMountOrArgChange: true,
  });
  const isVehicleReady = Boolean(liveVehicle) && !isFetching && !isError;

  const pickupLocation =
    searchParams.get("pickup") || liveVehicle?.address || "";
  const dropoffLocation =
    searchParams.get("dropoff") || pickupLocation;
  const pickupDate = searchParams.get("pickupDate") || "";
  const dropoffDate = searchParams.get("dropoffDate") || "";
  const pickupTime = searchParams.get("pickupTime") || searchParams.get("time") || "10:00";
  const dropoffTime = searchParams.get("dropoffTime") || pickupTime;
  const days = liveVehicle?.durationDays ?? (parseInt(searchParams.get("days") || "1", 10) || 1);
  const driverAge = searchParams.get("driverAge") || "30";
  const countryOfResidence = searchParams.get("country") || "Egypt";
  const owningCompanyId = searchParams.get("owningCompanyId") || "";
  const owningCompanyName = searchParams.get("owningCompanyName") || "";
  const address =
    searchParams.get("address") || liveVehicle?.address || pickupLocation;
  const rawCurrency = liveVehicle?.currency || searchParams.get("originalCurrency") || searchParams.get("currency") || "USD";
  const carTitle = liveVehicle?.displayName || liveVehicle?.title || searchParams.get("carTitle") || "";
  const carCategory = liveVehicle?.category || searchParams.get("carCategory") || "";
  const dailyRate = liveVehicle?.dailyRate ?? (parseFloat(searchParams.get("originalDailyRate") || searchParams.get("dailyRate") || "0") || 0);
  const vehicleSubtotal = liveVehicle?.totalPrice ?? (dailyRate * days);

  const convertedDailyRate = convertPrice(dailyRate, rawCurrency);
  const convertedVehicleSubtotal = convertPrice(vehicleSubtotal, rawCurrency);

  // Auto-skip extras page if vehicle has no extras configured per user journey rule
  useEffect(() => {
    if (isVehicleReady && liveVehicle && Array.isArray(liveVehicle.availableExtras) && liveVehicle.availableExtras.length === 0) {
      const query = new URLSearchParams({
        vehicleId,
        pickup: pickupLocation,
        dropoff: dropoffLocation,
        pickupDate,
        pickupTime,
        dropoffDate,
        dropoffTime,
        days: String(days),
        driverAge,
        country: countryOfResidence,
        carTitle,
        carCategory,
        dailyRate: String(convertedDailyRate),
        currency: selectedCurrency,
        originalDailyRate: String(dailyRate),
        originalCurrency: rawCurrency,
        owningCompanyId,
        owningCompanyName,
        address,
      });
      router.replace(withSitePrefix(`/booking/checkout?${query.toString()}`, pathname));
    }
  }, [
    isVehicleReady,
    liveVehicle,
    vehicleId,
    pickupLocation,
    dropoffLocation,
    pickupDate,
    pickupTime,
    dropoffDate,
    dropoffTime,
    days,
    driverAge,
    countryOfResidence,
    carTitle,
    carCategory,
    dailyRate,
    selectedCurrency,
    owningCompanyId,
    owningCompanyName,
    address,
    router,
  ]);

  // Map availableExtras from backend into ExtraItemDef[]
  const availableExtrasList: ExtraItemDef[] = useMemo(() => {
    const rawExtras = Array.isArray(liveVehicle?.availableExtras)
      ? liveVehicle.availableExtras
      : [];
    return rawExtras.map((opt: any) => {
      const rawPrice = Number(opt.price) || 0;
      const convertedPrice = convertPrice(rawPrice, rawCurrency);
      return {
        id: opt.id,
        name: isRtl && opt.nameAr ? opt.nameAr : opt.name,
        badge: opt.badge || (opt.pricingBasis === "PER_BOOKING" ? (isRtl ? "لكل حجز" : "Per Booking") : (isRtl ? "يومياً" : "Per Day")),
        icon: resolveExtraIcon(opt),
        description: isRtl && opt.descriptionAr ? opt.descriptionAr : opt.description || "",
        dailyRate: opt.pricingBasis === "PER_DAY" ? convertedPrice : 0,
        flatRate: opt.pricingBasis === "PER_BOOKING" ? convertedPrice : undefined,
        priceLabel: `${selectedCurrency} ${convertedPrice}`,
        maxQuantity: opt.maxQuantity || 3,
        faqs: Array.isArray(opt.faqs) ? opt.faqs : [],
      };
    });
  }, [liveVehicle?.availableExtras, isRtl, rawCurrency, selectedCurrency, convertPrice]);

  // Extras state starts clean (no pre-selected mock extra)
  const [selectedExtras, setSelectedExtras] = useState<Record<string, number>>({});

  const calculatedExtras = Object.entries(selectedExtras)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const def = availableExtrasList.find((e) => e.id === id);
      const unitPrice = def
        ? def.flatRate ?? Number((def.dailyRate * days).toFixed(2))
        : 0;
      return {
        id,
        name: `${def?.name || id} · quantity ${qty}`,
        quantity: qty,
        totalPrice: unitPrice * qty,
      };
    });

  const handleRemoveExtra = (extraIdOrName: string) => {
    setSelectedExtras((prev) => {
      const next = { ...prev };
      if (next[extraIdOrName] !== undefined) {
        delete next[extraIdOrName];
      } else {
        const foundKey = Object.keys(next).find((k) => {
          const def = availableExtrasList.find((e) => e.id === k);
          return def?.name === extraIdOrName || extraIdOrName.includes(def?.name || "");
        });
        if (foundKey) delete next[foundKey];
      }
      return next;
    });
  };

  const handleContinueToCheckout = () => {
    if (!isVehicleReady) return;
    const query = new URLSearchParams({
      vehicleId,
      pickup: pickupLocation,
      dropoff: dropoffLocation,
      address,
      pickupDate,
      dropoffDate,
      pickupTime,
      dropoffTime,
      days: String(days),
      driverAge: String(driverAge),
      country: countryOfResidence,
      owningCompanyId,
      owningCompanyName,
      currency: selectedCurrency,
      carTitle,
      carCategory,
      dailyRate: String(convertedDailyRate),
      originalCurrency: rawCurrency,
      originalDailyRate: String(dailyRate),
      protection: "included",
      protectionSubtotal: "0",
      extras: JSON.stringify(selectedExtras),
    });
    router.push(withSitePrefix(`/booking/checkout?${query.toString()}`, pathname));
  };

  const pickupDateFormatted = formatDisplayDate(pickupDate, pickupTime);
  const returnDateFormatted = formatDisplayDate(dropoffDate, dropoffTime);

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-20" dir={isRtl ? "rtl" : "ltr"}>
      {/* 1. Booking progress bar */}
      <BookingProgressIndicator currentStep={2} vehicleId={vehicleId} searchQuery={searchParams.toString()} />

      <ResponsiveContainer size="wide" className="mt-6 flex flex-col gap-4">
        {/* 2. Page Title Header */}
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-slate-900">
            {isRtl ? "تفاصيل السيارة والإضافات" : "Vehicle details & extras"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isRtl
              ? "اختر باقات الحماية والإضافات وراجع قائمة متطلبات استلام السيارة"
              : "Select optional rental protection & extras, and review the pickup checklist"}
          </p>
        </div>

        {/* 3. Two-Column Grid: Extras Selection (Left) + Summary Sidebar (Right) */}
        <div className="mt-2 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_330px] xl:grid-cols-[1fr_350px]">
          {/* Main Left Content */}
          <main className="flex flex-col gap-6">
            {/* Selected Vehicle Card */}
            <SelectedVehicleOfferCard
              vehicle={liveVehicle}
              isLoading={isFetching}
              isError={isError || !vehicleId}
              onRetry={vehicleId ? () => { void refetch(); } : undefined}
              locationName={pickupLocation}
            />

            {isVehicleReady && <>
            {/* Optional Rental Extras */}
            <BookingExtrasSelector
              durationDays={days}
              currency={selectedCurrency}
              items={availableExtrasList}
              locationName={pickupLocation}
              selectedExtras={selectedExtras}
              onChange={setSelectedExtras}
            />

            {/* Ready to book your car banner */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-[16px] sm:text-[17px] font-bold text-slate-900 tracking-tight">
                  {isRtl ? "جاهز لحجز سيارتك؟" : "Ready to book your car?"}
                </h3>
                <p className="mt-0.5 text-[12.5px] sm:text-[13px] text-slate-500 font-normal leading-relaxed">
                  {isRtl
                    ? "يمكنك مراجعة جميع التفاصيل وإدخال بيانات السائق في خطوة الدفع الأخيرة."
                    : "You can review everything and enter driver details in the final checkout step."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleContinueToCheckout}
                className="shrink-0 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0f3d20] active:scale-[0.99] text-white font-bold text-xs sm:text-[13px] shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{isRtl ? "متابعة إلى الحجز" : "CONTINUE TO BOOKING"}</span>
                <span className={isRtl ? "rotate-180" : ""}>
                  <RevixIcon name="arrow-right" size={15} />
                </span>
              </button>
            </div>
            </>}
          </main>

          {/* Sticky Summary Sidebar */}
          <aside className="lg:sticky lg:top-6 lg:h-fit">
            {isVehicleReady ? <BookingSummarySidebar
              locationName={pickupLocation}
              pickupDateFormatted={pickupDateFormatted}
              returnDateFormatted={returnDateFormatted}
              durationDays={days}
              driverAge={driverAge}
              dailyRate={convertedDailyRate}
              vehicleSubtotal={convertedVehicleSubtotal}
              extras={calculatedExtras}
              protectionSubtotal={0}
              currency={selectedCurrency}
              primaryActionText={isRtl ? "متابعة إلى الحجز" : "CONTINUE TO BOOKING"}
              onPrimaryAction={handleContinueToCheckout}
              onRemoveExtra={handleRemoveExtra}
              secondaryActionText={isRtl ? "تغيير السيارة" : "Change vehicle"}
              onSecondaryAction={() => router.push(withSitePrefix("/booking/results", pathname))}
              helperText={
                isRtl
                  ? "معاينة فقط — لن يتم خصم أي مبالغ الآن."
                  : "Review only — no immediate deposit charged."
              }
            /> : isFetching ? <BookingSummarySkeleton /> : null}
          </aside>
        </div>
      </ResponsiveContainer>

      {/* Session timeout or past date expired modal */}
      <BookingSessionExpiredModal pickupDate={pickupDate} isArabic={isRtl} />
    </div>
  );
}
