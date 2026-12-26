import type { ReactNode } from "react";
import BookingFooter from "@storefront/components/layout/BookingFooter";
import PartnershipNavbar from "@storefront/components/layout/PartnershipNavbar";
import { PartnerInquiryProvider } from "@storefront/components/shared/PartnerInquiryProvider";

interface MarketingLayoutProps {
  children: ReactNode;
}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <PartnerInquiryProvider>
      <div className="flex min-h-screen flex-col bg-revix-white">
        <PartnershipNavbar />
        <main className="flex-1">{children}</main>
        <BookingFooter />
      </div>
    </PartnerInquiryProvider>
  );
}
