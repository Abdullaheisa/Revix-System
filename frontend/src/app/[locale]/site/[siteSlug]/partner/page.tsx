import PartnershipLandingPage from "@storefront/app/[locale]/(marketing)/partner/page";

export default async function SitePartnerPage({
  params,
}: {
  params: Promise<{ locale: string; siteSlug: string }>;
}) {
  const { locale } = await params;
  return <PartnershipLandingPage params={Promise.resolve({ locale })} />;
}
