import FAQPageClient from "@storefront/app/[locale]/(booking)/faq/FAQPageClient";

export default async function SiteFaqPage({
  params,
}: {
  params: Promise<{ locale: string; siteSlug: string }>;
}) {
  const { locale } = await params;
  return <FAQPageClient locale={locale} />;
}
