import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { buildLandingMetadata } from "@storefront/lib/seo";
import { hasLocale } from "next-intl";
import { routing } from "@storefront/i18n/routing";

import HeroSection from "../_components/home/HeroSection";
import TransparentPartnershipTermsSection from "../_components/home/TransparentPartnershipTermsSection";
import WhoWereLookingForSection from "../_components/home/WhoWereLookingForSection";
import HowItWorksSection from "../_components/home/HowItWorksSection";
import TwoBrandsOneFleetSection from "../_components/home/TwoBrandsOneFleetSection";
import WhatRevixIsAndIsNotSection from "../_components/home/WhatRevixIsAndIsNotSection";
import PartnershipBenefitsSection from "../_components/home/PartnershipBenefitsSection";
import PartnershipFinalCTASection from "../_components/home/PartnershipFinalCTASection";
import { ScrollProgressBar } from "@storefront/components/shared/ScrollProgressBar";


interface PartnershipLandingPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PartnershipLandingPageProps): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  return buildLandingMetadata("partner", resolvedLocale);
}

export default async function PartnershipLandingPage({
  params,
}: PartnershipLandingPageProps) {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolvedLocale);

  return (
    <div className="flex flex-col relative">
      <ScrollProgressBar />
      <HeroSection />
      <TransparentPartnershipTermsSection />
      <WhoWereLookingForSection />
      <HowItWorksSection />
      <TwoBrandsOneFleetSection />
      <WhatRevixIsAndIsNotSection />
      <PartnershipBenefitsSection />
      <PartnershipFinalCTASection />

    </div>
  );
}
