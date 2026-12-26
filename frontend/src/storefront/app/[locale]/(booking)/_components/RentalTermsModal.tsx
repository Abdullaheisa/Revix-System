"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";

export interface RentalTermItem {
  id: string;
  title: string;
  description: string;
  scope?: "BRANCH" | "COUNTRY";
}

interface RentalTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  terms: RentalTermItem[];
  vehicleTitle?: string;
}

function sanitizeTermHtml(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

export function RentalTermsModal({
  isOpen,
  onClose,
  terms,
  vehicleTitle,
}: RentalTermsModalProps) {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const [expandedId, setExpandedId] = useState<string | null>(terms[0]?.id ?? null);

  useEffect(() => {
    if (isOpen) {
      setExpandedId(terms[0]?.id ?? null);
    }
  }, [isOpen, terms]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || terms.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? "شروط وسياسات الإيجار" : "Rental Terms & Policies"}
    >
      <div
        dir={isAr ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-[#14532D]">
              <RevixIcon name="info" size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {isAr ? "شروط وسياسات الإيجار" : "Rental Terms & Policies"}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {vehicleTitle
                  ? isAr
                    ? `شروط ومتطلبات التأجير الخاصة بـ ${vehicleTitle}`
                    : `${vehicleTitle} — requirements & rental conditions`
                  : isAr
                  ? "متطلبات وشروط الاستئجار المعتمدة"
                  : "Requirements & rental conditions"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <RevixIcon name="x" size={16} />
          </button>
        </div>

        {/* Scrollable Accordion List */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-2.5 bg-slate-50/40">
          {terms.map((term) => {
            const isExpanded = expandedId === term.id;
            return (
              <div
                key={term.id}
                className={`rounded-2xl border bg-white transition-all overflow-hidden ${
                  isExpanded
                    ? "border-emerald-200 border-s-4 border-s-[#14532D] shadow-xs"
                    : "border-slate-200 hover:border-emerald-200/80"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : term.id)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-start cursor-pointer"
                  aria-expanded={isExpanded}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                        isExpanded ? "bg-[#00D26A]" : "bg-[#14532D]"
                      }`}
                    />
                    <span className="text-sm font-bold text-slate-900 truncate">
                      {term.title}
                    </span>
                  </div>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-transform ${
                      isExpanded
                        ? "border-emerald-200 bg-emerald-50 text-[#14532D] rotate-180"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    <RevixIcon name="chevron-down" size={14} />
                  </span>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-100">
                    <div
                      className="text-[13px] text-slate-600 leading-relaxed whitespace-pre-line prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeTermHtml(term.description),
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t border-slate-100 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] active:bg-[#0B2E19] text-white text-xs sm:text-sm font-extrabold tracking-wide uppercase transition-colors cursor-pointer shadow-xs"
          >
            {isAr ? "فهمت وأوافق" : "I UNDERSTAND & AGREE"}
          </button>
        </div>
      </div>
    </div>
  );
}
