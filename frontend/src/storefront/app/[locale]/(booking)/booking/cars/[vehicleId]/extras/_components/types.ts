export type ProtectionTier = "basic" | "standard" | "full" | "included";

export interface ProtectionOption {
  tier: ProtectionTier;
  title: string;
  badge?: string;
  dailyPrice: number;
  currency: string;
  excessAmount: number;
  features: string[];
  recommended?: boolean;
}

export interface ExtraItemDef {
  id: string;
  name: string;
  description: string;
  dailyRate: number;
  flatRate?: number;
  priceLabel?: string;
  maxQuantity?: number;
  badge?: string;
  icon?: string;
  faqs?: Array<{ question: string; answer: string }>;
  detailedInfo?: {
    cancellationNotice?: string;
    termsSummary?: string[];
    whatIsText?: string;
    faqList?: { q: string; a: string }[];
  };
}
