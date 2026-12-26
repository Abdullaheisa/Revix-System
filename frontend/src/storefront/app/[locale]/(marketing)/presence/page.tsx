"use client";

import { useLocale } from "next-intl";
import {
  PresenceHero,
  OperationalMarketsSection,
  PresenceContactSection,
  PresenceFAQSection,
  PresenceLegalAndQuestions,
} from "./_components";

export default function PresencePage() {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  return (
    <div className="flex flex-col bg-white min-h-screen">
      <h1 className="sr-only">
        {isAr
          ? "التواجد الجغرافي والأسواق التشغيلية — ريفيكس"
          : "Revix Global Fleet Presence"}
      </h1>

      {/* 1. Hero & Dual Command Centers */}
      <PresenceHero />

      {/* 2. Operational Markets by Region */}
      <OperationalMarketsSection />

      {/* 3. Get in Touch Contact Block */}
      <PresenceContactSection />

      {/* 4. Frequently Asked Questions (6 items in 2 columns) */}
      <PresenceFAQSection />

      {/* 5. Legal Disclaimer & Still Have Questions CTA */}
      <PresenceLegalAndQuestions />
    </div>
  );
}
