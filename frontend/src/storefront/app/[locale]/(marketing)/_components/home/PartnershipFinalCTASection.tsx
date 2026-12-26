"use client";

import { useTranslations } from "next-intl";
import { CTASectionBlock } from "@storefront/components/shared/CTASectionBlock";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

export default function PartnershipFinalCTASection() {
  const t = useTranslations("HomeSections.finalCta");
  const { openPartnerInquiry } = usePartnerInquiryModal();

  return (
    <section
      id="partnership-cta"
      className="w-full border-b border-revix-border bg-revix-surface py-8 md:py-10 xl:py-12"
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 md:px-8">
        {/* CTA Announcement Banner with Become a Partner Button */}
        <ScrollReveal delay={100} direction="up" distance={20}>
          <div className="rounded-[20px] border border-revix-border bg-revix-white p-5 sm:p-6 md:p-7 shadow-2xs hover:shadow-sm transition-shadow duration-300">
            <CTASectionBlock
              heading={t("heading")}
              description={t("description")}
              ctaLabel={t("cta")}
              onCtaClick={openPartnerInquiry}
            />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
