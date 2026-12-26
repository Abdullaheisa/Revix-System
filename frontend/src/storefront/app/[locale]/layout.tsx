import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import type { ReactNode } from "react";
import { routing } from "@storefront/i18n/routing";
import StoreProvider from "@storefront/lib/redux/StoreProvider";
import { ToastProvider } from "@storefront/components/ui/Toast";
import { CurrencyProvider } from "@storefront/lib/currency/CurrencyContext";
import { ClientStoragePurge } from "@storefront/components/shared/ClientStoragePurge";
import { LocaleHistorySync } from "@storefront/components/shared/LocaleHistorySync";
import { SmoothScroller } from "@storefront/components/shared/SmoothScroller";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, "children">): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "Metadata",
  });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function LocaleRootLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages({ locale });
  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={direction}
      className={`${jakarta.variable} ${plexArabic.variable}`}
      suppressHydrationWarning
    >
      <head />
      <body className="min-h-screen bg-revix-white text-revix-dark antialiased">
        <NextIntlClientProvider
          key={locale}
          locale={locale}
          messages={messages}
        >
          <StoreProvider>
            <LocaleHistorySync />
              <CurrencyProvider>
              <ClientStoragePurge />
              <SmoothScroller />
              <ToastProvider>
                {children}
              </ToastProvider>
            </CurrencyProvider>
          </StoreProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
