import { baseApi } from "./baseApi";

export type StorefrontLocale = "ar" | "en";
export type ProfitMarginType = "none" | "percent" | "fixed_per_day" | "fixed_per_booking";
export type StorefrontExtraPricingType = "per_day" | "per_booking";

export interface StorefrontExtraDto {
  id: string;
  websiteId?: string;
  companyId?: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string | null;
  descriptionEn: string | null;
  pricingType: StorefrontExtraPricingType;
  price: number;
  maxQuantity: number;
  isActive?: boolean;
  sortOrder?: number;
}

export interface CompanyWebsiteDto {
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
  createdAt: string;
  updatedAt: string;
}

export interface CompanyWebsiteSettingsResponseDto {
  ok: true;
  data: {
    eligible: boolean;
    suggestedSlug: string;
    website: CompanyWebsiteDto | null;
    brand: {
      name: string;
      legalName: string;
      logoUrl: string | null;
      brandColor: string;
      phone: string;
      email: string;
      address: string;
      city: string;
      countryCode: string;
      baseCurrency: string;
      contractLanguage: StorefrontLocale;
      operatingMode: "independent" | "network_main" | "local_partner";
    };
  };
}

export const storefrontApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyWebsite: builder.query<CompanyWebsiteSettingsResponseDto, void>({
      query: () => "/workspace/website",
      providesTags: ["CompanyWebsite"],
    }),
    updateCompanyWebsite: builder.mutation<
      { ok: true; data: { website: CompanyWebsiteDto } },
      Record<string, unknown>
    >({
      query: (body) => ({ url: "/workspace/website", method: "PUT", body }),
      invalidatesTags: ["CompanyWebsite"],
    }),
    updateWebsiteProfitMargin: builder.mutation<
      { ok: true; data: { website: CompanyWebsiteDto } },
      {
        profitMarginType: ProfitMarginType;
        profitMarginValue: number;
        applyProfitToOwnFleet?: boolean;
        applyProfitToLocalPartners?: boolean;
      }
    >({
      query: (body) => ({ url: "/workspace/website/profit", method: "PUT", body }),
      invalidatesTags: ["CompanyWebsite"],
    }),
    uploadWebsiteHeroBackground: builder.mutation<
      { ok: true; data: { heroBackgroundUrl: string; website: CompanyWebsiteDto | null } },
      { imageDataUrl: string }
    >({
      query: (body) => ({ url: "/workspace/website/hero-background", method: "POST", body }),
      invalidatesTags: ["CompanyWebsite"],
    }),
    getWebsiteExtras: builder.query<{ ok: true; data: { extras: StorefrontExtraDto[] } }, void>({
      query: () => "/workspace/website/extras",
      providesTags: ["CompanyWebsite"],
    }),
    createWebsiteExtra: builder.mutation<
      { ok: true; data: { extra: StorefrontExtraDto } },
      {
        nameAr: string;
        nameEn: string;
        descriptionAr?: string | null;
        descriptionEn?: string | null;
        pricingType: StorefrontExtraPricingType;
        price: number;
        maxQuantity?: number;
        isActive?: boolean;
      }
    >({
      query: (body) => ({ url: "/workspace/website/extras", method: "POST", body }),
      invalidatesTags: ["CompanyWebsite"],
    }),
    updateWebsiteExtra: builder.mutation<
      { ok: true; data: { extra: StorefrontExtraDto } },
      { extraId: string; isActive?: boolean; price?: number }
    >({
      query: ({ extraId, ...body }) => ({
        url: `/workspace/website/extras/${encodeURIComponent(extraId)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["CompanyWebsite"],
    }),
    deleteWebsiteExtra: builder.mutation<{ ok: true }, string>({
      query: (extraId) => ({
        url: `/workspace/website/extras/${encodeURIComponent(extraId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CompanyWebsite"],
    }),
  }),
});

export const {
  useGetCompanyWebsiteQuery,
  useUpdateCompanyWebsiteMutation,
  useUpdateWebsiteProfitMarginMutation,
  useUploadWebsiteHeroBackgroundMutation,
  useGetWebsiteExtrasQuery,
  useCreateWebsiteExtraMutation,
  useUpdateWebsiteExtraMutation,
  useDeleteWebsiteExtraMutation,
} = storefrontApi;
