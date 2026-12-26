"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface StorefrontBrandConfig {
  siteSlug: string;
  defaultLocale: "ar" | "en";
  includeLocalPartners: boolean;
  hero: {
    titleAr: string | null;
    titleEn: string | null;
    subtitleAr: string | null;
    subtitleEn: string | null;
    backgroundUrl: string | null;
  };
  brand: {
    name: string;
    legalName: string | null;
    logoUrl: string | null;
    brandColor: string;
    phone: string | null;
    whatsappPhone: string | null;
    email: string | null;
    address: string | null;
    city: string | null;
    countryCode: string | null;
    baseCurrency: string;
    operatingMode: string;
    socials: {
      instagram: string | null;
      facebook: string | null;
      x: string | null;
    };
  };
}

const StorefrontBrandContext = createContext<StorefrontBrandConfig | null>(null);

export function StorefrontBrandProvider({
  config,
  children,
}: {
  config: StorefrontBrandConfig | null;
  children: ReactNode;
}) {
  return (
    <StorefrontBrandContext.Provider value={config}>
      {children}
    </StorefrontBrandContext.Provider>
  );
}

export function useStorefrontBrand(): StorefrontBrandConfig | null {
  return useContext(StorefrontBrandContext);
}
