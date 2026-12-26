export type BookingStatus =
  | "CONFIRMED"
  | "PENDING"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "POA" | "UNPAID" | "PAID" | "PENDING" | "REFUNDED" | "PARTIAL" | "CANCELLED";

export type BookingSourceType = "REVIX_WEBSITE" | "EXTERNAL_PARTNER";

export interface Branch {
  id: string;
  code?: string;
  supplierLocationRef?: string | null;
  companyId: string;
  name: string;
  nameAr?: string;
  country?: string;
  countryAr?: string;
  countryCode?: string;
  airportCode?: string;
  airportName?: string;
  airportNameAr?: string;
  currency?: string;
  city: string;
  cityAr?: string;
  address: string;
  phone: string;
  email?: string;
  isActive: boolean;
}

export interface OfficialAirport {
  code: string;
  name: string;
  nameAr: string;
  city: string;
  cityAr: string;
}

export interface SupportedCountryConfig {
  code: string;
  name: string;
  nameAr: string;
  currency: string;
  currencyName: string;
  currencyNameAr: string;
  phoneCode?: string;
  airports: OfficialAirport[];
}

export interface VehicleCategory {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
}

export type PricingModelType = "standard" | "granular" | "custom";

export interface CompanyPricingTierConfig {
  minDays: number;
  maxDays: number;
  dailyRate?: number;
}

export interface CompanyPricingModelConfig {
  model: PricingModelType;
  tiers: CompanyPricingTierConfig[];
}

export interface Company {
  id: string;
  name: string;
  nameAr?: string;
  logoUrl?: string;
  contactPerson: string;
  email: string;
  password?: string;
  phone: string;
  address: string;
  country?: string;
  city?: string;
  countryCode?: string;
  currency?: string;
  isActive: boolean;
  status: "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED";
  hasPassword?: boolean;
  lastLoginAt?: string | null;
  joinedDate: string;
  branches: Branch[];
  pricingModelConfig?: CompanyPricingModelConfig;
}

export interface PartnershipRequest {
  id: string;
  companyName: string;
  contactPerson: string;
  contactName?: string;
  email: string;
  businessEmail?: string;
  phone: string;
  phoneNumber?: string;
  city: string;
  countryCity?: string;
  fleetSize: number;
  fleetSizeRange?: string;
  pickupLocations?: string;
  currentSystem?: string;
  message?: string;
  notes?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface VehicleBasePriceTier {
  minDays: number;
  maxDays: number;
  dailyRate: number; // In local currency (e.g. EGP/USD)
}

export interface VehicleImage {
  id: string;
  vehicleId: string;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Vehicle {
  id: string;
  inventorySource?: 'DRYYVE' | 'LOCAL_COMPANY' | 'EXTERNAL_SUPPLIER';
  supplierSyncIssues?: string[];
  supplierVehicleData?: Record<string, unknown> | null;
  publicationIssues?: string[];
  make?: string;
  model?: string;
  displayName: string;
  displayNameAr?: string;
  description?: string;
  year?: number;
  category: string;
  categoryId?: string;
  transmission: "AUTOMATIC" | "MANUAL";
  fuelType: "PETROL" | "DIESEL" | "HYBRID" | "ELECTRIC" | "GAS" | "PETROL_GAS";
  fuelPolicy?: string;
  deliveryPolicy?: string;
  freeCancellation?: boolean;
  instantConfirmation?: boolean;
  seats: number;
  doors: number;
  luggageCapacity: number;
  hasAirConditioning: boolean;
  imageUrl: string;
  photoCatalogId?: string;
  images?: VehicleImage[];
  owningCompanyId: string;
  owningCompanyName: string;
  branchId?: string;
  branchName?: string;
  branchAddress?: string;
  address?: string;
  currency?: string;
  addedByRole?: "ADMIN" | "LOCAL_COMPANY" | "PARTNER_SYNC" | "EXTERNAL_API";
  createdByRole?: "ADMIN" | "LOCAL_COMPANY" | "PARTNER_SYNC" | "EXTERNAL_API";
  basePriceTiers: VehicleBasePriceTier[];
  includedFeatureIds?: string[];
  specifications?: Record<string, unknown>;
  customSpecs?: Record<string, unknown>;
  photoId?: string;
  isAvailable: boolean;
  isActive: boolean;
  mileagePolicy?: string;
  mileage?: number | string | null;
  includedKmPerDay?: number | null;
  extraKmPrice?: number | null;
  excess?: number | null;
  securityDeposit?: number;
  securityDepositPolicy?: string;
  createdAt: string;
}

export interface BookingPriceSnapshot {
  currency: string;
  baseRentalPerDay: number;
  customerDailyRate?: number;
  vehicleOnlyCustomerTotal?: number;
  durationDays: number;
  companyBaseTotal: number;
  supplierNetTotal?: number;
  revixMarkupDaily: number;
  revixMarkupTotal: number;
  paidExtrasTotal: number;
  discountTotal: number;
  customerGrandTotal: number;
  markupBandLabel: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  registeredAt: string;
  totalBookings: number;
  status: "ACTIVE" | "INACTIVE";
  idNumber?: string;
  driverLicenseNumber?: string;
}

export interface SelectedPaidOption {
  optionId: string;
  icon?: string;
  name: string;
  nameAr?: string;
  price: number;
  unitPrice?: number;
  totalPrice?: number;
  pricingBasis: "PER_DAY" | "PER_BOOKING";
  quantity: number;
}

export interface Booking {
  id: string;
  referenceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  driverAge?: number | string;
  countryOfResidence?: string;
  vehicleId: string;
  vehicleName: string;
  vehicleImageUrl: string;
  vehicleCategory: string;
  vehicleOwningCompanyId: string;
  vehicleOwningCompanyName: string;
  branchId?: string;
  branchName?: string;
  branchAddress?: string;
  bookingSource: BookingSourceType;
  externalPartnerId?: string;
  externalPartnerName?: string;
  pickupDate: string;
  returnDate: string;
  rentalDurationDays: number;
  pickupLocation: string;
  dropoffLocation: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  priceSnapshot: BookingPriceSnapshot;
  selectedPaidOptions: SelectedPaidOption[];
  applicableIncludedFeatures: string[];
  driverDetails?: {
    title?: string;
    flightNumber?: string;
    specialRequests?: string;
  };
  vehicleDetails?: {
    mileage?: number | null;
    extraKmPrice?: number | null;
    excess?: number | null;
    mileagePolicy?: string | null;
    fuelPolicy?: string | null;
    deliveryPolicy?: string | null;
    currency?: string | null;
  };
  supplierBookingRef?: string;
  supplierReference?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyOptionPricing {
  companyId: string;
  branchId?: string;
  price: number;
  profitMargin: number;
  currency: string;
  isActive: boolean;
}

export interface PaidBookingOption {
  id: string;
  icon?: string;
  name: string;
  description: string;
  pricingBasis: "PER_DAY" | "PER_BOOKING";
  type: "TOGGLE" | "QUANTITY";
  maxQuantity?: number;
  badge?: string;
  faqs?: Array<{ question: string; answer: string }>;
  isActive: boolean;
  price?: number;
  currency?: string;
  profitMargin?: number;
  companyPricings?: CompanyOptionPricing[];
  applicableCompanyIds?: string[];
  nameAr?: string;
  descriptionAr?: string;
  applicability?: "ALL_VEHICLES" | "SELECTED_VEHICLES" | "SELECTED_COMPANIES";
  applicableVehicleIds?: string[];
}

export interface IncludedFeature {
  id: string;
  name: string;
  iconName?: string;
  isActive: boolean;
  nameAr?: string;
  icon?: string;
  description?: string;
  descriptionAr?: string;
  category?: "SAFETY" | "CONVENIENCE" | "INSURANCE" | "MILEAGE";
  isStandard?: boolean;
  createdAt?: string;
}

export interface PromotionalInclusion {
  id: string;
  title: string;
  titleAr?: string;
  description?: string;
  descriptionAr?: string;
  badgeText?: string;
  badgeTextAr?: string;
  applicability?: "ALL_VEHICLES" | "SELECTED_VEHICLES";
  applicableVehicleIds?: string[];
  isActive: boolean;
}

export interface Promotion {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  assignedVehicleIds?: string[];
  createdAt?: string;
  code?: string;
  isSpecialOffer?: boolean;
  discountType?: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue?: number;
  startDate?: string;
  endDate?: string;
  usageLimit?: number;
  usageCount?: number;
  minBookingAmount?: number;
  status?: "ACTIVE" | "SCHEDULED" | "EXPIRED" | "INACTIVE";
}

export interface VehiclePhotoCatalogItem {
  id: string;
  name: string;
  imageUrl: string;
  isActive: boolean;
  modelName?: string;
  nameAr?: string;
  category?: string;
  createdAt?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  excerptEn: string;
  excerptAr: string;
  contentEn: string;
  contentAr: string;
  category: string;
  categoryAr?: string;
  coverImageUrl: string;
  imageAltText?: string;
  author: string;
  authorLinkedinUrl?: string;
  authorAvatarUrl?: string;
  isPublished: boolean;
  status?: "PUBLISHED" | "DRAFT" | "SCHEDULED";
  publishedAt?: string;
  scheduledAt?: string;
  tags?: string[];
  metaDescription?: string;
  viewsCount?: number;
  updatedAt: string;
}

export interface AwardItem {
  id: string;
  titleEn: string;
  titleAr: string;
  organizationEn: string;
  organizationAr: string;
  year: number;
  descriptionEn: string;
  descriptionAr: string;
  logoUrl: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface WebsiteGeneralSettings {
  websiteName: string;
  contactEmail: string;
  contactPhone: string;
  emergencySupportPhone: string;
  headquartersAddressEn: string;
  headquartersAddressAr: string;
  facebookUrl?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  metaTitleEn: string;
  metaTitleAr: string;
  metaDescriptionEn: string;
  metaDescriptionAr: string;
}

export interface MarkupBand {
  minDays: number;
  maxDays: number;
  label: string;
  labelAr: string;
  markupPercentage: number;
  isConfigured: boolean;
}

export interface AdminNotification {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  timestamp: string;
  isRead: boolean;
  type: "BOOKING" | "PARTNERSHIP" | "VEHICLE" | "SYSTEM" | "SUPPLIER_SYNC";
  link?: string;
}

export interface ActivityLogItem {
  id: string;
  actorName: string;
  action: string;
  actionAr: string;
  target: string;
  timestamp: string;
  type: "CREATE" | "UPDATE" | "CANCEL" | "APPROVE" | "REJECT";
}

export interface RentalTerm {
  id: string;
  companyId: string;
  branchId: string | null;
  branchName: string | null;
  country: string;
  title: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicRentalTerm {
  id: string;
  title: string;
  description: string;
  scope: "BRANCH" | "COUNTRY";
}

