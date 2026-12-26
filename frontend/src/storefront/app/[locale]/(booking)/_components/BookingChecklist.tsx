"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export interface BookingChecklistProps {
  pickupTime?: string;
  className?: string;
}

export function BookingChecklist({
  pickupTime = "10:00",
  className = "",
}: BookingChecklistProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";

  // First item open by default; clicking another accordion item closes the currently open one
  const [activeItem, setActiveItem] = useState<string | null>("pickup");

  const toggleItem = (key: string) => {
    setActiveItem((prev) => (prev === key ? null : key));
  };

  return (
    <section
      aria-label={isRtl ? "قائمة متطلبات الاستلام" : "Your Checklist"}
      className={`rounded-[20px] border border-slate-200/90 bg-white p-6 sm:p-7 shadow-2xs transition-all ${className}`.trim()}
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Title with brand emerald underline accent bar */}
      <div className="mb-6">
        <h3 className="text-xl sm:text-[22px] font-black tracking-tight text-slate-900">
          {isRtl ? "قائمة متطلبات الاستلام" : "Your Checklist"}
        </h3>
        <div className="mt-2 h-1 w-14 rounded-full bg-[#14532D]" />
      </div>

      <div className="divide-y divide-slate-100">
        {/* ========================================================================= */}
        {/* 1. Pick-up time                                                           */}
        {/* ========================================================================= */}
        <div className="py-4 first:pt-0">
          <button
            type="button"
            onClick={() => toggleItem("pickup")}
            className="flex w-full items-center justify-between gap-3 text-start transition-colors hover:text-[#14532D] cursor-pointer"
            aria-expanded={activeItem === "pickup"}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#14532D]">
                <RevixIcon name="clock" size={18} />
              </span>
              <span className="text-[15px] font-bold text-slate-900">
                {isRtl ? "وقت الاستلام" : "Pick-up time"}
              </span>
            </div>
            <span className="text-slate-400 transition-transform">
              <RevixIcon
                name={activeItem === "pickup" ? "chevron-up" : "chevron-down"}
                size={16}
              />
            </span>
          </button>

          {activeItem === "pickup" && (
            <div className={`mt-3 text-[13px] leading-relaxed text-slate-600 animate-in fade-in duration-150 ${isRtl ? "pe-11" : "ps-11"}`}>
              {isRtl ? (
                <p>
                  لاستلام مفاتيح سيارتك، يجب الحضور في موعد الاستلام المحدد:{" "}
                  <strong className="font-bold text-slate-900">{pickupTime}</strong>. يتم
                  حجز السيارات لفترة وجيزة، وقد يتم تخصيصها لعميل آخر في حال
                  التأخر دون إخطار مسبق.
                </p>
              ) : (
                <p>
                  To receive your keys, you must collect the car at your scheduled
                  pick-up time:{" "}
                  <strong className="font-bold text-slate-900">{pickupTime}</strong>.
                  Vehicles are held briefly, then may be reassigned to another
                  customer in case of late arrival without notice.
                </p>
              )}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 2. Required documents                                                     */}
        {/* ========================================================================= */}
        <div className="py-4">
          <button
            type="button"
            onClick={() => toggleItem("documents")}
            className="flex w-full items-center justify-between gap-3 text-start transition-colors hover:text-[#14532D] cursor-pointer"
            aria-expanded={activeItem === "documents"}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#14532D]">
                <RevixIcon name="file-text" size={18} />
              </span>
              <span className="text-[15px] font-bold text-slate-900">
                {isRtl ? "المستندات المطلوبة" : "Required documents"}
              </span>
            </div>
            <span className="text-slate-400 transition-transform">
              <RevixIcon
                name={activeItem === "documents" ? "chevron-up" : "chevron-down"}
                size={16}
              />
            </span>
          </button>

          {activeItem === "documents" && (
            <div className={`mt-3 text-[13px] leading-relaxed text-slate-600 animate-in fade-in duration-150 ${isRtl ? "pe-11" : "ps-11"}`}>
              {isRtl ? (
                <ul className="space-y-1.5 list-disc list-inside text-slate-700">
                  <li>بطاقة هوية وطنية سارية أو جواز سفر (للزوار الدوليين)</li>
                  <li>رخصة قيادة (أصلية وسارية الصلاحية)</li>
                  <li>بطاقة ائتمان (يجب أن تطابق اسم السائق الرئيسي لمبلغ التأمين)</li>
                  <li>
                    قسيمة شراء ريفيكس <strong className="font-bold text-slate-900">Revix</strong> (تأكيد رقمي أو مطبوع)
                  </li>
                </ul>
              ) : (
                <ul className="space-y-1.5 list-disc list-inside text-slate-700">
                  <li>A valid ID or Passport (for international visitors)</li>
                  <li>Driver’s license (original &amp; valid)</li>
                  <li>Credit card (must match the main driver’s name for deposit)</li>
                  <li>
                    <strong className="font-bold text-slate-900">Revix</strong> Purchase Voucher (digital or printed confirmation)
                  </li>
                </ul>
              )}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 3. Deposit details                                                        */}
        {/* ========================================================================= */}
        <div className="py-4 last:pb-0">
          <button
            type="button"
            onClick={() => toggleItem("deposit")}
            className="flex w-full items-center justify-between gap-3 text-start transition-colors hover:text-[#14532D] cursor-pointer"
            aria-expanded={activeItem === "deposit"}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#14532D]">
                <RevixIcon name="credit-card" size={18} />
              </span>
              <span className="text-[15px] font-bold text-slate-900">
                {isRtl ? "تفاصيل الوديعة والتأمين" : "Deposit details"}
              </span>
            </div>
            <span className="text-slate-400 transition-transform">
              <RevixIcon
                name={activeItem === "deposit" ? "chevron-up" : "chevron-down"}
                size={16}
              />
            </span>
          </button>

          {activeItem === "deposit" && (
            <div className={`mt-3 text-[13px] leading-relaxed text-slate-600 animate-in fade-in duration-150 ${isRtl ? "pe-11" : "ps-11"}`}>
              {isRtl ? (
                <p>
                  يتم حجز مبلغ تأمين مسترد على بطاقتك الائتمانية لدى مكتب الاستلام.
                  يتم فك الحجز تلقائياً بعد إعادة السيارة وفقاً لشروط الإيجار المعتمدة.
                </p>
              ) : (
                <p>
                  A refundable security deposit is held on your credit card at the
                  rental counter. The hold is automatically released after returning
                  the vehicle in accordance with rental conditions.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default BookingChecklist;
