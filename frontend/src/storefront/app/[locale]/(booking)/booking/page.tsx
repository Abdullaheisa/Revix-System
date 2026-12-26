import BookingHomePage from "../BookingHomePage";
import { buildLandingMetadata } from "@storefront/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return buildLandingMetadata("booking", (await params).locale);
}

export default function BookingSearchPage() {
  return <BookingHomePage />;
}
