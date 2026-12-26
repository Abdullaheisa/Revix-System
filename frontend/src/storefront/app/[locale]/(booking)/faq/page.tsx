import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@storefront/i18n/routing";
import FAQPageClient from "./FAQPageClient";

interface FAQPageServerProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({
  params,
}: FAQPageServerProps): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolvedLocale);

  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "FAQPage.meta",
  });

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${resolvedLocale}/faq`,
      languages: {
        en: "/en/faq",
        ar: "/ar/faq",
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
  };
}

export default async function FAQPage({ params }: FAQPageServerProps) {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  setRequestLocale(resolvedLocale);

  return <FAQPageClient locale={resolvedLocale} />;
}
