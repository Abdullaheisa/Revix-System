"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import type { ExtraItemDef } from "./types";
import { resolveExtraIcon } from "@storefront/lib/booking/extra-icons";

export interface BookingExtrasSelectorProps {
  durationDays?: number;
  currency?: string;
  items?: ExtraItemDef[];
  locationName?: string;
  selectedExtras: Record<string, number>;
  onChange: (selected: Record<string, number>) => void;
  className?: string;
}

export function BookingExtrasSelector({
  durationDays = 5,
  currency = "USD",
  items = [],
  locationName = "",
  selectedExtras,
  onChange,
  className = "",
}: BookingExtrasSelectorProps) {
  const locale = useLocale();
  const isRtl = locale === "ar";

  // Toggle show all vs initial 2 options
  const [showAll, setShowAll] = useState(false);

  // Accordion state: by default first item is expanded
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({
    ...(items[0] ? { [items[0].id]: true } : {}),
  });

  // Modal state for the (?) info dialog
  const [modalItem, setModalItem] = useState<ExtraItemDef | null>(null);
  const [openFaqIndices, setOpenFaqIndices] = useState<Record<number, boolean>>({ 0: true });

  const toggleAccordion = (id: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleAdd = (id: string) => {
    onChange({
      ...selectedExtras,
      [id]: 1,
    });
  };

  const handleRemove = (id: string) => {
    const next = { ...selectedExtras };
    delete next[id];
    onChange(next);
  };

  const handleQtyChange = (id: string, delta: number, max = 3) => {
    const current =
      selectedExtras[id] || 0;
    const next = Math.max(1, Math.min(max, current + delta));
    onChange({
      ...selectedExtras,
      [id]: next,
    });
  };

  const visibleItems = showAll ? items : items.slice(0, 2);
  const remainingCount = Math.max(0, items.length - 2);

  return (
    <section
      aria-labelledby="rental-extras-heading"
      className={`rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs ${className}`.trim()}
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* 1. Header with Brand Emerald Accent Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            {/* Primary brand vertical accent bar (#14532D) */}
            <div className="h-4.5 w-1 rounded-full bg-[#14532D] shrink-0" />
            <h2
              id="rental-extras-heading"
              className="text-base sm:text-[17px] font-bold tracking-tight text-slate-900"
            >
              {isRtl ? "إضافات ومعدات الإيجار الاختيارية" : "Rental Add-ons & Extras"}
            </h2>
          </div>
          <p className="mt-0.5 text-[12px] text-slate-500 font-normal ps-3">
            {isRtl
              ? `المعدات والخدمات الإضافية المعتمدة المقدمة من ريفيكس في ${locationName}`
              : `Official optional equipment and services offered by Revix at ${locationName}`}
          </p>
        </div>

        {/* Counter Badge Pill */}
        <div className="self-start sm:self-center">
          <span className="inline-flex items-center rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200/70">
            {showAll
              ? (isRtl ? `${items.length} خيارات متاحة` : `${items.length} options available`)
              : (isRtl ? `عرض ${visibleItems.length} من ${items.length} خيارات` : `Showing ${visibleItems.length} of ${items.length} options`)}
          </span>
        </div>
      </div>

      {/* 2. Options List */}
      <div className="mt-3.5 flex flex-col gap-2.5">
        {visibleItems.map((extra) => {
          const qty =
            selectedExtras[extra.id] || 0;
          const isSelected = qty > 0;
          const isExpanded = !!expandedItems[extra.id];
          const unitPrice = extra.flatRate ?? extra.dailyRate * durationDays;

          return (
            <div
              key={extra.id}
              className={`rounded-xl border transition-all ${
                isSelected
                  ? "border-emerald-600/40 bg-[#F4F9F5]/30 shadow-2xs"
                  : "border-slate-200/90 bg-white hover:border-slate-300 shadow-2xs"
              }`}
            >
              {/* Card Header Row - Sleek & Compact */}
              <div
                className="flex items-center justify-between px-3.5 py-2.5 cursor-pointer select-none"
                onClick={() => toggleAccordion(extra.id)}
              >
                {/* Left: Icon + Title + Badge */}
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-emerald-50 text-[#14532D] border-emerald-200/70"
                  >
                    <RevixIcon name={resolveExtraIcon(extra)} size={18} className="text-[#14532D]" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h3 className="text-[14px] sm:text-[15px] font-bold text-slate-900 truncate">
                      {extra.name}
                    </h3>
                    {extra.badge && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-bold text-[#14532D]">
                        <span className="text-emerald-700">★</span>
                        <span>
                          {isRtl && extra.badge === "Family Favorite"
                            ? "المفضلة للعائلات"
                            : extra.badge}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Info (?) Button + Chevron */}
                <div className="flex items-center gap-1.5 shrink-0 ms-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalItem(extra);
                      setOpenFaqIndices({ 0: true });
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#14532D] hover:text-emerald-800 hover:bg-emerald-50/80 transition-colors cursor-pointer"
                    aria-label={`More information about ${extra.name}`}
                    title="Information & FAQs"
                  >
                    <svg
                      className="w-4.5 h-4.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <path d="M12 17h.01" />
                    </svg>
                  </button>

                  <span className="flex h-7 w-7 items-center justify-center text-slate-400">
                    <RevixIcon
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={15}
                    />
                  </span>
                </div>
              </div>

              {/* Accordion Body: Description + Price + Add Action */}
              {isExpanded && (
                <div className="border-t border-slate-100/90 px-3.5 pb-3.5 pt-2.5 animate-in fade-in duration-150">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Description */}
                    <p className="text-[12.5px] leading-relaxed text-slate-600 font-normal max-w-lg">
                      {extra.description}
                    </p>

                    {/* Price and Add Button Container */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      {/* Price Column */}
                      <div className="text-start sm:text-end">
                        <div className="flex items-baseline gap-1">
                          <span className="text-[11px] font-bold text-slate-500">
                            {currency}
                          </span>
                          <span className="text-lg font-black text-slate-900">
                            {unitPrice}
                          </span>
                        </div>
                        <span className="text-[9.5px] font-bold tracking-wider uppercase text-slate-400 block">
                          {isRtl
                            ? `الإجمالي لـ ${durationDays} أيام`
                            : `TOTAL FOR ${durationDays} DAYS`}
                        </span>
                      </div>

                      {/* Add Button or Stepper */}
                      {isSelected ? (
                        <div className="flex items-center gap-1.5">
                          {/* Stepper */}
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white shadow-2xs">
                            <button
                              type="button"
                              onClick={() =>
                                handleQtyChange(extra.id, -1, extra.maxQuantity)
                              }
                              disabled={qty <= 1}
                              className="px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed rounded-s-lg cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-6 text-center text-xs font-bold text-slate-900">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleQtyChange(extra.id, 1, extra.maxQuantity)
                              }
                              disabled={qty >= (extra.maxQuantity ?? 3)}
                              className="px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed rounded-e-lg cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          {/* Remove button */}
                          <button
                            type="button"
                            onClick={() => handleRemove(extra.id)}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                          >
                            {isRtl ? "إزالة" : "Remove"}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAdd(extra.id)}
                          className="px-4 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0f3d20] active:scale-[0.98] text-white font-bold text-xs shadow-2xs transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <span className="text-sm font-bold">+</span>
                          <span>{isRtl ? "إضافة" : "Add"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. View More / Show Fewer Options Button */}
      {items.length > 2 && (
        <div className="mt-3">
          {!showAll ? (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="w-full py-2.5 rounded-full border border-dashed border-slate-300 text-slate-700 hover:border-[#14532D] hover:text-[#14532D] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer bg-slate-50/40 hover:bg-emerald-50/20"
            >
              <RevixIcon name="chevron-down" size={14} />
              <span>
                {isRtl
                  ? `عرض المزيد من الإضافات (+${remainingCount} متاحة)`
                  : `View more add-ons (+${remainingCount} more available)`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className="w-full py-2.5 rounded-full border border-slate-800 text-slate-800 hover:bg-slate-50 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <RevixIcon name="chevron-up" size={14} />
              <span>{isRtl ? "عرض خيارات أقل" : "Show fewer options"}</span>
            </button>
          )}
        </div>
      )}

      {/* 4. Information & Terms Modal Dialog */}
      {modalItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs animate-in fade-in"
          onClick={() => setModalItem(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            dir={isRtl ? "rtl" : "ltr"}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {modalItem.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 font-medium">
                  {isRtl
                    ? "معلومات الخدمة والأسئلة الشائعة"
                    : "Service information & frequently asked questions"}
                </p>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer shrink-0 text-xs"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="mt-4 flex flex-col gap-3">
              {/* Extra Overview Card */}
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900">
                    {isRtl ? "تفاصيل ونطاق الخدمة" : "Service Overview"}
                  </h4>
                  {modalItem.badge && (
                    <span className="text-[10px] font-bold text-[#14532D] bg-emerald-100/80 px-2 py-0.5 rounded-md">
                      {modalItem.badge}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-slate-700 leading-relaxed font-normal">
                  {modalItem.description ||
                    (isRtl
                      ? "خدمة إضافية متاحة مع هذا الحجز."
                      : "Add-on service available with this rental.")}
                </p>
              </div>

              {/* Questions & Answers (FAQs) Section */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 px-0.5 pt-1">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-100 text-sky-800 shrink-0">
                    <RevixIcon name="info" size={12} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {isRtl
                      ? "الأسئلة الشائعة حول هذه الإضافة"
                      : "Frequently Asked Questions (FAQs)"}
                  </h4>
                </div>

                {modalItem.faqs && modalItem.faqs.length > 0 ? (
                  <div className="space-y-2 pt-1">
                    {modalItem.faqs.map((faq, idx) => {
                      const isOpen = openFaqIndices[idx] ?? idx === 0;
                      return (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 bg-white transition-all overflow-hidden shadow-2xs"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setOpenFaqIndices((prev) => ({
                                ...prev,
                                [idx]: !isOpen,
                              }))
                            }
                            className="flex w-full items-center justify-between p-3.5 text-start font-bold text-slate-900 text-xs hover:text-[#14532D] transition-colors cursor-pointer gap-2"
                          >
                            <span className="flex items-start gap-2">
                              <span className="text-[#14532D] font-extrabold shrink-0 mt-0.5">
                                Q{idx + 1}.
                              </span>
                              <span className="leading-snug">
                                {faq.question}
                              </span>
                            </span>
                            <RevixIcon
                              name={isOpen ? "chevron-up" : "chevron-down"}
                              size={14}
                              className="text-slate-400 shrink-0"
                            />
                          </button>

                          {isOpen && (
                            <div className="p-3.5 pt-0 text-xs text-slate-600 leading-relaxed font-normal border-t border-slate-100 animate-in fade-in duration-150">
                              <p>{faq.answer}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-center">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {isRtl
                        ? "لا توجد أسئلة مخصصة لهذه الخدمة بعد. يسعد فريق الدعم وموظفو الفرع الإجابة عن أي استفسار عند الاستلام."
                        : "No custom FAQs added for this service yet. Our branch staff and support team will be happy to answer any questions at vehicle pickup."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default BookingExtrasSelector;
