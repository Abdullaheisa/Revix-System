"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { Link } from "@storefront/i18n/navigation";
import { withSitePrefix } from "@storefront/lib/sitePath";

export interface BookingProgressIndicatorProps {
  currentStep: 1 | 2 | 3 | 4;
  vehicleId?: string;
  searchQuery?: string;
  className?: string;
}

interface StepItem {
  step: 1 | 2 | 3 | 4;
  labelEn: string;
  mobileLabelEn?: string;
  labelAr: string;
  mobileLabelAr?: string;
  href?: string;
}

const STEPS: StepItem[] = [
  {
    step: 1,
    labelEn: "Vehicle",
    labelAr: "السيارة",
    href: "/booking/results",
  },
  {
    step: 2,
    labelEn: "Extras",
    labelAr: "الإضافات",
  },
  {
    step: 3,
    labelEn: "Your details",
    mobileLabelEn: "Details",
    labelAr: "بياناتك",
    mobileLabelAr: "البيانات",
    href: "/booking/checkout",
  },
  {
    step: 4,
    labelEn: "Confirmation",
    mobileLabelEn: "Confirm",
    labelAr: "تأكيد الحجز",
    mobileLabelAr: "التأكيد",
  },
];

export function BookingProgressIndicator({
  currentStep,
  vehicleId,
  searchQuery,
  className = "",
}: BookingProgressIndicatorProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const isAr = locale === "ar";

  return (
    <nav
      aria-label="Booking progress"
      className={`w-full border-b border-[#E5E7EB] bg-white ${className}`.trim()}
    >
      <div className="mx-auto flex h-11 max-w-[1280px] items-center px-4 sm:px-6 lg:px-8">
        <ol className="flex items-center text-[12px] sm:text-[14px] whitespace-nowrap overflow-hidden select-none">
          {STEPS.map((s, index) => {
            const isCompleted = s.step < currentStep;
            const isCurrent = s.step === currentStep;
            const prefix = isCompleted ? "✓ " : `${s.step} `;
            const rawPath = s.step === 2 && vehicleId
              ? `/booking/cars/${encodeURIComponent(vehicleId)}/extras`
              : s.href;
            const path = rawPath ? withSitePrefix(rawPath, pathname) : undefined;
            const href = path && searchQuery ? `${path}?${searchQuery}` : path;

            const content = (
              <>
                {/* Mobile Label (<640px) */}
                <span className="inline sm:hidden">
                  {prefix}
                  {isAr
                    ? (s.mobileLabelAr ?? s.labelAr)
                    : (s.mobileLabelEn ?? s.labelEn)}
                </span>
                {/* Desktop / Tablet Label (>=640px) */}
                <span className="hidden sm:inline">
                  {prefix}
                  {isAr ? s.labelAr : s.labelEn}
                </span>
              </>
            );

            return (
              <li
                key={s.step}
                aria-current={isCurrent ? "step" : undefined}
                className="inline-flex items-center"
              >
                {/* Step Link / Text */}
                {isCompleted && href ? (
                  <Link
                    href={href}
                    className="font-medium text-[#111827] transition-colors hover:text-[#14532D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                  >
                    {content}
                  </Link>
                ) : isCurrent ? (
                  <span className="font-semibold text-[#14532D]">
                    {content}
                  </span>
                ) : (
                  <span className="text-[#6B7280]">
                    {content}
                  </span>
                )}

                {/* Arrow separator */}
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mx-1.5 sm:mx-2 select-none text-[#9CA3AF] shrink-0 text-[11px] sm:text-[13px] rtl:rotate-180 inline-block"
                  >
                    →
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
