"use client";

import { useLocale } from "next-intl";
import {
  BenchmarkingHero,
  CostModelComparisonSection,
  TheRevixDifferenceSection,
  CompetitiveAdvantagesSection,
} from "./_components";

export default function BenchmarkingPage() {
  const locale = useLocale();
  const isAr = locale.startsWith("ar");

  return (
    <div className="flex flex-col bg-white min-h-screen">
      <h1 className="sr-only">
        {isAr
          ? "مقارنة النماذج والتكاليف — ريفيكس"
          : "Revix Market Benchmarking & Model Comparison"}
      </h1>

      {/* 1. Page Introduction / Hero */}
      <BenchmarkingHero />

      {/* 2. Cost and Model Comparison Table + The Bottom Line */}
      <CostModelComparisonSection />

      {/* 3. The Revix Difference */}
      <TheRevixDifferenceSection />

      {/* 4. Revix's Competitive Advantages */}
      <CompetitiveAdvantagesSection />
    </div>
  );
}
