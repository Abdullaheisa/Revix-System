"use client";

import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export interface BookingSummaryExtraItem {
  id?: string;
  name: string;
  quantity?: number;
  totalPrice: number;
}

export interface BookingSummarySidebarProps {
  locationName: string;
  pickupDateFormatted: string;
  returnDateFormatted: string;
  durationDays: number;
  driverAge?: number | string;
  dailyRate: number;
  vehicleSubtotal: number;
  extras?: BookingSummaryExtraItem[];
  protectionPlanName?: string;
  protectionSubtotal?: number;
  currency?: string;
  primaryActionText?: string;
  onPrimaryAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  onRemoveExtra?: (extraIdOrName: string) => void;
  helperText?: string;
  className?: string;
}

export function BookingSummarySidebar({
  locationName,
  pickupDateFormatted,
  returnDateFormatted,
  durationDays,
  driverAge = 26,
  dailyRate,
  vehicleSubtotal,
  extras = [],
  protectionPlanName,
  protectionSubtotal = 0,
  currency = "USD",
  primaryActionText,
  onPrimaryAction,
  secondaryActionText,
  onSecondaryAction,
  onRemoveExtra,
  helperText,
  className = "",
}: BookingSummarySidebarProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";

  const extrasCount = extras.length;
  const extrasTotal = extras.reduce((sum, item) => sum + item.totalPrice, 0);
  const grandTotal = vehicleSubtotal + protectionSubtotal + extrasTotal;

  const displayLocation = locationName.includes("Vienna")
    ? (isRtl ? "مطار فيينا الدولي" : "Vienna Airport")
    : locationName;

  return (
    <aside
      aria-label={isRtl ? "ملخص الحجز وتفاصيل السعر" : "Trip booking summary and invoice"}
      className={`flex flex-col gap-4 ${className}`.trim()}
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* ========================================================================= */}
      {/* 1. ITINERARY & PICKUP LOCATION CARD (PLACED BEFORE INVOICE)              */}
      {/* ========================================================================= */}
      <div className="rounded-[18px] border border-slate-200/90 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h4 className="text-sm font-bold text-slate-900">
            {isRtl ? "تفاصيل الرحلة" : "Booking details"}
          </h4>
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-100">
            {isRtl ? "تواريخ مؤكدة" : "Confirmed dates"}
          </span>
        </div>

        {/* Location */}
        <div className="mt-3.5 flex items-start gap-2.5">
          <RevixIcon
            name="map-pin"
            size={18}
            className="mt-0.5 shrink-0 text-[#14532D]"
          />
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-bold text-slate-900">
              {displayLocation}
            </span>
            <span className="text-[11px] text-slate-500">
              {isRtl ? "موقع الاستلام والتسليم" : "Pick-up & return location"}
            </span>
          </div>
        </div>

        <div className="my-3 border-t border-slate-100" />

        {/* Dates */}
        <div className="flex flex-col gap-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">{isRtl ? "الاستلام:" : "Pick-up:"}</span>
            <span className="font-bold text-slate-900">{pickupDateFormatted}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{isRtl ? "التسليم:" : "Return:"}</span>
            <span className="font-bold text-slate-900">{returnDateFormatted}</span>
          </div>
        </div>

        {/* Duration & Age */}
        <div className="mt-3.5 rounded-lg bg-emerald-50/70 py-1.5 text-center text-xs font-bold text-[#14532D]">
          {isRtl
            ? `${durationDays} أيام · عمر السائق: ${driverAge} سنة`
            : `${durationDays} days · Driver: ${driverAge} years`}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. INVOICE BREAKDOWN CARD (Primary Brand Emerald Border)                  */}
      {/* ========================================================================= */}
      <div className="rounded-[22px] border-2 border-[#14532D] bg-white p-6 shadow-sm">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3">
          <span className="text-xs sm:text-[13px] font-black uppercase tracking-wider text-slate-900">
            {isRtl ? "إجمالي سعر الإيجار" : "TOTAL RENTAL PRICE"}
          </span>
          {extrasCount > 0 && (
            <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs">
              +{extrasCount} {isRtl ? "إضافات" : "Extras"}
            </span>
          )}
        </div>

        {/* Giant Price Display */}
        <div className="mt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-[38px] font-black tracking-tight text-slate-950">
              {grandTotal.toLocaleString()}
            </span>
            <span className="text-lg font-bold text-slate-800">{currency}</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-emerald-700">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 text-[10px]">
              ✓
            </span>
            <span>
              {isRtl
                ? `لمدة ${durationDays} أيام`
                : `For ${durationDays} days`}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="my-4 border-t border-slate-200/80" />

        {/* Price Breakdown */}
        <div className="flex flex-col gap-3 text-xs sm:text-[13px]">
          {/* Daily Rate */}
          <div className="flex items-center justify-between text-slate-600">
            <span>{isRtl ? "السعر اليومي" : "Daily Rate"}</span>
            <span className="font-bold text-slate-900">
              {dailyRate} {currency}
            </span>
          </div>

          {/* Rental Cost */}
          <div className="flex items-center justify-between text-slate-600">
            <span>{isRtl ? "تكلفة الإيجار" : "Rental Cost"}</span>
            <span className="font-bold text-slate-900">
              {vehicleSubtotal.toLocaleString()} {currency}
            </span>
          </div>

          {/* Protection Plan if applicable */}
          {protectionSubtotal > 0 && (
            <div className="flex items-center justify-between text-slate-600">
              <span>{protectionPlanName || (isRtl ? "باقة الحماية" : "Protection Plan")}</span>
              <span className="font-bold text-slate-900">
                +{protectionSubtotal.toLocaleString()} {currency}
              </span>
            </div>
          )}

          {/* Selected Extras */}
          {extrasCount > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">
                  {isRtl ? "الإضافات المختارة" : "Selected Extras"}{" "}
                  <span className="font-semibold text-slate-900">{extrasCount}</span>
                </span>
                <span className="font-bold text-emerald-800">
                  +{extrasTotal.toLocaleString()} {currency}
                </span>
              </div>

              {/* Extra Items Pill Tags with functional delete button */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {extras.map((ex, idx) => (
                  <span
                    key={ex.id || idx}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onRemoveExtra?.(ex.id || ex.name);
                      }}
                      className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer p-0.5 rounded-full hover:bg-slate-200"
                      aria-label={`Remove ${ex.name}`}
                    >
                      ✕
                    </button>
                    <span>{ex.name}</span>
                    <span className="text-slate-900 font-bold">
                      {ex.totalPrice} {currency}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="my-4 border-t border-slate-200/80" />

        {/* Grand Total */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-black text-slate-900">
            {isRtl ? "المجموع الكلي" : "Grand Total"}
          </span>
          <span className="text-xl sm:text-2xl font-black text-[#14532D]">
            {grandTotal.toLocaleString()} {currency}
          </span>
        </div>

        {/* Primary Action Button (Brand Emerald) */}
        {primaryActionText && onPrimaryAction && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="mt-5 w-full rounded-xl bg-[#14532D] hover:bg-[#0f3d20] active:scale-[0.99] py-3.5 text-center text-sm font-black text-white transition-all shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] cursor-pointer"
          >
            {primaryActionText}
          </button>
        )}

        {helperText && (
          <p className="mt-2 text-center text-[11px] text-slate-500">
            {helperText}
          </p>
        )}

        {/* Secondary Action */}
        {onSecondaryAction && secondaryActionText && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white py-2.5 text-center text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            {secondaryActionText}
          </button>
        )}
      </div>
    </aside>
  );
}

export default BookingSummarySidebar;
