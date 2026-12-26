"use client";

import type { HTMLAttributes } from "react";
import { useLocale } from "next-intl";
import { Button } from "@storefront/components/ui/Button";

export interface CTASectionBlockProps extends HTMLAttributes<HTMLDivElement> {
  heading: string;
  description: string;
  ctaLabel: string;
  onCtaClick?: () => void;
}

/**
 * Figma 02 — Shared Components: `CTASection`
 * - Balanced, refined typography scale for banner callouts
 * - Desktop: Horizontal layout (items-center, justify-between)
 * - Tablet & Mobile: Stacked layout with responsive button
 */
export function CTASectionBlock({
  heading,
  description,
  ctaLabel,
  onCtaClick,
  className = "",
  ...props
}: CTASectionBlockProps) {
  const locale = useLocale();
  const isAr = locale === "ar";

  return (
    <div
      className={`flex flex-col items-start justify-between gap-6 md:flex-row md:items-center md:gap-8 lg:gap-12 ${className}`.trim()}
      {...props}
    >
      <div className="flex max-w-[820px] flex-col gap-2 sm:gap-2.5">
        <h2
          className={
            isAr
              ? "text-[22px] sm:text-[25px] md:text-[28px] lg:text-[30px] font-bold text-revix-dark tracking-normal leading-[1.32]"
              : "text-[20px] sm:text-[24px] md:text-[26px] lg:text-[28px] font-bold text-revix-dark tracking-tight leading-[1.25]"
          }
        >
          {heading}
        </h2>
        <p
          className={
            isAr
              ? "text-[15px] sm:text-[16px] md:text-[17px] text-revix-secondary leading-relaxed font-normal"
              : "text-[14px] sm:text-[15px] md:text-[16px] text-revix-secondary leading-relaxed font-normal"
          }
        >
          {description}
        </p>
      </div>
      <div className="w-full shrink-0 md:w-auto">
        <Button
          variant="primary"
          onClick={onCtaClick}
          className="w-full md:w-auto px-7 sm:px-8 py-3 text-[15px] font-bold rounded-[10px] whitespace-nowrap shadow-sm hover:shadow-md transition-all"
        >
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
}
