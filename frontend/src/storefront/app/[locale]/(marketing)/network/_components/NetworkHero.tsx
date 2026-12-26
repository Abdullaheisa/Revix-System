"use client";

import { useTranslations } from "next-intl";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";
import { Button } from "@storefront/components/ui/Button";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export function NetworkHero() {
  const t = useTranslations("Network.hero");
  const { openPartnerInquiry } = usePartnerInquiryModal();

  return (
    <section className="bg-white border-b border-slate-200/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <ScrollReveal direction="up" distance={16} duration={450}>
          <div className="flex flex-col lg:flex-row lg:items-start gap-3 sm:gap-5 lg:gap-8">
            {/* Left Column: Title */}
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-[32px] font-bold text-slate-900 tracking-tight leading-snug">
                {t("title")}
              </h1>
            </div>

            {/* Right Column: Introduction and Action */}
            <div className="flex-1 flex flex-col items-start gap-3 sm:gap-4">
              <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
                {t("description")}
              </p>
              <Button
                variant="primary"
                onClick={openPartnerInquiry}
                className="group min-h-[40px] px-5 py-2 text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <span>{t("button")}</span>
                <span
                  className="inline-block transition-transform duration-200 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </Button>
            </div>
          </div>

          {/* Editorial punctuation (Green accent bar) */}
          <div
            className="mt-5 sm:mt-6 h-[3px] w-12 sm:w-16 bg-revix-primary rounded-full transition-all duration-500 hover:w-24"
            aria-hidden="true"
          />
        </ScrollReveal>
      </div>
    </section>
  );
}
