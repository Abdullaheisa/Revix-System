"use client";

import { useLocale } from "next-intl";
import {
  NetworkHero,
  HowBookingsReachYou,
  PartnerNetworkDirectory,
  NetworkPartnershipInvitation,
} from "./_components";

export default function NetworkPage() {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  return (
    <div className="flex flex-col bg-white min-h-screen">
      <h1 className="sr-only">
        {isAr
          ? "شبكة التوزيع وقنوات الوصول للمشغلين — ريفيكس"
          : "Revix Global Distribution Network"}
      </h1>

      {/* 1. Page Introduction (Hero) */}
      <NetworkHero />

      {/* 2. How Bookings Reach You */}
      <HowBookingsReachYou />

      {/* 3. Partner Network Directory (with interactive category filter) */}
      <PartnerNetworkDirectory />

      {/* 4. Ready to Join the Network Invitation CTA */}
      <NetworkPartnershipInvitation />
    </div>
  );
}
