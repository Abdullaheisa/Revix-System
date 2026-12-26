"use client";

import { useLocale } from "next-intl";
import type { VehicleFleetItem } from "../booking/results/_components/types";
import { ConnectionErrorState } from "./BookingStateFeedback";
import { SelectedVehicleCard } from "./SelectedVehicleCard";

export function SelectedVehicleCardSkeleton() {
  const isArabic = useLocale() === "ar";
  return (
    <div role="status" aria-busy="true" className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs sm:p-6 lg:p-7">
      <span className="sr-only">{isArabic ? "جارٍ تحميل تفاصيل السيارة" : "Loading vehicle details"}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
          <div className="aspect-[16/10] w-full shrink-0 rounded-xl bg-[#edf4ef] border border-emerald-900/10 sm:w-[240px] md:w-[260px] lg:w-[275px] xl:w-[295px]" />
          <div className="min-w-0 flex-1">
            <div className="h-7 w-3/5 rounded bg-slate-200" />
            <div className="mt-2 h-4 w-1/3 rounded bg-slate-100" />
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-10 rounded-lg border border-slate-200 bg-slate-50" />)}
            </div>
            <div className="mt-4 h-4 w-4/5 rounded bg-slate-100" />
            <div className="mt-3 h-4 w-3/5 rounded bg-slate-100" />
            <div className="mt-4 flex gap-2">
              <div className="h-8 w-28 rounded-full bg-emerald-50" />
              <div className="h-8 w-28 rounded-full bg-emerald-50" />
            </div>
          </div>
        </div>
        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="h-5 w-48 rounded bg-slate-200" />
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-10 rounded-lg bg-slate-100" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookingSummarySkeleton() {
  const isArabic = useLocale() === "ar";
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <span className="sr-only">{isArabic ? "جارٍ تحميل ملخص الحجز" : "Loading booking summary"}</span>
      <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
        {[0, 1].map((index) => (
          <div key={index} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="h-5 w-2/3 rounded bg-slate-200" />
            <div className="h-8 w-1/2 rounded bg-slate-100" />
            <div className="h-4 rounded bg-slate-100" />
            <div className="h-4 w-4/5 rounded bg-slate-100" />
            <div className="h-10 rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

interface SelectedVehicleOfferCardProps {
  vehicle?: VehicleFleetItem;
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
  locationName?: string;
  selectedExtra?: string;
}

export function SelectedVehicleOfferCard({ vehicle, isLoading, isError, onRetry, locationName, selectedExtra }: SelectedVehicleOfferCardProps) {
  const isArabic = useLocale() === "ar";
  if (isLoading) return <SelectedVehicleCardSkeleton />;
  if (isError || !vehicle) {
    return <ConnectionErrorState
      title={isArabic ? "تعذر تحميل السيارة" : "Unable to load vehicle"}
      description={isArabic ? "لم نتمكن من تحميل تفاصيل السيارة المحفوظة. حاول مرة أخرى أو اختر سيارة من نتائج البحث." : "We could not load the saved vehicle details. Please retry or select a vehicle from the search results."}
      retryText={isArabic ? "إعادة المحاولة" : "Retry"}
      onRetry={onRetry}
    />;
  }
  return <SelectedVehicleCard
    title={vehicle.displayName || vehicle.title || ""}
    category={vehicle.category}
    imageSrc={vehicle.imageUrl || vehicle.imageSrc || ""}
    specs={vehicle.specs}
    locationName={locationName || vehicle.address}
    badges={vehicle.badges}
    promotions={vehicle.promotions}
    inclusions={vehicle.inclusions}
    fuelPolicy={vehicle.fuelPolicy}
    pickupMode={vehicle.deliveryPolicy}
    selectedExtra={selectedExtra}
    durationDays={vehicle.durationDays || 5}
    mileagePolicy={vehicle.mileagePolicy}
    mileage={vehicle.mileage ?? vehicle.includedKmPerDay}
    includedKmPerDay={vehicle.includedKmPerDay ?? (typeof vehicle.mileage === 'number' ? vehicle.mileage : null)}
    extraKmPrice={vehicle.extraKmPrice}
    excess={vehicle.excess}
    currency={vehicle.currency}
    branchCurrency={vehicle.currency}
    depositSourceCurrency={vehicle.depositCurrency || vehicle.currency}
    securityDeposit={vehicle.securityDeposit}
    securityDepositPolicy={vehicle.securityDepositPolicy}
  />;
}
