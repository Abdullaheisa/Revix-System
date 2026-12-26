export type StorefrontLocale = "ar" | "en";
export type ProfitMarginType = "none" | "percent" | "fixed_per_day" | "fixed_per_booking";
export type StorefrontExtraPricingType = "per_day" | "per_booking";

export interface CompanyWebsiteRecord {
  id: string;
  companyId: string;
  siteSlug: string;
  customDomain: string | null;
  isEnabled: boolean;
  heroTitleAr: string | null;
  heroTitleEn: string | null;
  heroSubtitleAr: string | null;
  heroSubtitleEn: string | null;
  heroBackgroundUrl: string | null;
  whatsappPhone: string | null;
  supportEmail: string | null;
  bookingNotificationEmail: string | null;
  whatsappNotificationsEnabled: boolean;
  profitMarginType: ProfitMarginType;
  profitMarginValue: number;
  applyProfitToOwnFleet: boolean;
  applyProfitToLocalPartners: boolean;
  socialInstagram: string | null;
  socialFacebook: string | null;
  socialX: string | null;
  defaultLocale: StorefrontLocale;
  includeLocalPartners: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpsertCompanyWebsiteInput {
  siteSlug: string;
  customDomain?: string | null;
  isEnabled: boolean;
  heroTitleAr?: string | null;
  heroTitleEn?: string | null;
  heroSubtitleAr?: string | null;
  heroSubtitleEn?: string | null;
  heroBackgroundUrl?: string | null;
  whatsappPhone?: string | null;
  supportEmail?: string | null;
  bookingNotificationEmail?: string | null;
  whatsappNotificationsEnabled?: boolean;
  profitMarginType?: ProfitMarginType;
  profitMarginValue?: number;
  applyProfitToOwnFleet?: boolean;
  applyProfitToLocalPartners?: boolean;
  socialInstagram?: string | null;
  socialFacebook?: string | null;
  socialX?: string | null;
  defaultLocale: StorefrontLocale;
  includeLocalPartners: boolean;
}

export interface StorefrontCustomerRecord {
  id: string;
  websiteId: string;
  fullName: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  status: "active" | "disabled";
  createdAt: Date;
  updatedAt: Date;
}

export interface StorefrontCustomerSessionRecord {
  id: string;
  customerId: string;
  websiteId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface StorefrontExtraRecord {
  id: string;
  websiteId: string;
  companyId: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  pricingType: StorefrontExtraPricingType;
  price: number;
  maxQuantity: number;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStorefrontExtraInput {
  websiteId: string;
  companyId: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  pricingType: StorefrontExtraPricingType;
  price: number;
  maxQuantity?: number;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateStorefrontExtraInput {
  nameAr?: string;
  nameEn?: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  pricingType?: StorefrontExtraPricingType;
  price?: number;
  maxQuantity?: number;
  isActive?: boolean;
  sortOrder?: number;
}
