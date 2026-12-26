import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import StorefrontStoreProvider from "@storefront/lib/redux/StoreProvider";
import { CurrencyProvider } from "@storefront/lib/currency/CurrencyContext";
import { ToastProvider } from "@storefront/components/ui/Toast";
import { PartnerInquiryProvider } from "@storefront/components/shared/PartnerInquiryProvider";
import {
  StorefrontBrandProvider,
  type StorefrontBrandConfig,
} from "@storefront/lib/brand/StorefrontBrandContext";
import { buildBrandOverrideCss } from "@/lib/theme/brandPalette";
import BookingNavbar from "@storefront/components/layout/BookingNavbar";
import BookingFooter from "@storefront/components/layout/BookingFooter";
import arMessages from "@storefront/messages/ar.json";
import enMessages from "@storefront/messages/en.json";
import "@storefront/app/globals.css";

const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/v1\/?$/, "") ||
  "http://localhost:4000";

async function fetchSiteConfig(siteSlug: string): Promise<StorefrontBrandConfig | null> {
  try {
    const res = await fetch(
      `${API_ORIGIN}/api/v1/storefront/${encodeURIComponent(siteSlug)}/config`,
      { next: { revalidate: 15 } },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: StorefrontBrandConfig };
    return json?.ok && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export default async function StorefrontSiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string; siteSlug: string }>;
}) {
  const { locale, siteSlug } = await params;
  setRequestLocale(locale);
  const messages = locale === "ar" ? arMessages : enMessages;
  const dir = locale === "ar" ? "rtl" : "ltr";
  const siteConfig = await fetchSiteConfig(siteSlug);
  const brandCss = buildBrandOverrideCss("sf-branded", siteConfig?.brand?.brandColor);

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <StorefrontStoreProvider>
        <StorefrontBrandProvider config={siteConfig}>
          <CurrencyProvider>
            <ToastProvider>
              <PartnerInquiryProvider>
                <style>{brandCss}</style>
                <div
                  dir={dir}
                  className="sf-branded flex min-h-screen flex-col bg-white text-slate-900"
                  style={{
                    fontFamily:
                      locale === "ar"
                        ? "var(--font-plex-arabic), 'IBM Plex Sans Arabic', sans-serif"
                        : "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  <BookingNavbar />
                  <main className="flex-1">{children}</main>
                  <BookingFooter />
                </div>
              </PartnerInquiryProvider>
            </ToastProvider>
          </CurrencyProvider>
        </StorefrontBrandProvider>
      </StorefrontStoreProvider>
    </NextIntlClientProvider>
  );
}
