import type { FAQCategoryKey, FAQItem } from "@storefront/data/faqData";

export interface FAQPageProps {
  initialCategory?: FAQCategoryKey;
  initialQuery?: string;
}

export interface FAQCategoryFilterProps {
  selectedCategory: FAQCategoryKey;
  onSelectCategory: (category: FAQCategoryKey) => void;
  categoryCounts: Record<FAQCategoryKey, number>;
}

export interface FAQHeroProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalFiltered: number;
  totalCount: number;
}

export interface FAQAccordionListProps {
  items: FAQItem[];
  locale: string;
  openIds: Record<string, boolean>;
  onToggle: (id: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onResetFilters: () => void;
  searchQuery: string;
}
