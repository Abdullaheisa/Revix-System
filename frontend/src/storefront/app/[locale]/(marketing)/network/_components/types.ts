export type PartnerCategoryKey =
  | "all"
  | "connectedPartners"
  | "revixDirect";

export interface PartnerItem {
  id: string;
  name: string;
  category: string;
  categoryKey: Exclude<PartnerCategoryKey, "all">;
  description: string;
  url: string;
  logoUrl?: string | null;
}

export interface BookingChannelItem {
  id: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionUrl?: string;
}
