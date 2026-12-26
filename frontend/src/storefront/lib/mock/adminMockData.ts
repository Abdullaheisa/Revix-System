import type {
  Company,
  Vehicle,
  Booking,
  Customer,
  PaidBookingOption,
  IncludedFeature,
  Promotion,
  AwardItem,
  WebsiteGeneralSettings,
  MarkupBand,
  AdminNotification,
  ActivityLogItem,
} from "@storefront/types/admin";

// Clean initial state — all operational tables start empty (no pre-seeded mock data)
export const initialCompanies: Company[] = [];


export const initialIncludedFeatures: IncludedFeature[] = [];

export const initialPaidBookingOptions: PaidBookingOption[] = [];

export const initialMarkupBands: MarkupBand[] = [
  {
    minDays: 1,
    maxDays: 2,
    label: "Short Term (1–2 Days)",
    labelAr: "قصير المدى (1–2 يوم)",
    markupPercentage: 8,
    isConfigured: true,
  },
  {
    minDays: 3,
    maxDays: 7,
    label: "Weekly Standard (3–7 Days)",
    labelAr: "أسبوعي قياسي (3–7 أيام)",
    markupPercentage: 8,
    isConfigured: true,
  },
  {
    minDays: 8,
    maxDays: 30,
    label: "Extended Rental (8–30 Days)",
    labelAr: "إيجار طويل (8–30 يوم)",
    markupPercentage: 8,
    isConfigured: true,
  },
];

export const initialVehicles: Vehicle[] = [];

export const initialCustomers: Customer[] = [];

export const initialBookings: Booking[] = [];

export const initialPromotions: Promotion[] = [];


export const initialAwards: AwardItem[] = [];

export const initialWebsiteSettings: WebsiteGeneralSettings = {
  websiteName: "Revix Car Rental & Fleet Distribution",
  contactEmail: "info@revixmobility.com",
  contactPhone: "01012345678",
  emergencySupportPhone: "01012345678",
  headquartersAddressEn: "Kuwait",
  headquartersAddressAr: "الكويت",
  facebookUrl: "https://facebook.com/revixmobility",
  instagramUrl: "https://instagram.com/revixmobility",
  linkedinUrl: "https://linkedin.com/company/revixmobility",
  metaTitleEn: "Revix — Premium Independent Fleet Car Rental & B2B Distribution",
  metaTitleAr: "ريفيكس — المنصة الرائدة لتأجير السيارات وتوزيع أساطيل الشركاء",
  metaDescriptionEn:
    "Book verified local fleet rental vehicles with transparent pricing and zero hidden fees across prime destinations.",
  metaDescriptionAr:
    "احجز سيارتك بثقة من أفضل أساطيل التأجير المحلية بأسعار شفافة وباقات حماية متكاملة بدون أي رسوم خفية.",
};

export const initialNotifications: AdminNotification[] = [];

export const initialActivityLog: ActivityLogItem[] = [];
