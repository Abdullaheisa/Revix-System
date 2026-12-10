"use client";

import { useLocale, useTranslations } from "next-intl";
import { HomeNavbar } from "@/components/home/HomeNavbar";
import { HomeHeroSection } from "@/components/home/HomeHeroSection";
import { HomeProblemSection } from "@/components/home/HomeProblemSection";
import { HomeBranchesSection } from "@/components/home/HomeBranchesSection";
import { HomeComparisonSection } from "@/components/home/HomeComparisonSection";
import { HomeVehicleFileSection } from "@/components/home/HomeVehicleFileSection";
import { HomeNetworkSection } from "@/components/home/HomeNetworkSection";
import { HomeCloseSection } from "@/components/home/HomeCloseSection";
import { WebMcpRegistrar } from "@/components/agent/WebMcpRegistrar";
import { RevixSystemIntroSplash } from "@/components/shared/RevixSystemIntroSplash";
import type {
  HomeHeroCopy,
  HomeHeroPreviewCopy,
  HomeNavCopy,
  HomeNetworksCopy,
} from "@/components/home/types";

export function HomePage() {
  const locale = useLocale();
  const t = useTranslations("home");
  const isRtl = locale === "ar";

  const nav: HomeNavCopy = {
    brandName: t("nav.brandName"),
    brandDescriptor: t("nav.brandDescriptor"),
    brandAriaLabel: t("nav.brandAriaLabel"),
    platform: t("nav.platform"),
    networks: t("nav.networks"),
    integrations: t("nav.integrations"),
    plans: t("nav.plans"),
    faq: t("nav.faq"),
    login: t("nav.login"),
    createAccount: t("nav.createAccount"),
    openMenu: t("nav.openMenu"),
    closeMenu: t("nav.closeMenu"),
    mobileDrawerLabel: t("nav.mobileDrawerLabel"),
    primaryNavLabel: t("nav.primaryNavLabel"),
  };

  const hero: HomeHeroCopy = {
    headlineLineOne: t("hero.headlineLineOne"),
    headlineLineTwo: t("hero.headlineLineTwo"),
    description: t("hero.description"),
    primaryCta: t("hero.primaryCta"),
    secondaryCta: t("hero.secondaryCta"),
    labels: {
      l1: t("hero.labels.l1"),
      l2: t("hero.labels.l2"),
      l3: t("hero.labels.l3"),
    },
  };

  const preview: HomeHeroPreviewCopy = {
    regionLabel: t("heroPreview.regionLabel"),
    workspacePath: t("heroPreview.workspacePath"),
    sampleBadge: t("heroPreview.sampleBadge"),
    companyLabel: t("heroPreview.companyLabel"),
    companyValue: t("heroPreview.companyValue"),
    branchLabel: t("heroPreview.branchLabel"),
    branchValue: t("heroPreview.branchValue"),
    sidebar: {
      overview: t("heroPreview.sidebar.overview"),
      sales: t("heroPreview.sidebar.sales"),
      operations: t("heroPreview.sidebar.operations"),
      finance: t("heroPreview.sidebar.finance"),
      settings: t("heroPreview.sidebar.settings"),
    },
    kpis: {
      totalLabel: t("heroPreview.kpis.totalLabel"),
      totalValue: t("heroPreview.kpis.totalValue"),
      availableLabel: t("heroPreview.kpis.availableLabel"),
      availableValue: t("heroPreview.kpis.availableValue"),
      activeLabel: t("heroPreview.kpis.activeLabel"),
      activeValue: t("heroPreview.kpis.activeValue"),
      returnsLabel: t("heroPreview.kpis.returnsLabel"),
      returnsValue: t("heroPreview.kpis.returnsValue"),
    },
    activityHeading: t("heroPreview.activityHeading"),
    activitySubheading: t("heroPreview.activitySubheading"),
    rows: {
      r1Vehicle: t("heroPreview.rows.r1Vehicle"),
      r1Meta: t("heroPreview.rows.r1Meta"),
      r1Amount: t("heroPreview.rows.r1Amount"),
      r1Status: t("heroPreview.rows.r1Status"),
      r2Vehicle: t("heroPreview.rows.r2Vehicle"),
      r2Meta: t("heroPreview.rows.r2Meta"),
      r2Amount: t("heroPreview.rows.r2Amount"),
      r2Status: t("heroPreview.rows.r2Status"),
      r3Vehicle: t("heroPreview.rows.r3Vehicle"),
      r3Meta: t("heroPreview.rows.r3Meta"),
      r3Amount: t("heroPreview.rows.r3Amount"),
      r3Status: t("heroPreview.rows.r3Status"),
    },
    branchSummaryTitle: t("heroPreview.branchSummaryTitle"),
    branchSummaryItems: {
      b1Name: t("heroPreview.branchSummaryItems.b1Name"),
      b1Meta: t("heroPreview.branchSummaryItems.b1Meta"),
      b1Value: t("heroPreview.branchSummaryItems.b1Value"),
      b2Name: t("heroPreview.branchSummaryItems.b2Name"),
      b2Meta: t("heroPreview.branchSummaryItems.b2Meta"),
      b2Value: t("heroPreview.branchSummaryItems.b2Value"),
    },
  };

  const networks: HomeNetworksCopy = {
    eyebrow: t("networks.eyebrow"),
    headline: t("networks.headline"),
    description: t("networks.description"),
    supportingCopy: t("networks.supportingCopy"),
    independent: {
      title: t("networks.independent.title"),
      b1: t("networks.independent.b1"),
      b2: t("networks.independent.b2"),
      b3: t("networks.independent.b3"),
    },
    network: {
      title: t("networks.network.title"),
      b1: t("networks.network.b1"),
      b2: t("networks.network.b2"),
      b3: t("networks.network.b3"),
    },
    diagram: {
      mainLabel: t("networks.diagram.mainLabel"),
      mainTitle: t("networks.diagram.mainTitle"),
      mainScopeNote: t("networks.diagram.mainScopeNote"),
      permissionBadge: t("networks.diagram.permissionBadge"),
      privateBadge: t("networks.diagram.privateBadge"),
      partnerOneName: t("networks.diagram.partnerOneName"),
      partnerOneDetail: t("networks.diagram.partnerOneDetail"),
      partnerTwoName: t("networks.diagram.partnerTwoName"),
      partnerTwoDetail: t("networks.diagram.partnerTwoDetail"),
    },
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <RevixSystemIntroSplash />
      <WebMcpRegistrar />
      <div className="sticky top-0 z-40">
        <HomeNavbar nav={nav} />
      </div>

      <main>
        <HomeHeroSection isRtl={isRtl} hero={hero} preview={preview} />
        <HomeProblemSection isRtl={isRtl} />
        <HomeBranchesSection isRtl={isRtl} />
        <HomeComparisonSection isRtl={isRtl} />
        <HomeVehicleFileSection isRtl={isRtl} />
        <HomeNetworkSection isRtl={isRtl} networks={networks} />
        <HomeCloseSection isRtl={isRtl} />
      </main>
    </div>
  );
}
