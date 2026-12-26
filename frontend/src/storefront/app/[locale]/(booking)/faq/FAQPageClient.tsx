"use client";

import { useMemo, useState } from "react";
import Script from "next/script";
import { FAQ_CATEGORIES, FAQ_ITEMS } from "@storefront/data/faqData";
import type { FAQCategoryKey } from "@storefront/data/faqData";
import {
  FAQAccordionList,
  FAQCategoryFilter,
  FAQContactCTA,
  FAQHero,
} from "./_components";
import { ScrollReveal } from "@storefront/components/shared/ScrollReveal";

interface FAQPageClientProps {
  locale: string;
}

export default function FAQPageClient({ locale }: FAQPageClientProps) {
  const isAr = locale.startsWith("ar");

  // State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FAQCategoryKey>("all");

  // Initially open the first 2 questions for immediate discoverability
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [FAQ_ITEMS[0]?.id || "how_to_book"]: true,
    [FAQ_ITEMS[1]?.id || "required_documents"]: true,
  });

  // Toggle single item
  const handleToggle = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Expand all currently filtered items
  const handleExpandAll = () => {
    const next: Record<string, boolean> = {};
    filteredItems.forEach((item) => {
      next[item.id] = true;
    });
    setOpenIds(next);
  };

  // Collapse all
  const handleCollapseAll = () => {
    setOpenIds({});
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
  };

  // Filter items
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return FAQ_ITEMS.filter((item) => {
      // 1. Category filter
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }

      // 2. Search query filter
      if (q) {
        const questionText = (isAr ? item.question.ar : item.question.en).toLowerCase();
        const answerText = (isAr ? item.answer.ar : item.answer.en).toLowerCase();

        return questionText.includes(q) || answerText.includes(q);
      }

      return true;
    });
  }, [searchQuery, selectedCategory, isAr]);

  // Compute category counts based on current search query
  const categoryCounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const counts: Record<FAQCategoryKey, number> = {
      all: 0,
      general: 0,
      booking: 0,
      rental: 0,
    };

    FAQ_ITEMS.forEach((item) => {
      let matchesQuery = true;
      if (q) {
        const questionText = (isAr ? item.question.ar : item.question.en).toLowerCase();
        const answerText = (isAr ? item.answer.ar : item.answer.en).toLowerCase();

        matchesQuery = questionText.includes(q) || answerText.includes(q);
      }

      if (matchesQuery) {
        counts.all++;
        if (item.category in counts) {
          counts[item.category]++;
        }
      }
    });

    return counts;
  }, [searchQuery, isAr]);

  // Schema.org FAQPage structured data for SEO rich snippets
  const faqSchema = useMemo(() => {
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: isAr ? item.question.ar : item.question.en,
        acceptedAnswer: {
          "@type": "Answer",
          text: isAr ? item.answer.ar : item.answer.en,
        },
      })),
    };
  }, [isAr]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      {/* Schema.org JSON-LD */}
      <Script
        id="faq-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hero with Search and counters */}
      <FAQHero
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalFiltered={filteredItems.length}
        totalCount={FAQ_ITEMS.length}
      />

      {/* Main Content Area */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 flex flex-col gap-6 sm:gap-8">
        <ScrollReveal direction="up" distance={16} duration={450}>
          {/* Category Filter Tabs */}
          <FAQCategoryFilter
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            categoryCounts={categoryCounts}
          />

          {/* Accordion List with Smooth Expand & Collapse */}
          <FAQAccordionList
            items={filteredItems}
            locale={locale}
            openIds={openIds}
            onToggle={handleToggle}
            onExpandAll={handleExpandAll}
            onCollapseAll={handleCollapseAll}
            onResetFilters={handleResetFilters}
            searchQuery={searchQuery}
          />
        </ScrollReveal>

        {/* 24/7 Support and Contact CTA */}
        <ScrollReveal direction="up" distance={16} duration={450} delay={100}>
          <FAQContactCTA />
        </ScrollReveal>
      </div>
    </div>
  );
}
