import ContactPage from "@storefront/app/[locale]/(marketing)/contact/page";

export default async function SiteContactPage({
  params,
}: {
  params: Promise<{ locale: string; siteSlug: string }>;
}) {
  const { locale } = await params;
  return <ContactPage params={Promise.resolve({ locale })} />;
}
