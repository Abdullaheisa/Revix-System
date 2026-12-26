"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@storefront/components/ui/Button";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { usePartnerInquiryModal } from "@storefront/components/shared/PartnerInquiryProvider";

export default function HeroSection() {
  const t = useTranslations("HomeSections.hero");
  const isAr = useLocale() === "ar";
  const { openPartnerInquiry } = usePartnerInquiryModal();

  return (
    <section className="relative isolate flex min-h-[calc(100svh-72px)] w-full flex-col overflow-hidden bg-[#f7f6f2] sm:min-h-[calc(100svh-80px)] md:justify-center xl:min-h-[calc(100svh-96px)]">
      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <div className="px-6 pt-10 pb-8 sm:px-10 md:w-1/2 md:py-12 lg:px-14">
          <h1 className="text-balance text-3xl! font-extrabold leading-[1.12]! text-revix-dark sm:text-4xl! xl:text-[48px]!">
            <span className="block">{isAr ? "انطلق عالمياً." : "Go international."}</span>
            <span className="mt-1 block text-revix-primary">{isAr ? "وابقَ أنت." : "Stay unmistakably you."}</span>
          </h1>
          <p className="mt-4 max-w-[42ch] text-pretty text-sm leading-relaxed text-slate-700 sm:text-base">
            {t("description")}
          </p>
          <Button onClick={openPartnerInquiry} className="mt-6 min-h-11! rounded-full! px-6!">
            {t("primaryCta")}
            <RevixIcon name="arrow-right" size={15} className="rtl:rotate-180" />
          </Button>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 max-md:top-[34%]">
        <Image
          src="/images/partnership/hero-kuwait-editorial.webp"
          alt=""
          fill
          preload
          unoptimized
          sizes="100vw"
          className="object-cover object-[70%_center] md:object-[62%_center] md:rtl:-scale-x-100"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#f7f6f2] via-[#f7f6f2]/85 via-16% to-transparent to-52% md:bg-linear-to-r md:via-32% md:to-62% md:rtl:bg-linear-to-l" />
      </div>
    </section>
  );
}
