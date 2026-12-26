import BookingHomePage from "./BookingHomePage";
import { buildHomepageJsonLd, buildLandingMetadata, jsonLd } from "@storefront/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return buildLandingMetadata("booking", (await params).locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const structuredData = buildHomepageJsonLd(locale);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <BookingHomePage />
    </>
  );
}
